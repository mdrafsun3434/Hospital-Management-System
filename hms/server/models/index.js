const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Schema, model } = mongoose;
const ref = (name, required = false) => ({ type: Schema.Types.ObjectId, ref: name, required });

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['admin', 'doctor', 'patient', 'receptionist', 'accountant'], default: 'patient' },
}, { timestamps: true });
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
userSchema.methods.matchPassword = function (p) { return bcrypt.compare(p, this.password); };

const Department = model('Department', new Schema({
  name: { type: String, required: true, unique: true }, description: String }, { timestamps: true }));
const Doctor = model('Doctor', new Schema({
  user: ref('User'), name: { type: String, required: true }, specialization: String,
  department: ref('Department'), phone: String, fee: { type: Number, default: 0 } }, { timestamps: true }));
const Patient = model('Patient', new Schema({
  user: ref('User'), name: { type: String, required: true }, age: Number,
  gender: { type: String, enum: ['male', 'female', 'other'] }, phone: String, address: String, bloodGroup: String }, { timestamps: true }));
const Appointment = model('Appointment', new Schema({
  patient: ref('Patient', true), doctor: ref('Doctor', true), date: { type: Date, required: true }, time: String, reason: String,
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' } }, { timestamps: true }));
const MedicalRecord = model('MedicalRecord', new Schema({
  patient: ref('Patient', true), doctor: ref('Doctor', true), diagnosis: String, prescription: String, notes: String }, { timestamps: true }));
const Bill = model('Bill', new Schema({
  patient: ref('Patient', true), description: String, amount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['unpaid', 'partial', 'paid'], default: 'unpaid' } }, { timestamps: true }));
const Payment = model('Payment', new Schema({
  bill: ref('Bill', true), amount: { type: Number, required: true, min: 0 },
  method: { type: String, enum: ['cash', 'card', 'mobile_banking'], default: 'cash' } }, { timestamps: true }));
const Bed = model('Bed', new Schema({
  number: { type: String, required: true, unique: true }, ward: String,
  status: { type: String, enum: ['available', 'occupied'], default: 'available' }, patient: ref('Patient') }, { timestamps: true }));

module.exports = { User: model('User', userSchema), Department, Doctor, Patient, Appointment, MedicalRecord, Bill, Payment, Bed };
