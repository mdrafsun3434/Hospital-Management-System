'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import Icon from '@/components/Icon';
import { api } from '@/lib/api';

const card = 'rounded-2xl border border-slate-100 bg-white p-5 shadow-sm';

function Stat({ label, value, icon }) {
  return (
    <div className={`${card} flex items-start justify-between`}>
      <div><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div>
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-soft text-teal"><Icon name={icon} /></span>
    </div>);
}
function Donut({ title, parts }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const R = 52, C = 2 * Math.PI * R; let offset = 0;
  return (
    <div className={card}>
      <h3 className="mb-4 text-sm font-semibold">{title}</h3>
      <div className="flex items-center gap-6">
        <div className="relative h-32 w-32 shrink-0">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle cx="70" cy="70" r={R} fill="none" stroke="#eef0f7" strokeWidth="16" />
            {total > 0 && parts.map((p) => {
              const len = (p.value / total) * C;
              const el = <circle key={p.label} cx="70" cy="70" r={R} fill="none" stroke={p.color} strokeWidth="16"
                strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} />;
              offset += len; return el;
            })}
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div><p className="text-xl font-bold">{total}</p><p className="text-[10px] text-slate-400">Total</p></div></div>
        </div>
        <ul className="space-y-2 text-sm">
          {parts.map((p) => (
            <li key={p.label} className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
              <span className="text-slate-500">{p.label}</span>
              <span className="ml-auto pl-3 font-semibold">{p.value}</span>
            </li>))}
        </ul>
      </div>
    </div>);
}
const count = (rows, key, v) => rows.filter((r) => r[key] === v).length;

function Dashboard() {
  const [d, setD] = useState(null);
  useEffect(() => {
    Promise.all([api('/dashboard'), api('/appointments'), api('/beds'), api('/bills')])
      .then(([s, appts, beds, bills]) => setD({ s, appts, beds, bills })).catch(() => setD(false));
  }, []);
  if (d === null) return <p>Loading…</p>;
  if (d === false) return <p className="text-pulse">Could not load data. Is the server running?</p>;
  const { s, appts, beds, bills } = d;
  return (<>
    <h2 className="text-2xl font-bold">Dashboard</h2>
    <p className="mb-6 text-sm text-slate-400">Live overview from your hospital database</p>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      <Stat label="Total Patients" value={s.patients} icon="users" />
      <Stat label="Total Doctors" value={s.doctors} icon="heart" />
      <Stat label="Appointments" value={s.appointments} icon="calendar" />
      <Stat label="Pending Appointments" value={s.pending} icon="clock" />
      <Stat label="Beds Free" value={`${s.availableBeds} / ${s.beds}`} icon="bed" />
      <Stat label="Revenue Collected" value={`৳ ${s.revenue}`} icon="card" />
    </div>
    <div className="mt-4 grid gap-4 lg:grid-cols-3">
      <Donut title="Bed availability" parts={[
        { label: 'Available', value: count(beds, 'status', 'available'), color: '#a78bfa' },
        { label: 'Occupied', value: count(beds, 'status', 'occupied'), color: '#2fcf9b' }]} />
      <Donut title="Appointments by status" parts={[
        { label: 'Pending', value: count(appts, 'status', 'pending'), color: '#f26fb0' },
        { label: 'Confirmed', value: count(appts, 'status', 'confirmed'), color: '#a78bfa' },
        { label: 'Completed', value: count(appts, 'status', 'completed'), color: '#2fcf9b' },
        { label: 'Cancelled', value: count(appts, 'status', 'cancelled'), color: '#f5a524' }]} />
      <Donut title="Bills status" parts={[
        { label: 'Paid', value: count(bills, 'status', 'paid'), color: '#2fcf9b' },
        { label: 'Partial', value: count(bills, 'status', 'partial'), color: '#f5a524' },
        { label: 'Unpaid', value: count(bills, 'status', 'unpaid'), color: '#f26fb0' }]} />
    </div></>);
}
export default function Page() { return <Shell>{() => <Dashboard />}</Shell>; }