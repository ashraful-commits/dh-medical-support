import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getChatUser, isConversationParticipant, isCurrentProviderAccount } from '@/lib/chat';
import { uploadFile } from '@/lib/cloudinary';
import { connectDB } from '@/lib/mongodb';
import { ChatConversation, ChatMessage } from '@/lib/models';

export async function GET(request, { params }) {
  try {
    const user = await getChatUser();
    if (!user) return NextResponse.json({ error: 'Sign in to view messages.' }, { status: 401 });
    if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid chat.' }, { status: 400 });
    await connectDB();
    const conversation = await ChatConversation.findById(params.id).select('patientId providerUserId hiddenFor').lean();
    if (!conversation || !isConversationParticipant(conversation, user._id) || (conversation.hiddenFor || []).includes(String(user._id))) {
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

    const contentType = request.headers.get('content-type') || '';
    let text = '';
    let fileUrl = '';
    let fileName = '';
    let fileMime = '';

    if (contentType.includes('multipart/form-data')) {
      const form = await request.formData();
      text = String(form.get('body') || '').trim();
      const file = form.get('file');
      if (file && typeof file === 'object' && file.size > 0) {
        const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
        if (!allowed.includes(file.type)) return NextResponse.json({ error: 'Only image or PDF files are allowed.' }, { status: 400 });
        if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: 'File must be 10MB or smaller.' }, { status: 400 });
        const uploaded = await uploadFile(file, 'dh-medical/chat');
        fileUrl = uploaded?.secure_url || '';
        fileName = String(file.name || 'attachment').slice(0, 260);
        fileMime = file.type;
      }
    } else {
      const payload = await request.json().catch(() => ({}));
      text = typeof payload.body === 'string' ? payload.body.trim() : '';
    }

    if (!text && !fileUrl) return NextResponse.json({ error: 'Message or attachment is required.' }, { status: 400 });
    if (text.length > 4000) return NextResponse.json({ error: 'Message must be 4,000 characters or less.' }, { status: 400 });

    await connectDB();
    const conversation = await ChatConversation.findById(params.id);
    if (!conversation || !isConversationParticipant(conversation, user._id) || (conversation.hiddenFor || []).includes(String(user._id))) {
      return NextResponse.json({ error: 'Chat not found.' }, { status: 404 });
    }
    if (!(await isCurrentProviderAccount(conversation))) {
      return NextResponse.json({ error: 'This provider is no longer available for chat.' }, { status: 409 });
    }
    const message = await ChatMessage.create({
      conversationId: conversation._id,
      senderId: String(user._id),
      kind: fileUrl ? 'file' : 'text',
      body: text,
      fileUrl,
      fileName,
      fileMime,
    });
    const recipientId = String(conversation.patientId) === String(user._id)
      ? String(conversation.providerUserId)
      : String(conversation.patientId);
    conversation.hiddenFor = (conversation.hiddenFor || []).filter((hiddenId) => hiddenId !== recipientId);
    conversation.lastMessageAt = message.createdAt;
    await conversation.save();
    return NextResponse.json({ item: message }, { status: 201 });
  } catch (error) {
    console.error('Failed to send chat message.', error);
    return NextResponse.json({ error: 'Unable to send message.' }, { status: 500 });
  }
}
