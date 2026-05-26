import React, { useState, useEffect } from 'react';
import { SKIP_TRACE_STEPS } from '../constants';
import { Card, Button, Input, Label, Textarea, SectionTitle, Badge } from './UI';
import { supabase } from '../supabase';

function StepCard({ step, index, expanded, onToggle }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div
        onClick={onToggle}
        style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: expanded ? 'var(--bg3)' : 'var(--bg2)',
          border: '1px solid var(--border)', borderRadius: expanded ? '10px 10px 0 0' : 10,
          padding: '12px 14px', cursor: 'pointer', transition: 'background 0.15s',
        }}
      >
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: 'var(--amber-dim)', border: '1px solid var(--amber-border)',
          color: 'var(--amber)', fontSize: 12, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          fontFamily: 'var(--mono)',
        }}>{index + 1}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{step.title}</div>
        </div>
        <span style={{ color: 'var(--text3)', fontSize: 16 }}>{expanded ? '−' : '+'}</span>
      </div>
      {expanded && (
        <div style={{
          background: 'var(--bg2)', border: '1px solid var(--border)',
          borderTop: 'none', borderRadius: '0 0 10px 10px',
          padding: '12px 14px 14px 54px',
        }}>
          <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7 }}>{step.detail}</p>
        </div>
      )}
    </div>
  );
}

export default function SkipTraceView() {
  const [expanded, setExpanded] = useState(0);
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({ address: '', owner_name: '', phone1: '', phone2: '', email: '', leads: '', status: 'in_progress' });
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords();
  }, []);

  async function loadRecords() {
    setLoading(true);
    const { data } = await supabase.from('skip_traces').select('*').order('created_at', { ascending: false });
    if (data) setRecords(data);
    setLoading(false);
  }

  async function handleSave() {
    setSaving(true);
    const { error } = await supabase.from('skip_traces').insert([form]);
    if (!error) { setForm({ address: '', owner_name: '', phone1: '', phone2: '', email: '', leads: '', status: 'in_progress' }); setShowForm(false); await loadRecords(); }
    setSaving(false);
  }

  async function updateStatus(id, status) {
    await supabase.from('skip_traces').update({ status }).eq('id', id);
    setRecords(r => r.map(x => x.id === id ? { ...x, status } : x));
  }

  const statusColors = {
    in_progress: 'warn',
    contact_found: 'ok',
    no_contact: 'default',
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
        <div>
          <SectionTitle>Skip-trace process — run in order</SectionTitle>
          {SKIP_TRACE_STEPS.map((step, i) => (
            <StepCard key={i} step={step} index={i} expanded={expanded === i} onToggle={() => setExpanded(expanded === i ? null : i)} />
          ))}
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <SectionTitle>Research records</SectionTitle>
            <Button onClick={() => setShowForm(!showForm)} variant="primary" size="sm">+ New record</Button>
          </div>

          {showForm && (
            <Card style={{ marginBottom: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                <div style={{ gridColumn: '1 / -1' }}><Label>Property address</Label><Input value={form.address} onChange={v => setForm(f => ({ ...f, address: v }))} placeholder="Subject property" /></div>
                <div><Label>Owner on title</Label><Input value={form.owner_name} onChange={v => setForm(f => ({ ...f, owner_name: v }))} placeholder="From tax records" /></div>
                <div><Label>Status</Label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', color: 'var(--text)' }}>
                    <option value="in_progress">In progress</option>
                    <option value="contact_found">Contact found</option>
                    <option value="no_contact">No contact found</option>
                  </select>
                </div>
                <div><Label>Phone #1 (known)</Label><Input value={form.phone1} onChange={v => setForm(f => ({ ...f, phone1: v }))} /></div>
                <div><Label>Phone #2 (known)</Label><Input value={form.phone2} onChange={v => setForm(f => ({ ...f, phone2: v }))} /></div>
                <div style={{ gridColumn: '1 / -1' }}><Label>Email (known)</Label><Input value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} /></div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <Label>New leads found (numbers, emails, relatives — log source + date)</Label>
                  <Textarea value={form.leads} onChange={v => setForm(f => ({ ...f, leads: v }))} rows={4} placeholder="e.g. Found on Whitepages: (404) 555-0123 (mobile, James Dixon — brother) · 2026-05-26&#10;Facebook: Lives in Marietta now, works at Home Depot on Powers Ferry" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button onClick={handleSave} variant="primary" disabled={saving || !form.address}>{saving ? 'Saving...' : 'Save record'}</Button>
                <Button onClick={() => setShowForm(false)} variant="ghost">Cancel</Button>
              </div>
            </Card>
          )}

          {loading
            ? <div style={{ color: 'var(--text3)', fontSize: 13, padding: '1rem 0' }}>Loading...</div>
            : records.length === 0
              ? <Card><div style={{ textAlign: 'center', color: 'var(--text3)', padding: '1.5rem', fontSize: 13 }}>No skip-trace records yet.</div></Card>
              : records.map(r => (
                <Card key={r.id} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{r.address}</div>
                      <div style={{ fontSize: 12, color: 'var(--text3)' }}>{r.owner_name}</div>
                    </div>
                    <select
                      value={r.status}
                      onChange={e => updateStatus(r.id, e.target.value)}
                      style={{ fontSize: 11, background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 6, padding: '3px 8px', color: 'var(--text)', cursor: 'pointer' }}
                    >
                      <option value="in_progress">In progress</option>
                      <option value="contact_found">Contact found</option>
                      <option value="no_contact">No contact</option>
                    </select>
                  </div>
                  {(r.phone1 || r.phone2 || r.email) && (
                    <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>
                      {r.phone1 && <span style={{ marginRight: 12 }}>📞 {r.phone1}</span>}
                      {r.phone2 && <span style={{ marginRight: 12 }}>📞 {r.phone2}</span>}
                      {r.email && <span>✉ {r.email}</span>}
                    </div>
                  )}
                  {r.leads && <div style={{ fontSize: 12, color: 'var(--text2)', background: 'var(--bg3)', borderRadius: 6, padding: '8px 10px', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{r.leads}</div>}
                </Card>
              ))
          }
        </div>
      </div>
    </div>
  );
}
