import React, { useState, useEffect } from 'react';
import { STAGE_NAMES, STAGE_COLORS, CHECKLISTS } from '../constants';
import { Card, Button, Input, Select, Label, Textarea, Badge, SectionTitle, Divider } from './UI';

function daysUntil(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / 86400000);
}

function ChecklistSection({ deal, checklist, checkStates, onToggle }) {
  const completed = checklist.items.filter((_, i) => checkStates[`${deal.id}_${checklist.id}_${i}`]).length;
  const total = checklist.items.length;
  const pct = Math.round((completed / total) * 100);
  const colors = STAGE_COLORS[checklist.stage];

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: colors.label }}>{checklist.title}</div>
        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{completed}/{total}</div>
      </div>
      <div style={{ height: 3, background: 'var(--bg4)', borderRadius: 2, marginBottom: 10 }}>
        <div style={{ height: 3, width: `${pct}%`, background: colors.accent, borderRadius: 2, transition: 'width 0.3s' }} />
      </div>
      {checklist.items.map((item, i) => {
        const key = `${deal.id}_${checklist.id}_${i}`;
        const checked = !!checkStates[key];
        return (
          <div
            key={i}
            onClick={() => onToggle(key)}
            style={{
              display: 'flex', alignItems: 'flex-start', gap: 10, padding: '7px 0',
              borderBottom: i < checklist.items.length - 1 ? '1px solid var(--border)' : 'none',
              cursor: 'pointer',
            }}
          >
            <div style={{
              width: 16, height: 16, borderRadius: 4, border: `1.5px solid ${checked ? colors.accent : 'var(--border2)'}`,
              background: checked ? colors.accent : 'transparent', flexShrink: 0, marginTop: 2,
              display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s',
            }}>
              {checked && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="#0f0f0f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
            </div>
            <span style={{ fontSize: 13, color: checked ? 'var(--text3)' : 'var(--text)', textDecoration: checked ? 'line-through' : 'none', lineHeight: 1.5 }}>{item}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function DealDetail({ deal, onBack, onUpdate, onDelete, checkStates, onToggleCheck }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...deal });
  const [saving, setSaving] = useState(false);
  const [activeChecklist, setActiveChecklist] = useState(deal.stage);

  useEffect(() => { setForm({ ...deal }); }, [deal]);

  const days = daysUntil(deal.sale_date);
  const colors = STAGE_COLORS[deal.stage];

  const handleSave = async () => {
    setSaving(true);
    await onUpdate({ ...form, stage: parseInt(form.stage) });
    setEditing(false);
    setSaving(false);
  };

  const stageChecklist = CHECKLISTS.find(c => c.stage === activeChecklist);

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button onClick={onBack} variant="ghost" size="sm">← Back to pipeline</Button>
      </div>

      {deal.sale_date && days !== null && days <= 14 && (
        <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red-border)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--red)' }}>
          ⚡ <strong>Foreclosure sale in {days} day{days !== 1 ? 's' : ''}</strong> ({deal.sale_date}). Sale-stop must already be in motion.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16, alignItems: 'start' }}>
        <div>
          <Card style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16, gap: 12 }}>
              <div>
                <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{deal.address}</h1>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Badge variant="blue">Stage {deal.stage}: {STAGE_NAMES[deal.stage]}</Badge>
                  {deal.sale_date && <Badge variant={days !== null && days <= 7 ? 'urgent' : days !== null && days <= 14 ? 'warn' : 'ok'}>
                    {days !== null ? `FC sale in ${days}d` : `FC: ${deal.sale_date}`}
                  </Badge>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {!editing && <Button onClick={() => setEditing(true)} size="sm">Edit</Button>}
                <Button onClick={() => { if (window.confirm('Remove this deal?')) onDelete(deal.id); }} variant="danger" size="sm">Delete</Button>
              </div>
            </div>

            {editing ? (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div><Label>Address</Label><Input value={form.address} onChange={v => setForm(f => ({ ...f, address: v }))} /></div>
                  <div>
                    <Label>Stage</Label>
                    <Select value={form.stage} onChange={v => setForm(f => ({ ...f, stage: v }))}>
                      {[1,2,3,4,5,6,7].map(s => <option key={s} value={s}>Stage {s} — {STAGE_NAMES[s]}</option>)}
                    </Select>
                  </div>
                  <div><Label>Seller name</Label><Input value={form.seller_name || ''} onChange={v => setForm(f => ({ ...f, seller_name: v }))} /></div>
                  <div><Label>Purchase price</Label><Input value={form.price || ''} onChange={v => setForm(f => ({ ...f, price: v }))} /></div>
                  <div><Label>Seller phone</Label><Input value={form.seller_phone || ''} onChange={v => setForm(f => ({ ...f, seller_phone: v }))} /></div>
                  <div><Label>Seller email</Label><Input value={form.seller_email || ''} onChange={v => setForm(f => ({ ...f, seller_email: v }))} /></div>
                  <div><Label>FC sale date</Label><Input type="date" value={form.sale_date || ''} onChange={v => setForm(f => ({ ...f, sale_date: v }))} /></div>
                  <div><Label>Title company</Label><Input value={form.title_company || ''} onChange={v => setForm(f => ({ ...f, title_company: v }))} /></div>
                  <div><Label>Attorney</Label><Input value={form.attorney || ''} onChange={v => setForm(f => ({ ...f, attorney: v }))} /></div>
                  <div><Label>Lender name</Label><Input value={form.lender || ''} onChange={v => setForm(f => ({ ...f, lender: v }))} /></div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <Label>Notes / open items</Label>
                  <Textarea value={form.notes || ''} onChange={v => setForm(f => ({ ...f, notes: v }))} rows={4} placeholder="Key risks, open items, promises made, planned exit..." />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button onClick={handleSave} variant="primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
                  <Button onClick={() => { setEditing(false); setForm({ ...deal }); }} variant="ghost">Cancel</Button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  {[
                    ['Seller', deal.seller_name],
                    ['Price', deal.price],
                    ['Seller phone', deal.seller_phone],
                    ['Seller email', deal.seller_email],
                    ['FC sale date', deal.sale_date],
                    ['Title company', deal.title_company],
                    ['Attorney', deal.attorney],
                    ['Lender', deal.lender],
                  ].map(([label, val]) => (
                    <div key={label}>
                      <Label>{label}</Label>
                      <div style={{ fontSize: 13, color: val ? 'var(--text)' : 'var(--text3)', fontWeight: val ? 500 : 400 }}>{val || '—'}</div>
                    </div>
                  ))}
                </div>
                {deal.notes && (
                  <div>
                    <Label>Notes</Label>
                    <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6, background: 'var(--bg3)', borderRadius: 8, padding: '10px 12px', whiteSpace: 'pre-wrap' }}>{deal.notes}</div>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>

        <div>
          <Card>
            <SectionTitle>Stage checklists</SectionTitle>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 16 }}>
              {[1,2,3,4,5,6,7].map(s => {
                const cl = CHECKLISTS.find(c => c.stage === s);
                const completed = cl ? cl.items.filter((_, i) => checkStates[`${deal.id}_${cl.id}_${i}`]).length : 0;
                const total = cl ? cl.items.length : 0;
                const pct = total ? Math.round((completed/total)*100) : 0;
                const clr = STAGE_COLORS[s];
                return (
                  <button
                    key={s}
                    onClick={() => setActiveChecklist(s)}
                    style={{
                      padding: '4px 8px', fontSize: 11, fontWeight: 600, borderRadius: 6,
                      border: `1px solid ${activeChecklist === s ? clr.accent : 'var(--border)'}`,
                      background: activeChecklist === s ? `${clr.accent}22` : 'transparent',
                      color: activeChecklist === s ? clr.label : 'var(--text3)',
                      cursor: 'pointer',
                    }}
                  >
                    {s} {pct === 100 ? '✓' : `${pct}%`}
                  </button>
                );
              })}
            </div>
            {stageChecklist && (
              <ChecklistSection
                deal={deal}
                checklist={stageChecklist}
                checkStates={checkStates}
                onToggle={onToggleCheck}
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
