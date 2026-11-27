'use client';
import { useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import Shell from '@/components/Shell';
import { api } from '@/lib/api';
import { RESOURCES, CAN_WRITE, NAV } from '@/lib/resources';

function Table({ name, user }) {
  const cfg = RESOURCES[name];
  const [rows, setRows] = useState([]);
  const [refs, setRefs] = useState({});
  const [form, setForm] = useState(null);   // null = closed, {} = new, {_id} = edit
  const [err, setErr] = useState('');
  const canWrite = CAN_WRITE[name].includes(user.role);
  const canDelete = user.role === 'admin';
  const formFields = cfg.fields.filter((f) => !f.hideInForm?.includes(user.role));

  const load = () => api(`/${name}`).then(setRows).catch((e) => setErr(e.message));
  useEffect(() => {
    load();
    formFields.filter((f) => f.type === 'ref').forEach((f) =>
      api(`/${f.ref}`).then((d) => setRefs((r) => ({ ...r, [f.ref]: d }))).catch(() => {}));
  }, [name]);

  const val = (row, f) => {
    const v = row[f.key];
    if (f.type === 'ref') return v?.[f.show] ?? '';
    if (f.type === 'date') return v ? new Date(v).toLocaleDateString() : '';
    return v ?? '';
  };
  const save = async (e) => {
    e.preventDefault(); setErr('');
    const body = { ...form };
    formFields.filter((f) => f.type === 'ref').forEach((f) => { body[f.key] = body[f.key]?._id || body[f.key] || undefined; });
    try {
      await api(form._id ? `/${name}/${form._id}` : `/${name}`, { method: form._id ? 'PUT' : 'POST', body });
      setForm(null); load();
    } catch (e) { setErr(e.message); }
  };
  const remove = async (id) => { if (confirm('Delete this item?')) { await api(`/${name}/${id}`, { method: 'DELETE' }); load(); } };
  const edit = (row) => { const c = { ...row }; if (c.date) c.date = c.date.slice(0, 10); delete c.password; setForm(c); };
  const cols = cfg.fields.filter((f) => !f.hideInTable);

  return (<>
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-2xl font-semibold">{cfg.title}</h2>
      {canWrite && <button className="btn" onClick={() => setForm({})}>Add new</button>}
    </div>
    {err && <p role="alert" className="mb-3 text-sm text-pulse">{err}</p>}
    {form && (
      <form onSubmit={save} className="mb-6 grid gap-3 rounded border border-slate-200 bg-white p-4 sm:grid-cols-2">
        {formFields.map((f) => (
          <label key={f.key} className="text-sm">{f.label}
            {f.type === 'select' ? (
              <select className="input mt-1" value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                <option value="">Select…</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
            ) : f.type === 'ref' ? (
              <select className="input mt-1" value={form[f.key]?._id || form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                <option value="">Select…</option>
                {(refs[f.ref] || []).map((o) => <option key={o._id} value={o._id}>{o[f.show]}</option>)}</select>
            ) : (
              <input className="input mt-1" type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.key === 'password' ? 'password' : 'text'}
                value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />)}
          </label>))}
        <div className="flex gap-2 sm:col-span-2">
          <button className="btn">Save</button>
          <button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button>
        </div>
      </form>)}
    <div className="overflow-x-auto rounded border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-teal-soft"><tr>
          {cols.map((f) => <th key={f.key} className="px-3 py-2 font-medium">{f.label}</th>)}
          {(canWrite || canDelete) && <th className="px-3 py-2" />}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r._id} className="border-t border-slate-100">
              {cols.map((f) => <td key={f.key} className="px-3 py-2">{val(r, f)}</td>)}
              {(canWrite || canDelete) && <td className="space-x-2 px-3 py-2 text-right">
                {canWrite && <button className="btn-ghost" onClick={() => edit(r)}>Edit</button>}
                {canDelete && <button className="btn-ghost text-pulse" onClick={() => remove(r._id)}>Delete</button>}</td>}
            </tr>))}
          {!rows.length && <tr><td className="px-3 py-6 text-slate-500" colSpan={9}>Nothing here yet.</td></tr>}
        </tbody>
      </table>
    </div></>);
}
export default function Page({ params }) {
  if (!RESOURCES[params.resource]) notFound();
  return <Shell>{(user) => NAV[user.role].includes(params.resource)
    ? <Table key={params.resource} name={params.resource} user={user} />
    : <p>You do not have access to this page.</p>}</Shell>;
}
