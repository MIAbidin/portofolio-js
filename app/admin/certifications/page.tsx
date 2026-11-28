// app/admin/certifications/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { PageHeader, Panel } from '@/components/AdminLayout';

interface Cert {
  _id:           string;
  name:          string;
  issuer:        string;
  year:          string;
  credentialUrl: string;
  order:         number;
  isActive:      boolean;
}

const EMPTY = { name: '', issuer: '', year: '', credentialUrl: '', order: 0, isActive: true };

export default function CertificationsPage() {
  const [items,   setItems]   = useState<Cert[]>([]);
  const [form,    setForm]    = useState<any>(EMPTY);
  const [editId,  setEditId]  = useState<string | null>(null);
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res  = await fetch('/api/certifications?all=true');
    const data = await res.json();
    setItems(data.data || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function startEdit(c: Cert) {
    setEditId(c._id);
    setForm({ ...c });
    setError('');
  }

  function reset() {
    setEditId(null);
    setForm(EMPTY);
    setError('');
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const res = await fetch(
      editId ? `/api/certifications/${editId}` : '/api/certifications',
      {
        method:  editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...form, order: Number(form.order) || 0 }),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Gagal menyimpan');
      return;
    }
    reset();
    load();
  }

  async function remove(id: string) {
    if (!confirm('Hapus sertifikat ini?')) return;
    await fetch(`/api/certifications/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <>
      <PageHeader title="Certifications" sub={`${items.length} sertifikat`} />

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>⚠ {error}</div>}

      <Panel style={{ padding: 20, marginBottom: 20 }}>
        <form onSubmit={save} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr', gap: 12 }}>
          <input className="form-input" placeholder="Nama sertifikat *" required
            value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="form-input" placeholder="Penerbit (issuer)"
            value={form.issuer} onChange={e => setForm({ ...form, issuer: e.target.value })} />
          <input className="form-input" placeholder="Tahun" maxLength={4}
            value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} />
          <input className="form-input" type="number" min={0} placeholder="Urutan"
            value={form.order} onChange={e => setForm({ ...form, order: e.target.value })} />

          <input className="form-input" style={{ gridColumn: 'span 3' }} placeholder="URL kredensial (opsional)"
            value={form.credentialUrl} onChange={e => setForm({ ...form, credentialUrl: e.target.value })} />

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: '#94a3b8' }}>
            <input type="checkbox" checked={form.isActive}
              onChange={e => setForm({ ...form, isActive: e.target.checked })} />
            Tampilkan
          </label>

          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary">
              {editId ? 'Simpan Perubahan' : 'Tambah Sertifikat'}
            </button>
            {editId && (
              <button type="button" className="btn btn-ghost" onClick={reset}>Batal</button>
            )}
          </div>
        </form>
      </Panel>

      <Panel style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 24, fontFamily: 'DM Mono, monospace', fontSize: '0.75rem', color: '#475569' }}>Loading...</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 24, fontFamily: 'DM Mono, monospace', fontSize: '0.75rem', color: '#374151' }}>Belum ada sertifikat.</div>
        ) : (
          items.map(c => (
            <div key={c._id} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
              borderBottom: '1px solid rgba(255,255,255,0.03)', opacity: c.isActive ? 1 : 0.45,
            }}>
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: '#374151', width: 28 }}>{c.order}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: '#e2e8f0', fontSize: '0.875rem' }}>{c.name}</div>
                <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.66rem', color: '#64748b' }}>
                  {c.issuer}{c.year ? ` — ${c.year}` : ''}{!c.isActive ? ' · disembunyikan' : ''}
                </div>
              </div>
              <button className="btn btn-ghost" onClick={() => startEdit(c)}>Edit</button>
              <button className="btn btn-danger" onClick={() => remove(c._id)}>Hapus</button>
            </div>
          ))
        )}
      </Panel>
    </>
  );
}