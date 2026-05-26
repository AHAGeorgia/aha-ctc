import React, { useState } from 'react';
import { SCOREBOARD_METRICS, TROUBLE_MAP, STAGE_COLORS } from '../constants';
import { Card, SectionTitle, Input, Label } from './UI';

function ScoreCard({ metric, value, onChange }) {
  const num = parseFloat(value);
  let color = 'var(--text2)';
  let barColor = 'var(--bg4)';
  let pct = 0;
  if (!isNaN(num) && metric.good !== null) {
    if (metric.key === 'fallout_rate' || metric.key === 'moveout_problems') {
      color = num <= metric.good ? 'var(--teal)' : num <= metric.warn ? 'var(--amber)' : 'var(--red)';
      barColor = num <= metric.good ? 'var(--teal)' : num <= metric.warn ? 'var(--amber)' : 'var(--red)';
      pct = Math.min(100, (num / 50) * 100);
    } else {
      color = num >= metric.good ? 'var(--teal)' : num >= metric.warn ? 'var(--amber)' : 'var(--red)';
      barColor = num >= metric.good ? 'var(--teal)' : num >= metric.warn ? 'var(--amber)' : 'var(--red)';
      pct = Math.min(100, num);
    }
  }

  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '1rem 1.25rem' }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>{metric.label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 4 }}>
        <input
          type="number"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="—"
          style={{
            width: 80, background: 'transparent', border: 'none', outline: 'none',
            fontSize: 28, fontWeight: 700, color: isNaN(num) ? 'var(--text3)' : color,
            fontFamily: 'var(--mono)', padding: 0,
          }}
        />
        {!isNaN(num) && <span style={{ fontSize: 14, color, fontWeight: 500 }}>{metric.unit}</span>}
      </div>
      <div style={{ height: 3, background: 'var(--bg4)', borderRadius: 2, marginBottom: 8 }}>
        <div style={{ height: 3, width: `${pct}%`, background: barColor, borderRadius: 2, transition: 'width 0.4s, background 0.3s' }} />
      </div>
      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{metric.target}</div>
    </div>
  );
}

export default function ScoreboardView() {
  const [values, setValues] = useState({});

  return (
    <div>
      <div style={{ marginBottom: 16, fontSize: 13, color: 'var(--text2)' }}>
        Check these 6 metrics weekly. Enter your numbers — they reveal where the pipeline is leaking.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 32 }}>
        {SCOREBOARD_METRICS.map(m => (
          <ScoreCard
            key={m.key}
            metric={m}
            value={values[m.key] || ''}
            onChange={v => setValues(prev => ({ ...prev, [m.key]: v }))}
          />
        ))}
      </div>

      <SectionTitle>Troubleshooting map</SectionTitle>
      <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 12 }}>Find the symptom. Fix the stage. Don't blame the market.</div>
      {TROUBLE_MAP.map((t, i) => (
        <div key={i} style={{
          background: 'var(--bg2)', border: '1px solid var(--border)',
          borderRadius: 10, padding: '12px 16px', marginBottom: 8,
          display: 'flex', gap: 14, alignItems: 'flex-start',
        }}>
          <div style={{ flexShrink: 0, marginTop: 2 }}>
            <span style={{ fontSize: 16 }}>⚠️</span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>{t.symptom}</div>
            <div style={{ fontSize: 11, color: 'var(--amber)', fontFamily: 'var(--mono)', marginBottom: 4 }}>Stages {t.stages}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>{t.fix}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
