import React, { useState } from 'react';
import { STAGE_NAMES, STAGE_COLORS } from '../constants';
import { Badge, Card, Button, Input, Select, Label, MetricCard, SectionTitle, EmptyState } from './UI';

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = Math.ceil((new Date(dateStr) - new Date()) / 86400000);
  return diff;
}

function getNextFirstTuesday() {
  const dates = [];
  let d = new Date();
  d.setDate(1);
  for (let i = 0; i < 6; i++) {
    const day = d.getDay();
    const add = (2 - day + 7) % 7;
    const tues = new Date(d);
    tues.setDate(1 + add);
    if (tues >= new Date()) dates.push(new Date(tues));
    d.setMonth(d.getMonth() + 1);
    d.setDate(1);
  }
  return dates;
}

function UrgencyBadge({ saleDate }) {
  const days = daysUntil(saleDate);
  if (days === null) return null;
  if (days < 0) return <Badge variant="urgent">Sale passed</Badge>;
  if (days <= 7) return <Badge variant="urgent">⚡ {days}d to FC sale</Badge>;
  if (days <= 14) return <Badge variant="warn">🕐 {days}d to FC sale</Badge>;
  return <Badge variant="ok">{days}d to FC sale</Badge>;
}

function DealChip({ deal, onClick }) {
  const colors = STAGE_COLORS[deal.stage];
  return (
    <div
      onClick={() => onClick(deal)}
      style={{
        background: 'var(--bg3)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        padding: '10px 12px',
        marginBottom: 6,
        cursor: 'pointer',
        transition: 'border-color 0.15s, background 0.15s',
        borderLeft: `3px solid ${colors.accent}`,
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.background = 'var(--bg4)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg3)'; }}
    >
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', marginBottom: 2, lineHeight: 1.3 }}>{deal.address}</div>
      <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: deal.sale_date ? 6 : 0 }}>
        {deal.seller_name || 'No seller'}{deal.price ? ` · ${deal.price}` : ''}
      </div>
      {deal.sale_date && <UrgencyBadge saleDate={deal.sale_date} />}
    </div>
  );
}

export default function PipelineView({ deals, onDealClick, onAddDeal, loading }) {
  const [form, setForm] = useState({
    address: '', stage: '2', seller_name: '', price: '', sale_date: '', notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fcDeals = deals.filter(d => d.sale_date).length;
  const intakeDeals = deals.filter(d => d.stage <= 2).length;
  const auctions = getNextFirstTuesday();
  const nextAuction = auctions[0];
  const nextAuctionDays = nextAuction ? daysUntil(nextAuction) : null;

  const handleAdd = async () => {
    if (!form.address.trim()) return;
    setSaving(true);
    await onAddDeal({ ...form, stage: parseInt(form.stage) });
    setForm({ address: '', stage: '2', seller_name: '', price: '', sale_date: '', notes: '' });
    setShowForm(false);
    setSaving(false);
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 24 }}>
        <MetricCard label="Active deals" value={deals.length} sub="all stages" />
        <MetricCard label="FC files" value={fcDeals} sub="need sale-stop watch" />
        <MetricCard
          label="Next GA auction"
          value={nextAuction ? nextAuction.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}
          sub={nextAuctionDays !== null ? `${nextAuctionDays} days away` : ''}
        />
        <MetricCard label="Pending intake" value={intakeDeals} sub="stages 1–2" />
      </div>

      {nextAuctionDays !== null && nextAuctionDays <= 14 && (
        <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red-border)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--red)', display: 'flex', alignItems: 'center', gap: 8 }}>
          ⚡ <strong>Next Georgia foreclosure auction is in {nextAuctionDays} days.</strong> All active FC sale-stops must be underway now.
        </div>
      )}

      <SectionTitle>7-stage pipeline</SectionTitle>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(140px, 1fr))', gap: 8, overflowX: 'auto', paddingBottom: 8 }}>
        {[1, 2, 3, 4, 5, 6, 7].map(s => {
          const stageDeals = deals.filter(d => d.stage === s);
          const colors = STAGE_COLORS[s];
          return (
            <div key={s} style={{ minWidth: 140 }}>
              <div style={{
                padding: '7px 10px',
                borderRadius: '8px 8px 0 0',
                fontSize: 11,
                fontWeight: 600,
                color: colors.label,
                background: colors.bg,
                border: `1px solid ${colors.accent}22`,
                borderBottom: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <span>{s} · {STAGE_NAMES[s]}</span>
                {stageDeals.length > 0 && <span style={{ background: `${colors.accent}22`, color: colors.label, borderRadius: 10, padding: '1px 6px', fontSize: 10 }}>{stageDeals.length}</span>}
              </div>
              <div style={{
                border: `1px solid ${colors.accent}22`,
                borderTop: 'none',
                borderRadius: '0 0 8px 8px',
                padding: 8,
                minHeight: 100,
                background: 'var(--bg2)',
              }}>
                {stageDeals.length === 0
                  ? <div style={{ textAlign: 'center', color: 'var(--text3)', fontSize: 11, padding: '16px 0' }}>Empty</div>
                  : stageDeals.map(d => <DealChip key={d.id} deal={d} onClick={onDealClick} />)
                }
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 24 }}>
        {!showForm
          ? <Button onClick={() => setShowForm(true)} variant="primary">+ Add deal to pipeline</Button>
          : (
            <Card>
              <SectionTitle>New deal</SectionTitle>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div><Label>Property address *</Label><Input value={form.address} onChange={v => setForm(f => ({ ...f, address: v }))} placeholder="e.g. 5811 Shadow Rock Dr, Atlanta GA" /></div>
                <div>
                  <Label>Stage</Label>
                  <Select value={form.stage} onChange={v => setForm(f => ({ ...f, stage: v }))}>
                    {[1, 2, 3, 4, 5, 6, 7].map(s => <option key={s} value={s}>Stage {s} — {STAGE_NAMES[s]}</option>)}
                  </Select>
                </div>
                <div><Label>Seller name</Label><Input value={form.seller_name} onChange={v => setForm(f => ({ ...f, seller_name: v }))} placeholder="Full legal name" /></div>
                <div><Label>Purchase price</Label><Input value={form.price} onChange={v => setForm(f => ({ ...f, price: v }))} placeholder="e.g. $85,000" /></div>
                <div><Label>FC sale date (if any)</Label><Input type="date" value={form.sale_date} onChange={v => setForm(f => ({ ...f, sale_date: v }))} /></div>
                <div><Label>Notes / key risks</Label><Input value={form.notes} onChange={v => setForm(f => ({ ...f, notes: v }))} placeholder="HOA issue, probate, angry heir..." /></div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button onClick={handleAdd} variant="primary" disabled={saving || !form.address.trim()}>{saving ? 'Saving...' : 'Add deal'}</Button>
                <Button onClick={() => setShowForm(false)} variant="ghost">Cancel</Button>
              </div>
            </Card>
          )
        }
      </div>

      <div style={{ marginTop: 32 }}>
        <SectionTitle>Georgia auction calendar</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
          {auctions.map((d, i) => {
            const days = daysUntil(d);
            return (
              <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
                  {d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: i === 0 ? 'numeric' : undefined })}
                </div>
                <Badge variant={days <= 14 ? 'urgent' : days <= 30 ? 'warn' : 'default'}>{days}d away</Badge>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
