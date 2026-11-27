'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import { api } from '@/lib/api';

// dept: department name -> weight. red: emergency warning sign
const SYMPTOMS = [
  { id: 'chest', label: 'Chest pain', dept: { Cardiology: 3 }, red: true },
  { id: 'breath', label: 'Shortness of breath', dept: { Cardiology: 2 }, red: true },
  { id: 'palp', label: 'Heart palpitations', dept: { Cardiology: 3 } },
  { id: 'head', label: 'Severe headache', dept: { Neurology: 3 } },
  { id: 'dizzy', label: 'Dizziness', dept: { Neurology: 2, Cardiology: 1 } },
  { id: 'numb', label: 'Numbness or weakness on one side', dept: { Neurology: 3 }, red: true },
  { id: 'seiz', label: 'Seizure', dept: { Neurology: 3 }, red: true },
  { id: 'joint', label: 'Joint pain', dept: { Orthopedics: 3 } },
  { id: 'back', label: 'Back pain', dept: { Orthopedics: 3, Neurology: 1 } },
  { id: 'injury', label: 'Bone injury or fracture', dept: { Orthopedics: 3 } },
  { id: 'cfever', label: 'Child has fever', dept: { Pediatrics: 3 } },
  { id: 'ccough', label: 'Child has cough or cold', dept: { Pediatrics: 3 } },
  { id: 'cvomit', label: 'Child vomiting', dept: { Pediatrics: 3 } },
];

function Checker({ user }) {
  const [picked, setPicked] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [dates, setDates] = useState({});
  const [msg, setMsg] = useState({ type: '', text: '' });
  useEffect(() => { api('/doctors').then(setDoctors).catch(() => {}); }, []);

  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const chosen = SYMPTOMS.filter((s) => picked.includes(s.id));
  const scores = {};
  chosen.forEach((s) => Object.entries(s.dept).forEach(([d, w]) => { scores[d] = (scores[d] || 0) + w; }));
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const total = ranked.reduce((s, [, v]) => s + v, 0);
  const top = ranked[0]?.[0];
  const emergency = chosen.some((s) => s.red);
  const matched = doctors.filter((d) => d.department?.name === top);
  const list = matched.length ? matched : doctors;

  const book = async (doc) => {
    setMsg({ type: '', text: '' });
    if (!dates[doc._id]) return setMsg({ type: 'err', text: 'Please choose a date first.' });
    try {
      await api('/appointments', { method: 'POST', body: {
        doctor: doc._id, date: dates[doc._id], status: 'pending',
        reason: 'Symptoms: ' + chosen.map((s) => s.label).join(', ') } });
      setMsg({ type: 'ok', text: `Appointment requested with ${doc.name}. Check the Appointments page.` });
    } catch (e) { setMsg({ type: 'err', text: e.message }); }
  };
  const card = 'rounded-2xl border border-slate-100 bg-white p-5 shadow-sm';

  return (<>
    <h2 className="text-2xl font-bold">Smart Symptom Checker</h2>
    <p className="mb-6 text-sm text-slate-400">Pick what you feel. We suggest the right department and doctor.</p>

    <div className={card}>
      <h3 className="mb-3 text-sm font-semibold">What are you experiencing?</h3>
      <div className="flex flex-wrap gap-2">
        {SYMPTOMS.map((s) => (
          <button key={s.id} onClick={() => toggle(s.id)} aria-pressed={picked.includes(s.id)}
            className={`rounded-full border px-4 py-2 text-sm ${picked.includes(s.id)
              ? 'border-teal bg-teal text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
            {s.label}</button>))}
      </div>
    </div>

    {emergency && (
      <div role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <p className="font-semibold">These symptoms can be an emergency.</p>
        <p>Do not wait for an appointment. Go to the nearest emergency department or call emergency services now.</p>
      </div>)}

    {top && (
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className={card}>
          <p className="text-xs text-slate-500">Suggested department</p>
          <p className="mt-1 text-3xl font-bold text-teal">{top}</p>
          <div className="mt-4 space-y-3">
            {ranked.map(([d, v]) => (
              <div key={d}>
                <div className="mb-1 flex justify-between text-xs"><span>{d}</span><span>{Math.round((v / total) * 100)}%</span></div>
                <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-teal" style={{ width: `${(v / total) * 100}%` }} /></div>
              </div>))}
          </div>
        </div>
        <div className={`${card} lg:col-span-2`}>
          <h3 className="mb-3 text-sm font-semibold">{matched.length ? `Doctors in ${top}` : 'No doctor listed in this department yet. All doctors:'}</h3>
          {!list.length && <p className="text-sm text-slate-500">No doctors added yet.</p>}
          <ul className="space-y-3">
            {list.map((d) => (
              <li key={d._id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-teal-soft font-semibold text-teal">{d.name[0]}</span>
                <div className="mr-auto"><p className="text-sm font-semibold">{d.name}</p>
                  <p className="text-xs text-slate-500">{d.specialization || d.department?.name} {d.fee ? `· ৳ ${d.fee}` : ''}</p></div>
                {user.role === 'patient' && (<>
                  <input type="date" className="input !w-auto" min={new Date().toISOString().slice(0, 10)}
                    value={dates[d._id] || ''} onChange={(e) => setDates({ ...dates, [d._id]: e.target.value })} aria-label="Appointment date" />
                  <button className="btn" onClick={() => book(d)}>Book</button></>)}
              </li>))}
          </ul>
          {user.role !== 'patient' && <p className="mt-3 text-xs text-slate-400">Patients can book directly from this page.</p>}
          {msg.text && <p role="status" className={`mt-3 text-sm ${msg.type === 'ok' ? 'text-green-600' : 'text-pulse'}`}>{msg.text}</p>}
        </div>
      </div>)}

    <p className="mt-6 text-xs text-slate-400">This tool only suggests a department. It is not a medical diagnosis. Always consult a doctor.</p>
  </>);
}
export default function Page() { return <Shell>{(user) => <Checker user={user} />}</Shell>; }