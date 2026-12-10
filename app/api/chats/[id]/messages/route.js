import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getChatUser, isConversationParticipant, isCurrentProviderAccount } from '@/lib/chat';
import { connectDB } from '@/lib/mongodb';
import { ChatConversation, ChatMessage } from '@/lib/models';

export async function GET(request, { params }) {
  try {
    const user = await getChatUser();
    if (!user) return NextResponse.json({ error: 'Sign in to view messages.' }, { status: 401 });
    if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid chat.' }, { status: 400 });
    await connectDB();
    const conversation = await ChatConversation.findById(params.id).select('patientId providerUserId hiddenFor').lean();
    if (!conversation || !isConversationParticipant(conversation, user._id) || conversation.hiddenFor.includes(String(user._id))) {
      return NextResponse.json({ error: 'Chat not found.' }, { status: 404 });
    }
    if (String(conversation.providerUserId) === String(user._id) && !(await isCurrentProviderAccount(conversation))) {
      return NextResponse.json({ error: 'This provider account is no longer linked to the listing.' }, { status: 403 });
    }
    const before = new URL(request.url).searchParams.get('before');
    const query = { conversationId: params.id };
    if (before) {
      if (!mongoose.isValidObjectId(before)) return NextResponse.json({ error: 'Invalid message cursor.' }, { status: 400 });
      query._id = { $lt: before };
    }
    const page = await ChatMessage.find(query).sort({ _id: -1 }).limit(101).lean();
    const hasMore = page.length > 100;
    const items = page.slice(0, 100).reverse();
    return NextResponse.json({ items, hasMore, nextCursor: hasMore ? String(page[99]._id) : null });
  } catch (error) {
    console.error('Failed to load chat messages.', error);
    return NextResponse.json({ error: 'Unable to load chat messages.' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const user = await getChatUser();
    if (!user) return NextResponse.json({ error: 'Sign in to send messages.' }, { status: 401 });
    if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid chat.' }, { status: 400 });
    const { body } = await request.json();
    const text = typeof body === 'string' ? body.trim() : '';
    if (!text || text.length > 4000) return NextResponse.json({ error: 'Message must be between 1 and 4,000 characters.' }, { status: 400 });
    await connectDB();
    const conversation = await ChatConversation.findById(params.id);
    if (!conversation || !isConversationParticipant(conversation, user._id) || conversation.hiddenFor.includes(String(user._id))) {
      return NextResponse.json({ error: 'Chat not found.' }, { status: 404 });
    }
    if (!(await isCurrentProviderAccount(conversation))) {
      return NextResponse.json({ error: 'This provider is no longer available for chat.' }, { status: 409 });
    }
    const message = await ChatMessage.create({
      conversationId: conversation._id,
      senderId: String(user._id),
      kind: 'text',
      body: text,
    });
    const recipientId = String(conversation.patientId) === String(user._id)
      ? String(conversation.providerUserId)
      : String(conversation.patientId);
    conversation.hiddenFor = conversation.hiddenFor.filter((hiddenId) => hiddenId !== recipientId);
    conversation.lastMessageAt = message.createdAt;
    await conversation.save();
    return NextResponse.json({ item: message }, { status: 201 });
  } catch (error) {
    console.error('Failed to send chat message.', error);
    return NextResponse.json({ error: 'Unable to send message.' }, { status: 500 });
  }
}
