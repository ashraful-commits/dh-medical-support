import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { ChatConversation, ChatMessage, User } from '@/lib/models';
import { providerModels } from '@/lib/chat';

export async function GET(request, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid chat.' }, { status: 400 });
  try {
    await connectDB();
    const conversation = await ChatConversation.findById(params.id).lean();
    if (!conversation) return NextResponse.json({ error: 'Chat not found.' }, { status: 404 });
    const before = new URL(request.url).searchParams.get('before');
    const messageQuery = { conversationId: conversation._id };
    if (before && mongoose.isValidObjectId(before)) messageQuery._id = { $lt: before };
    const [page, users, provider] = await Promise.all([
      ChatMessage.find(messageQuery).sort({ _id: -1 }).limit(101).lean(),
      User.find({ _id: { $in: [conversation.patientId, conversation.providerUserId] } }).select('name email role').lean(),
      providerModels[conversation.providerType]?.model.findById(conversation.providerId).select('name').lean(),
    ]);
    const hasMore = page.length > 100;
    const items = page.slice(0, 100).reverse();
    return NextResponse.json({
      conversation, users, provider, items, hasMore,
      nextCursor: hasMore ? String(page[99]._id) : null,
    });
  } catch (error) {
    console.error('Failed to load admin conversation history.', error);
    return NextResponse.json({ error: 'Unable to load conversation history.' }, { status: 500 });
  }
}
