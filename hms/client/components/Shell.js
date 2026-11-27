'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { NAV, RESOURCES } from '@/lib/resources';
import Icon from '@/components/Icon';

const ICONS = { dashboard: 'grid', patients: 'users', doctors: 'heart', departments: 'building', appointments: 'calendar',
  records: 'clipboard', bills: 'file', payments: 'card', beds: 'bed', users: 'shield' };

export default function Shell({ children }) {
  const [user, setUser] = useState(null);
  const router = useRouter(); const path = usePathname();
  useEffect(() => {
    const u = localStorage.getItem('user');
    u ? setUser(JSON.parse(u)) : router.replace('/login');
  }, [router]);
  if (!user) return null;
  const logout = () => { localStorage.clear(); router.replace('/login'); };
  const items = [
    ...NAV[user.role].map((k) => ({ href: `/${k}`, label: k === 'dashboard' ? 'Dashboard' : RESOURCES[k].title, icon: ICONS[k] })),
    { href: '/symptom-checker', label: 'Symptom Checker', icon: 'shield' },
  ];
  return (
    <div className="min-h-screen md:flex">
      <aside className="flex flex-col border-b border-slate-100 bg-white p-4 md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal text-xl font-bold text-white">+</div>
          <div><p className="text-sm font-bold tracking-wide">HOSPITAL HMS</p>
            <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">{user.role}</p></div>
        </div>
        <nav className="mt-5 flex flex-wrap gap-1 md:flex-col">
          {items.map((it) => (
            <Link key={it.href} href={it.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${path === it.href ? 'bg-teal-soft font-semibold text-teal' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Icon name={it.icon} className="h-[18px] w-[18px]" />{it.label}
            </Link>))}
        </nav>
        <button onClick={logout} className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-500 hover:bg-slate-50 md:mt-auto">
          <Icon name="logout" className="h-[18px] w-[18px]" /> Logout
        </button>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex justify-end px-4 py-4 md:px-8">
          <div className="flex items-center gap-3 rounded-full border border-slate-100 bg-white py-1.5 pl-1.5 pr-4 shadow-sm">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-teal text-sm font-semibold uppercase text-white">{user.name[0]}</span>
            <span className="text-sm font-medium">{user.name}</span>
          </div>
        </header>
        <main className="px-4 pb-10 md:px-8">{children(user)}</main>
      </div>
    </div>
  );
}