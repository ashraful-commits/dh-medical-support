import mongoose from 'mongoose';
const { Schema, models, model } = mongoose;
export const User = models.User || model('User', new Schema({
  name: String, email: { type: String, unique: true, required: true }, password: { type: String, required: true },
  role: { type: String, enum: ['patient', 'caregiver', 'doctor', 'admin'], default: 'patient' },
}, { timestamps: true }));
// One flexible collection: reports, appointments, family access, insurance, caregiver updates, scans
export const Submission = models.Submission || model('Submission', new Schema({
  type: { type: String, required: true, index: true },
  data: Schema.Types.Mixed, fileUrl: String, userId: String,
  status: { type: String, default: 'pending' },
}, { timestamps: true }));
export const BloodBank = models.BloodBank || model('BloodBank', new Schema({
  name: String, division: String, district: String, area: String, phone: String, groups: [String],
}));
export const Pharmacy = models.Pharmacy || model('Pharmacy', new Schema({
  name: String, district: String, area: String, phone: String, licenseVerified: Boolean, medicines: [String],
}));
