// One config drives every CRUD page. type: text | number | date | select | ref
export const RESOURCES = {
  patients: { title: 'Patients', fields: [
    { key: 'name', label: 'Name' }, { key: 'age', label: 'Age', type: 'number' },
    { key: 'gender', label: 'Gender', type: 'select', options: ['male', 'female', 'other'] },
    { key: 'phone', label: 'Phone' }, { key: 'bloodGroup', label: 'Blood group' }, { key: 'address', label: 'Address' }] },
  doctors: { title: 'Doctors', fields: [
    { key: 'name', label: 'Name' }, { key: 'specialization', label: 'Specialization' },
    { key: 'department', label: 'Department', type: 'ref', ref: 'departments', show: 'name' },
    { key: 'phone', label: 'Phone' }, { key: 'fee', label: 'Fee', type: 'number' }] },
  departments: { title: 'Departments', fields: [{ key: 'name', label: 'Name' }, { key: 'description', label: 'Description' }] },
  appointments: { title: 'Appointments', fields: [
    { key: 'patient', label: 'Patient', type: 'ref', ref: 'patients', show: 'name', hideInForm: ['patient'] },
    { key: 'doctor', label: 'Doctor', type: 'ref', ref: 'doctors', show: 'name' },
    { key: 'date', label: 'Date', type: 'date' }, { key: 'time', label: 'Time' }, { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status', type: 'select', options: ['pending', 'confirmed', 'completed', 'cancelled'], hideInForm: ['patient'] }] },
  records: { title: 'Medical records', fields: [
    { key: 'patient', label: 'Patient', type: 'ref', ref: 'patients', show: 'name' },
    { key: 'doctor', label: 'Doctor', type: 'ref', ref: 'doctors', show: 'name' },
    { key: 'diagnosis', label: 'Diagnosis' }, { key: 'prescription', label: 'Prescription' }, { key: 'notes', label: 'Notes' }] },
  bills: { title: 'Bills', fields: [
    { key: 'patient', label: 'Patient', type: 'ref', ref: 'patients', show: 'name' },
    { key: 'description', label: 'Description' }, { key: 'amount', label: 'Amount', type: 'number' },
    { key: 'status', label: 'Status', type: 'select', options: ['unpaid', 'partial', 'paid'] }] },
  payments: { title: 'Payments', fields: [
    { key: 'bill', label: 'Bill', type: 'ref', ref: 'bills', show: 'description' },
    { key: 'amount', label: 'Amount', type: 'number' },
    { key: 'method', label: 'Method', type: 'select', options: ['cash', 'card', 'mobile_banking'] }] },
  beds: { title: 'Beds', fields: [
    { key: 'number', label: 'Bed no.' }, { key: 'ward', label: 'Ward' },
    { key: 'status', label: 'Status', type: 'select', options: ['available', 'occupied'] },
    { key: 'patient', label: 'Patient', type: 'ref', ref: 'patients', show: 'name' }] },
  users: { title: 'Staff accounts', fields: [
    { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'password', label: 'Password', hideInTable: true },
    { key: 'role', label: 'Role', type: 'select', options: ['admin', 'doctor', 'receptionist', 'accountant'] }] },
};
export const NAV = {
  admin: ['dashboard', 'patients', 'doctors', 'departments', 'appointments', 'records', 'bills', 'payments', 'beds', 'users'],
  doctor: ['patients', 'appointments', 'records', 'beds'],
  receptionist: ['patients', 'appointments', 'beds'],
  accountant: ['patients', 'bills', 'payments'],
  patient: ['appointments', 'doctors'],
};
export const CAN_WRITE = {
  patients: ['admin', 'receptionist'], doctors: ['admin'], departments: ['admin'], users: ['admin'],
  appointments: ['admin', 'receptionist', 'patient', 'doctor'], records: ['admin', 'doctor'],
  bills: ['admin', 'accountant'], payments: ['admin', 'accountant'], beds: ['admin', 'receptionist'],
};
