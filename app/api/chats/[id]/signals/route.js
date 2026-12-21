import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getChatUser, isConversationParticipant, isCurrentProviderAccount } from '@/lib/chat';
import { connectDB } from '@/lib/mongodb';
import { ChatConversation, ChatSignal } from '@/lib/models';

const signalKinds = ['offer', 'answer', 'candidate', 'hangup'];

export async function GET(request, { params }) {
  try {
    const user = await getChatUser();
    if (!user) return NextResponse.json({ error: 'Sign in to join a call.' }, { status: 401 });
    if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid chat.' }, { status: 400 });
    await connectDB();
    const conversation = await ChatConversation.findById(params.id).select('patientId providerUserId hiddenFor').lean();
    if (!conversation || !isConversationParticipant(conversation, user._id) || (conversation.hiddenFor || []).includes(String(user._id))) {
      return NextResponse.json({ error: 'Chat not found.' }, { status: 404 });
    }
    if (String(conversation.providerUserId) === String(user._id) && !(await isCurrentProviderAccount(conversation))) {
      return NextResponse.json({ error: 'This provider account is no longer linked to the listing.' }, { status: 403 });
    }
    const after = new URL(request.url).searchParams.get('after');
    const query = { conversationId: params.id, toUserId: String(user._id), expiresAt: { $gt: new Date() } };
    if (after && mongoose.isValidObjectId(after)) query._id = { $gt: after };
    const items = await ChatSignal.find(query).sort({ _id: 1 }).limit(50).lean();
    return NextResponse.json({ items });
  } catch (error) {
    console.error('Failed to retrieve call signals.', error);
    return NextResponse.json({ error: 'Unable to retrieve call signals.' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const user = await getChatUser();
    if (!user) return NextResponse.json({ error: 'Sign in to join a call.' }, { status: 401 });
    if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid chat.' }, { status: 400 });
    const { kind, data } = await request.json();
    if (!signalKinds.includes(kind)) return NextResponse.json({ error: 'Invalid call signal.' }, { status: 400 });
    let safeData = null;
    if (kind === 'offer' || kind === 'answer') {
      const description = data?.description;
      const expectedType = kind;
      if (description?.type !== expectedType || typeof description.sdp !== 'string' || description.sdp.length > 20000) {
        return NextResponse.json({ error: 'Invalid call description.' }, { status: 400 });
      }
      if (kind === 'offer' && !['audio', 'video'].includes(data.mode)) {
        return NextResponse.json({ error: 'Invalid call mode.' }, { status: 400 });
      }
      safeData = {
        description: { type: expectedType, sdp: description.sdp },
        ...(kind === 'offer' ? { mode: data.mode } : {}),
      };
    } else if (kind === 'candidate') {
      if (typeof data?.candidate !== 'string' || data.candidate.length > 8192) {
        return NextResponse.json({ error: 'Invalid network candidate.' }, { status: 400 });
      }
      safeData = {
        candidate: data.candidate,
        sdpMid: typeof data.sdpMid === 'string' ? data.sdpMid.slice(0, 100) : null,
        sdpMLineIndex: Number.isInteger(data.sdpMLineIndex) ? data.sdpMLineIndex : null,
        usernameFragment: typeof data.usernameFragment === 'string' ? data.usernameFragment.slice(0, 100) : null,
      };
    }
    await connectDB();
    const conversation = await ChatConversation.findById(params.id);
    if (!conversation || !isConversationParticipant(conversation, user._id) || (conversation.hiddenFor || []).includes(String(user._id))) {
      return NextResponse.json({ error: 'Chat not found.' }, { status: 404 });
    }
    if (!(await isCurrentProviderAccount(conversation))) {
      return NextResponse.json({ error: 'This provider is no longer available for calls.' }, { status: 409 });
    }
    const toUserId = String(conversation.patientId) === String(user._id)
      ? String(conversation.providerUserId)
      : String(conversation.patientId);
    const item = await ChatSignal.create({
      conversationId: conversation._id,
      fromUserId: String(user._id),
      toUserId,
      kind,
      data: safeData,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Failed to send call signal.', error);
    return NextResponse.json({ error: 'Unable to send call signal.' }, { status: 500 });
  }
}
