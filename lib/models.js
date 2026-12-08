import mongoose from 'mongoose';
const { Schema, models, model } = mongoose;
export const User = models.User || model('User', new Schema({
  name: String, email: { type: String, unique: true, required: true }, password: { type: String, required: true },
  role: { type: String, enum: ['patient', 'caregiver', 'doctor', 'admin'], default: 'patient' },
  phone: String, address: String,
  active: { type: Boolean, default: true },
}, { timestamps: true }));
// One flexible collection: reports, appointments, family access, insurance, caregiver updates, scans
export const Submission = models.Submission || model('Submission', new Schema({
  type: { type: String, required: true, index: true },
  data: Schema.Types.Mixed, fileUrl: String, userId: String,
  status: { type: String, default: 'pending' },
  note: String,
}, { timestamps: true }));
export const BloodBank = models.BloodBank || model('BloodBank', new Schema({
  name: String, division: String, district: String, area: String, phone: String, groups: [String],
}));
export const Pharmacy = models.Pharmacy || model('Pharmacy', new Schema({
  name: String, district: String, area: String, phone: String, licenseVerified: Boolean, medicines: [String],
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
