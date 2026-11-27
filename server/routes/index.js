const router = require('express').Router();
const jwt = require('jsonwebtoken');
const M = require('../models');
const { protect, authorize } = require('../middleware/auth');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const userOut = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// ---------- Auth ----------
router.post('/auth/register', async (req, res) => {           // public: patients only
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'name, email, password required' });
  if (await M.User.findOne({ email })) return res.status(400).json({ message: 'Email already used' });
  const user = await M.User.create({ name, email, password, role: 'patient' });
  await M.Patient.create({ user: user._id, name, phone });
  res.status(201).json({ token: sign(user), user: userOut(user) });
});
router.post('/auth/login', async (req, res) => {
  const user = await M.User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.matchPassword(req.body.password || '')))
    return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ token: sign(user), user: userOut(user) });
});
router.get('/auth/me', protect, (req, res) => res.json(userOut(req.user)));

// ---------- Generic CRUD with role rules ----------
const crud = (path, Model, { read, write, populate = '' }) => {
  router.get(`/${path}`, protect, authorize(...read), async (req, res) => {
    let filter = {};
    if (req.user.role === 'patient') {            // patients only see their own data
      const me = await M.Patient.findOne({ user: req.user._id });
      if (Model === M.Appointment) filter = { patient: me?._id };
      else if (Model === M.Patient) filter = { user: req.user._id };
    }
    res.json(await Model.find(filter).populate(populate).sort('-createdAt'));
  });
  router.post(`/${path}`, protect, authorize(...write), async (req, res) => {
    if (Model === M.Appointment && req.user.role === 'patient')
      req.body.patient = (await M.Patient.findOne({ user: req.user._id }))?._id;
    res.status(201).json(await Model.create(req.body));
  });
  router.put(`/${path}/:id`, protect, authorize(...write), async (req, res) => {
    if (Model === M.User && !req.body.password) delete req.body.password;
    const doc = await Model.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    doc.set(req.body); await doc.save();            // save() so password hashing + validation run
    res.json(doc);
  });
  router.delete(`/${path}/:id`, protect, authorize('admin'), async (req, res) => {
    await Model.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' });
  });
};
const ALL = ['admin', 'doctor', 'patient', 'receptionist', 'accountant'];

crud('departments', M.Department, { read: ALL, write: ['admin'] });
crud('doctors', M.Doctor, { read: ALL, write: ['admin'], populate: 'department' });
crud('patients', M.Patient, { read: ALL, write: ['admin', 'receptionist'] });
crud('appointments', M.Appointment, { read: ALL, write: ['admin', 'receptionist', 'patient', 'doctor'], populate: 'patient doctor' });
crud('records', M.MedicalRecord, { read: ['admin', 'doctor'], write: ['doctor', 'admin'], populate: 'patient doctor' });
crud('bills', M.Bill, { read: ['admin', 'accountant'], write: ['admin', 'accountant'], populate: 'patient' });
crud('payments', M.Payment, { read: ['admin', 'accountant'], write: ['admin', 'accountant'], populate: 'bill' });
crud('beds', M.Bed, { read: ['admin', 'receptionist', 'doctor'], write: ['admin', 'receptionist'], populate: 'patient' });
crud('users', M.User, { read: ['admin'], write: ['admin'] });   // admin creates doctor/staff accounts

// ---------- Admin dashboard ----------
router.get('/dashboard', protect, authorize('admin'), async (req, res) => {
  const [patients, doctors, appointments, pending, beds, availableBeds, revenue] = await Promise.all([
    M.Patient.countDocuments(), M.Doctor.countDocuments(), M.Appointment.countDocuments(),
    M.Appointment.countDocuments({ status: 'pending' }), M.Bed.countDocuments(),
    M.Bed.countDocuments({ status: 'available' }),
    M.Payment.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);
  res.json({ patients, doctors, appointments, pending, beds, availableBeds, revenue: revenue[0]?.total || 0 });
});

module.exports = router;
