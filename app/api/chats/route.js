import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getChatUser, findLinkedProvider, isCurrentProviderAccount } from '@/lib/chat';
import { connectDB } from '@/lib/mongodb';
import { ChatConversation, ChatMessage, User } from '@/lib/models';
import { providerModels } from '@/lib/chat';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getChatUser();
    if (!user) return NextResponse.json({ error: 'Sign in to view your chats.' }, { status: 401 });
    const id = String(user._id);
    const conversations = await ChatConversation.find({
      $or: [{ patientId: user._id }, { providerUserId: user._id }],
      hiddenFor: { $ne: id },
    }).sort({ lastMessageAt: -1 }).limit(100).lean();
    const visibleConversations = ['doctor', 'pharmacy', 'bloodbank'].includes(user.role)
      ? (await Promise.all(conversations.map(async (conversation) => (
        await isCurrentProviderAccount(conversation) ? conversation : null
      )))).filter(Boolean)
      : conversations;
    const providerIds = { doctor: [], pharmacy: [], bloodbank: [] };
    for (const chat of visibleConversations) providerIds[chat.providerType]?.push(chat.providerId);
    const names = new Map();
    await Promise.all(Object.entries(providerIds).map(async ([type, ids]) => {
      if (!ids.length) return;
      const { model } = providerModels[type];
      const providers = await model.find({ _id: { $in: ids } }).select('name').lean();
      providers.forEach((provider) => names.set(`${type}:${provider._id}`, provider.name));
    }));
    const patientIds = [...new Set(visibleConversations.map((chat) => String(chat.patientId)).filter(Boolean))];
    const patients = patientIds.length
      ? await User.find({ _id: { $in: patientIds } }).select('name email role').lean()
      : [];
    const patientMap = new Map(patients.map((patient) => [String(patient._id), patient]));
    const messages = await ChatMessage.find({ conversationId: { $in: visibleConversations.map((item) => item._id) } })
      .sort({ createdAt: -1 }).select('conversationId body senderId createdAt').lean();
    const latest = new Map();
    messages.forEach((message) => {
      const conversationId = String(message.conversationId);
      if (!latest.has(conversationId)) latest.set(conversationId, message);
    });
    return NextResponse.json({
      items: visibleConversations.map((item) => {
        const providerName = names.get(`${item.providerType}:${item.providerId}`) || 'Provider';
        const patient = patientMap.get(String(item.patientId));
        const patientName = patient?.name || patient?.email || 'Patient';
        const isProviderViewer = String(item.providerUserId) === id;
        return {
          ...item,
          providerName,
          patientName,
          peerName: isProviderViewer ? patientName : providerName,
          isProviderViewer,
          lastMessage: latest.get(String(item._id)) || null,
        };
      }),
    });
  } catch (error) {
    console.error('Failed to load chats.', error);
    return NextResponse.json({ error: 'Unable to load chats.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getChatUser();
    if (!user) return NextResponse.json({ error: 'Sign in to start a chat.' }, { status: 401 });
    if (!['patient', 'caregiver', 'admin'].includes(user.role)) {
      return NextResponse.json({ error: 'Only patient, caregiver, and admin accounts can start a provider chat.' }, { status: 403 });
    }
    const { providerType, providerId } = await request.json();
    if (!['doctor', 'pharmacy', 'bloodbank'].includes(providerType) || !mongoose.isValidObjectId(providerId)) {
      return NextResponse.json({ error: 'Choose a valid provider.' }, { status: 400 });
    }
    await connectDB();
    const linked = await findLinkedProvider(providerType, providerId);
    if (!linked) return NextResponse.json({ error: 'This provider is not linked to an active account yet.' }, { status: 404 });
    const query = { providerType, providerId: String(providerId), patientId: user._id };
    const existing = await ChatConversation.findOne(query).select('providerUserId').lean();
    if (existing && String(existing.providerUserId) !== String(linked.owner._id)) {
      return NextResponse.json({ error: 'This provider account changed. Contact support to continue the existing conversation without exposing its history to a new account.' }, { status: 409 });
    }
    let conversation;
    try {
      conversation = await ChatConversation.findOneAndUpdate(
        query,
        {
          $setOnInsert: { ...query, providerUserId: linked.owner._id, lastMessageAt: new Date() },
          $pull: { hiddenFor: String(user._id) },
        },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
      );
    } catch (error) {
      if (error.code !== 11000) throw error;
      conversation = await ChatConversation.findOneAndUpdate(query, { $pull: { hiddenFor: String(user._id) } }, { new: true });
    }
    return NextResponse.json({ item: conversation, providerName: linked.provider.name }, { status: 201 });
  } catch (error) {
    console.error('Failed to start chat.', error);
    return NextResponse.json({ error: 'Unable to start this chat.' }, { status: 500 });
  }
}
