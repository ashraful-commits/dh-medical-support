import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getChatUser, isConversationParticipant } from '@/lib/chat';
import { connectDB } from '@/lib/mongodb';
import { ChatConversation } from '@/lib/models';

export async function DELETE(_, { params }) {
  try {
    const user = await getChatUser();
    if (!user) return NextResponse.json({ error: 'Sign in to manage chats.' }, { status: 401 });
    if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid chat.' }, { status: 400 });
    await connectDB();
    const conversation = await ChatConversation.findById(params.id);
    if (!conversation || !isConversationParticipant(conversation, user._id)) {
      return NextResponse.json({ error: 'Chat not found.' }, { status: 404 });
    }
    if (!(conversation.hiddenFor || []).includes(String(user._id))) {
      conversation.hiddenFor.push(String(user._id));
      await conversation.save();
    }
    return NextResponse.json({ ok: true, retained: true });
  } catch (error) {
    console.error('Failed to archive chat.', error);
    return NextResponse.json({ error: 'Unable to archive chat.' }, { status: 500 });
  }
}
