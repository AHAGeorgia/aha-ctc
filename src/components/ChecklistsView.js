import React, { useState } from 'react';
import { CHECKLISTS, STAGE_COLORS } from '../constants';
import { Card, SectionTitle } from './UI';

export default function ChecklistsView() {
  const [open, setOpen] = useState(2);

  return (
    <div>
      <div style={{ marginBottom: 16, fontSize: 13, color: 'var(--text2)' }}>
        Reference checklists for every stage. For deal-specific progress tracking, open a deal from the Pipeline tab.
      </div>
      {CHECKLISTS.map(cl => {
        const colors = STAGE_COLORS[cl.stage];
        const isOpen = open === cl.stage;
        return (
          <div key={cl.id} style={{ marginBottom: 8 }}>
            <div
              onClick={() => setOpen(isOpen ? null : cl.stage)}
              style={{
                background: 'var(--bg2)', border: `1px solid ${isOpen ? colors.accent + '44' : 'var(--border)'}`,
                borderRadius: isOpen ? '12px 12px 0 0' : 12, padding: '12px 16px',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                transition: 'border-color 0.15s',
                borderLeft: `4px solid ${colors.accent}`,
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: colors.label }}>{cl.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>Owner: {cl.owner} · {cl.items.length} items</div>
              </div>
              <span style={{ color: 'var(--text3)', fontSize: 18, fontWeight: 300 }}>{isOpen ? '−' : '+'}</span>
            </div>
            {isOpen && (
              <div style={{
                background: 'var(--bg2)', border: `1px solid ${colors.accent}44`,
                borderTop: 'none', borderRadius: '0 0 12px 12px', padding: '0 16px',
              }}>
                {cl.items.map((item, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    padding: '10px 0',
                    borderBottom: i < cl.items.length - 1 ? '1px solid var(--border)' : 'none',
                  }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: 4,
                      border: `1.5px solid ${colors.accent}66`,
                      flexShrink: 0, marginTop: 1,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 10, color: colors.label, fontFamily: 'var(--mono)', fontWeight: 500,
                    }}>{i + 1}</div>
                    <span style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.5 }}>{item}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
