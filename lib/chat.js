import mongoose from 'mongoose';
import { getUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { BloodBank, Doctor, Pharmacy, User } from '@/lib/models';

const providerModels = {
  doctor: { model: Doctor, role: 'doctor' },
  pharmacy: { model: Pharmacy, role: 'pharmacy' },
  bloodbank: { model: BloodBank, role: 'bloodbank' },
};

export async function getChatUser() {
  const token = getUser();
  if (!token || typeof token.id !== 'string' || !mongoose.isValidObjectId(token.id)) return null;
  await connectDB();
  const user = await User.findById(token.id).select('name email role active').lean();
  return user && user.active !== false ? user : null;
}

export async function findLinkedProvider(type, providerId) {
  const config = providerModels[type];
  if (!config || !mongoose.isValidObjectId(providerId)) return null;
  const query = { _id: providerId, active: { $ne: false } };
  if (type === 'doctor') query.verified = true;
  if (type === 'pharmacy') query.licenseVerified = true;
  const provider = await config.model.findOne(query).select('name ownerUserId').lean();
  if (!provider?.ownerUserId) return null;
  const owner = await User.findOne({
    _id: provider.ownerUserId,
    role: config.role,
    active: { $ne: false },
  }).select('name role').lean();
  if (!owner) return null;
  return { provider, owner, type };
}

export async function isCurrentProviderAccount(conversation) {
  const linked = await findLinkedProvider(conversation.providerType, String(conversation.providerId));
  return Boolean(linked && String(linked.owner._id) === String(conversation.providerUserId));
}

export function isConversationParticipant(conversation, userId) {
  const id = String(userId);
  return String(conversation.patientId) === id || String(conversation.providerUserId) === id;
}

export { providerModels };
