'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [show, setShow] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '', phone: '' });
  const [err, setErr] = useState('');
  const router = useRouter();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const d = await api(`/auth/${mode}`, { method: 'POST', body: f });
      localStorage.setItem('token', d.token); localStorage.setItem('user', JSON.stringify(d.user));
      router.replace(d.user.role === 'admin' ? '/dashboard' : '/appointments');
    } catch (e) { setErr(e.message); }
  };
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-md">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#5b4bc4] to-[#9a8cf0] p-6 pt-20 text-white shadow-lg">
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute right-10 top-6 grid h-14 w-14 place-items-center rounded-2xl bg-white/20 text-4xl font-bold">+</div>
          <h1 className="text-2xl font-bold leading-tight">Smart Hospital.<br />Smarter Care.</h1>
          <p className="mt-2 text-sm text-white/85">Patients, doctors, appointments and billing in one place.</p>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <h2 className="text-2xl font-bold">{mode === 'login' ? 'Login to your Account' : 'Create patient account'}</h2>
            <p className="text-sm text-slate-400">{mode === 'login' ? 'Welcome back! Enter your details.' : 'Register to book appointments.'}</p>
          </div>
          {mode === 'register' && <>
            <input className="input" placeholder="Full name" value={f.name} onChange={set('name')} required />
            <input className="input" placeholder="Phone" value={f.phone} onChange={set('phone')} /></>}
          <label className="block text-xs font-semibold">Email
            <input className="input mt-1 font-normal" type="email" placeholder="Enter your email" value={f.email} onChange={set('email')} required /></label>
          <label className="block text-xs font-semibold">Password
            <div className="relative mt-1">
              <input className="input pr-16 font-normal" type={show ? 'text' : 'password'} placeholder="Enter your password" value={f.password} onChange={set('password')} required />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">{show ? 'Hide' : 'Show'}</button>
            </div></label>
          {err && <p role="alert" className="text-sm text-pulse">{err}</p>}
          <button className="btn w-full py-3">{mode === 'login' ? 'Login' : 'Create account'}</button>
          <p className="text-center text-sm text-slate-500">
            {mode === 'login' ? 'New patient? ' : 'Have an account? '}
            <button type="button" className="font-semibold text-teal" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Create an account' : 'Log in'}</button>
          </p>
        </form>
      </div>
    </div>
  );
}