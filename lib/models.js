import mongoose from 'mongoose';
import { DOCTOR_SPECIALTIES } from '@/lib/doctors';
const { Schema, models, model } = mongoose;
export const User = models.User || model('User', new Schema({
  name: String, email: { type: String, unique: true, required: true }, password: { type: String, required: true },
  role: { type: String, enum: ['patient', 'caregiver', 'doctor', 'pharmacy', 'bloodbank', 'admin'], default: 'patient' },
  phone: String, address: String,
  active: { type: Boolean, default: true },
}, { timestamps: true }));
export const Doctor = models.Doctor || model('Doctor', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  specialty: { type: String, required: true, enum: DOCTOR_SPECIALTIES, index: true },
  qualifications: { type: String, required: true, trim: true, maxlength: 240 },
  bmdcNumber: { type: String, trim: true, maxlength: 60 },
  experienceYears: { type: Number, min: 0, max: 80, default: 0 },
  district: { type: String, required: true, trim: true, maxlength: 100, index: true },
  address: { type: String, required: true, trim: true, maxlength: 300 },
  phone: { type: String, required: true, trim: true, maxlength: 40 },
  email: { type: String, trim: true, lowercase: true, maxlength: 160 },
  accountEmail: { type: String, trim: true, lowercase: true, maxlength: 160 },
  ownerUserId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  languages: { type: [String], default: [] },
  bio: { type: String, trim: true, maxlength: 1000 },
  photoUrl: { type: String, trim: true, maxlength: 500 },
  verified: { type: Boolean, default: false, index: true },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true }));
// One flexible collection: reports, appointments, family access, insurance, caregiver updates, scans
export const Submission = models.Submission || model('Submission', new Schema({
  type: { type: String, required: true, index: true },
  data: Schema.Types.Mixed, fileUrl: String, userId: String,
  status: { type: String, default: 'pending' },
  note: String,
}, { timestamps: true }));
const ChatConversationSchema = new Schema({
  providerType: { type: String, enum: ['doctor', 'pharmacy', 'bloodbank'], required: true },
  providerId: { type: String, required: true, maxlength: 80 },
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  providerUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  hiddenFor: { type: [String], default: [] },
  lastMessageAt: { type: Date, default: Date.now, index: true },
}, { timestamps: true });
ChatConversationSchema.index(
  { providerType: 1, providerId: 1, patientId: 1 },
  { unique: true },
);
export const ChatConversation = models.ChatConversation || model('ChatConversation', ChatConversationSchema);
const ChatMessageSchema = new Schema({
  conversationId: { type: Schema.Types.ObjectId, ref: 'ChatConversation', required: true, index: true },
  senderId: { type: String, required: true, maxlength: 80 },
  kind: { type: String, enum: ['text', 'call'], default: 'text' },
  body: { type: String, required: true, trim: true, maxlength: 4000 },
}, { timestamps: true });
ChatMessageSchema.index({ conversationId: 1, createdAt: 1 });
export const ChatMessage = models.ChatMessage || model('ChatMessage', ChatMessageSchema);
export const ChatSignal = models.ChatSignal || model('ChatSignal', new Schema({
  conversationId: { type: Schema.Types.ObjectId, ref: 'ChatConversation', required: true, index: true },
  fromUserId: { type: String, required: true, maxlength: 80 },
  toUserId: { type: String, required: true, maxlength: 80, index: true },
  kind: { type: String, enum: ['offer', 'answer', 'candidate', 'hangup'], required: true },
  data: { type: Schema.Types.Mixed },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true }));
export const BloodBank = models.BloodBank || model('BloodBank', new Schema({
  name: String, division: String, district: String, area: String, address: String, phone: String,
  accountEmail: { type: String, trim: true, lowercase: true, maxlength: 160 },
  ownerUserId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  imageUrl: { type: String, trim: true, maxlength: 500 },
  latitude: { type: Number, min: -90, max: 90 },
  longitude: { type: Number, min: -180, max: 180 },
  groups: [String],
  active: { type: Boolean, default: true, index: true },
  isDemo: { type: Boolean, default: false },
  demoKey: { type: String, unique: true, sparse: true },
}, { timestamps: true }));
export const Pharmacy = models.Pharmacy || model('Pharmacy', new Schema({
  name: String, district: String, area: String, phone: String, licenseVerified: Boolean, medicines: [String],
  accountEmail: { type: String, trim: true, lowercase: true, maxlength: 160 },
  ownerUserId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  imageUrl: { type: String, trim: true, maxlength: 500 },
  latitude: { type: Number, min: -90, max: 90 }, longitude: { type: Number, min: -180, max: 180 },
  address: String, active: { type: Boolean, default: true },
  isDemo: { type: Boolean, default: false }, demoKey: { type: String, unique: true, sparse: true },
}));
// Medical equipment for sale. images[] is an ordered frame sequence used for the 360° viewer.
export const Product = models.Product || model('Product', new Schema({
  serial: { type: Number, default: 0, index: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  compareAtPrice: { type: Number, default: 0 },
  stock: { type: Number, default: 0 },
  sku: String,
  brand: String,
  date: { type: Date, default: Date.now },
  description: String,
  seller: String,
  contact: String,
  category: { type: String, default: 'equipment' },
  listingType: { type: String, enum: ['own', 'marketplace'], default: 'own', index: true },
  images: [String],
  cover: String,
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
}, { timestamps: true }));

export const Order = models.Order || model('Order', new Schema({
  orderNo: { type: String, unique: true, index: true },
  customer: {
    name: String, phone: String, email: String,
    address: String, city: String, note: String,
  },
  items: [{
    productId: String, name: String, price: Number, qty: Number, cover: String,
  }],
  subtotal: Number,
  shipping: { type: Number, default: 0 },
  total: Number,
  paymentMethod: { type: String, default: 'cod' },
  paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' },
  status: { type: String, enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  userId: String,
}, { timestamps: true }));
