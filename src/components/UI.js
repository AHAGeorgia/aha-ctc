import React from 'react';

export function Badge({ children, variant = 'default' }) {
  const styles = {
    default: { background: 'var(--bg4)', color: 'var(--text2)' },
    urgent: { background: 'var(--red-dim)', color: 'var(--red)', border: '1px solid var(--red-border)' },
    warn: { background: 'var(--amber-dim)', color: 'var(--amber)', border: '1px solid var(--amber-border)' },
    ok: { background: 'var(--teal-dim)', color: 'var(--teal)' },
    blue: { background: 'var(--blue-dim)', color: 'var(--blue)' },
  };
  return (
    <span style={{
      ...styles[variant],
      fontSize: 11,
      fontWeight: 500,
      padding: '3px 8px',
      borderRadius: 4,
      display: 'inline-block',
      lineHeight: 1.4,
    }}>{children}</span>
  );
}

export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: 'var(--bg2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '1.25rem',
      ...style,
    }}>{children}</div>
  );
}

export function Button({ children, onClick, variant = 'default', size = 'md', style = {}, disabled = false }) {
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    border: 'none',
    borderRadius: 'var(--radius)',
    fontWeight: 500,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'opacity 0.15s, background 0.15s',
    whiteSpace: 'nowrap',
  };
  const sizes = {
    sm: { padding: '5px 10px', fontSize: 12 },
    md: { padding: '8px 14px', fontSize: 13 },
    lg: { padding: '10px 20px', fontSize: 14 },
  };
  const variants = {
    default: { background: 'var(--bg4)', color: 'var(--text)' },
    primary: { background: 'var(--amber)', color: '#0f0f0f' },
    danger: { background: 'var(--red-dim)', color: 'var(--red)', border: '1px solid var(--red-border)' },
    ghost: { background: 'transparent', color: 'var(--text2)', border: '1px solid var(--border)' },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...sizes[size], ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

export function Input({ value, onChange, placeholder, type = 'text', style = {} }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: '100%',
        background: 'var(--bg3)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '8px 12px',
        color: 'var(--text)',
        outline: 'none',
        transition: 'border-color 0.15s',
        ...style,
      }}
      onFocus={e => e.target.style.borderColor = 'var(--border2)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
    />
  );
}

export function Select({ value, onChange, children, style = {} }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width: '100%',
        background: 'var(--bg3)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '8px 12px',
        color: 'var(--text)',
        outline: 'none',
        ...style,
      }}
    >{children}</select>
  );
}

export function Textarea({ value, onChange, placeholder, rows = 3, style = {} }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      style={{
        width: '100%',
        background: 'var(--bg3)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '8px 12px',
        color: 'var(--text)',
        outline: 'none',
        resize: 'vertical',
        lineHeight: 1.6,
        ...style,
      }}
      onFocus={e => e.target.style.borderColor = 'var(--border2)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
    />
  );
}

export function Label({ children, style = {} }) {
  return (
    <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 500, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em', ...style }}>
      {children}
    </div>
  );
}

export function MetricCard({ label, value, sub }) {
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1rem 1.25rem' }}>
      <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 600, color: 'var(--text)', lineHeight: 1.2 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

export function SectionTitle({ children }) {
  return <h2 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>{children}</h2>;
}

export function Divider() {
  return <div style={{ height: 1, background: 'var(--border)', margin: '1.25rem 0' }} />;
}

export function EmptyState({ icon, title, sub }) {
  return (
    <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text3)' }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text2)', marginBottom: 4 }}>{title}</div>
      {sub && <div style={{ fontSize: 12 }}>{sub}</div>}
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '3rem' }}>
      <div style={{
        width: 24, height: 24,
        border: '2px solid var(--border)',
        borderTopColor: 'var(--amber)',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
