import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabase';
import PipelineView from './components/PipelineView';
import DealDetail from './components/DealDetail';
import ChecklistsView from './components/ChecklistsView';
import SkipTraceView from './components/SkipTraceView';
import ScoreboardView from './components/ScoreboardView';
import { Spinner } from './components/UI';

const NAV = [
  { id: 'pipeline', label: 'Pipeline', icon: '▦' },
  { id: 'checklists', label: 'Checklists', icon: '☑' },
  { id: 'skiptrace', label: 'Skip Trace', icon: '◎' },
  { id: 'scoreboard', label: 'Scoreboard', icon: '▲' },
];

const SETUP_MSG = !process.env.REACT_APP_SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL === '';

export default function App() {
  const [tab, setTab] = useState('pipeline');
  const [deals, setDeals] = useState([]);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [checkStates, setCheckStates] = useState({});
  const [loading, setLoading] = useState(true);

  const loadDeals = useCallback(async () => {
    if (SETUP_MSG) { setLoading(false); return; }
    const { data } = await supabase.from('deals').select('*').order('created_at', { ascending: false });
    if (data) setDeals(data);
    setLoading(false);
  }, []);

  const loadCheckStates = useCallback(async () => {
    if (SETUP_MSG) return;
    const { data } = await supabase.from('check_states').select('*');
    if (data) {
      const map = {};
      data.forEach(r => { map[r.key] = r.checked; });
      setCheckStates(map);
    }
  }, []);

  useEffect(() => {
    loadDeals();
    loadCheckStates();
  }, [loadDeals, loadCheckStates]);

  async function handleAddDeal(deal) {
    if (SETUP_MSG) {
      const newDeal = { ...deal, id: Date.now(), created_at: new Date().toISOString() };
      setDeals(d => [newDeal, ...d]);
      return;
    }
    const { data } = await supabase.from('deals').insert([deal]).select();
    if (data) setDeals(d => [...data, ...d]);
  }

  async function handleUpdateDeal(updated) {
    if (SETUP_MSG) {
      setDeals(d => d.map(x => x.id === updated.id ? updated : x));
      setSelectedDeal(updated);
      return;
    }
    const { id, created_at, ...fields } = updated;
    await supabase.from('deals').update(fields).eq('id', id);
    setDeals(d => d.map(x => x.id === id ? updated : x));
    setSelectedDeal(updated);
  }

  async function handleDeleteDeal(id) {
    if (SETUP_MSG) { setDeals(d => d.filter(x => x.id !== id)); setSelectedDeal(null); return; }
    await supabase.from('deals').delete().eq('id', id);
    setDeals(d => d.filter(x => x.id !== id));
    setSelectedDeal(null);
  }

  async function handleToggleCheck(key) {
    const next = !checkStates[key];
    setCheckStates(prev => ({ ...prev, [key]: next }));
    if (!SETUP_MSG) {
      await supabase.from('check_states').upsert([{ key, checked: next }], { onConflict: 'key' });
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: 200, flexShrink: 0, background: 'var(--bg2)',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        padding: '0 0 1rem',
      }}>
        <div style={{ padding: '1.25rem 1.25rem 0.75rem', borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--amber)', letterSpacing: '0.05em', marginBottom: 2 }}>AHA</div>
          <div style={{ fontSize: 11, color: 'var(--text3)' }}>Contract-to-Close</div>
        </div>

        <nav style={{ flex: 1, padding: '0 8px' }}>
          {NAV.map(n => (
            <button
              key={n.id}
              onClick={() => { setTab(n.id); if (n.id !== 'pipeline') setSelectedDeal(null); }}
              style={{
                width: '100%', textAlign: 'left', padding: '9px 12px',
                display: 'flex', alignItems: 'center', gap: 10,
                background: tab === n.id ? 'var(--bg4)' : 'transparent',
                border: 'none', borderRadius: 8,
                color: tab === n.id ? 'var(--text)' : 'var(--text3)',
                fontWeight: tab === n.id ? 600 : 400,
                fontSize: 13, cursor: 'pointer', marginBottom: 2,
                transition: 'background 0.15s, color 0.15s',
              }}
              onMouseEnter={e => { if (tab !== n.id) { e.currentTarget.style.background = 'var(--bg3)'; e.currentTarget.style.color = 'var(--text2)'; } }}
              onMouseLeave={e => { if (tab !== n.id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text3)'; } }}
            >
              <span style={{ fontSize: 14, opacity: 0.7 }}>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border)', marginTop: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 2 }}>Coordinator</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)' }}>Sergio Campos</div>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 8 }}>
            Next GA auction:<br />
            <span style={{ color: 'var(--amber)', fontWeight: 600 }}>First Tuesday monthly</span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'auto', padding: '1.5rem 2rem', background: 'var(--bg)' }}>
        {SETUP_MSG && (
          <div style={{
            background: 'var(--amber-dim)', border: '1px solid var(--amber-border)',
            borderRadius: 10, padding: '14px 18px', marginBottom: 20,
            fontSize: 13, color: 'var(--amber)', lineHeight: 1.7,
          }}>
            <strong>⚡ Setup needed:</strong> Add your Supabase credentials to <code style={{ fontFamily: 'var(--mono)', background: 'rgba(0,0,0,0.2)', padding: '1px 5px', borderRadius: 4 }}>.env</code> to enable persistent storage.
            See the <strong>DEPLOY.md</strong> file for step-by-step instructions. The app works in demo mode until then — data won't persist between page reloads.
          </div>
        )}

        {tab === 'pipeline' && !selectedDeal && (
          <PipelineView
            deals={deals}
            onDealClick={d => { setSelectedDeal(d); }}
            onAddDeal={handleAddDeal}
            loading={loading}
          />
        )}

        {tab === 'pipeline' && selectedDeal && (
          <DealDetail
            deal={deals.find(d => d.id === selectedDeal.id) || selectedDeal}
            onBack={() => setSelectedDeal(null)}
            onUpdate={handleUpdateDeal}
            onDelete={handleDeleteDeal}
            checkStates={checkStates}
            onToggleCheck={handleToggleCheck}
          />
        )}

        {tab === 'checklists' && <div><h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 20 }}>Stage checklists</h2><ChecklistsView /></div>}
        {tab === 'skiptrace' && <div><h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 20 }}>Skip trace</h2><SkipTraceView /></div>}
        {tab === 'scoreboard' && <div><h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 20 }}>Scoreboard</h2><ScoreboardView /></div>}
      </main>
    </div>
  );
}
