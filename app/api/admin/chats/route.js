import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { ChatConversation, ChatMessage, User } from '@/lib/models';
import { providerModels } from '@/lib/chat';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    const items = await ChatConversation.find({}).sort({ lastMessageAt: -1 }).limit(200).lean();
    const userIds = [...new Set(items.flatMap((item) => [String(item.patientId), String(item.providerUserId)]))];
    const users = await User.find({ _id: { $in: userIds } }).select('name email role').lean();
    const userById = new Map(users.map((user) => [String(user._id), user]));
    const providerIds = { doctor: [], pharmacy: [], bloodbank: [] };
    items.forEach((item) => providerIds[item.providerType]?.push(item.providerId));
    const providerNames = new Map();
    await Promise.all(Object.entries(providerIds).map(async ([type, ids]) => {
      if (!ids.length) return;
      const { model } = providerModels[type];
      const providers = await model.find({ _id: { $in: ids } }).select('name').lean();
      providers.forEach((provider) => providerNames.set(`${type}:${provider._id}`, provider.name));
    }));
    const latestMessages = await ChatMessage.find({ conversationId: { $in: items.map((item) => item._id) } })
      .sort({ createdAt: -1 }).select('conversationId body createdAt').lean();
    const latestByConversation = new Map();
    latestMessages.forEach((message) => {
      const id = String(message.conversationId);
      if (!latestByConversation.has(id)) latestByConversation.set(id, message);
    });
    return NextResponse.json({
      items: items.map((item) => ({
        ...item,
        patient: userById.get(String(item.patientId)) || null,
        providerUser: userById.get(String(item.providerUserId)) || null,
        providerName: providerNames.get(`${item.providerType}:${item.providerId}`) || 'Provider',
        lastMessage: latestByConversation.get(String(item._id)) || null,
      })),
    });
  } catch (error) {
    console.error('Failed to load admin chat history.', error);
    return NextResponse.json({ error: 'Unable to load chat history.' }, { status: 500 });
  }
}
