export default function AlertBanner({ message, type = 'success', onClose }) {
  if (!message) return null;
  const colors = {
    success: { bg: '#ECFDF5', border: '#A7F3D0', color: '#065F46' },
    error:   { bg: '#FEF2F2', border: '#FECACA', color: '#991B1B' },
    info:    { bg: '#EFF6FF', border: '#BFDBFE', color: '#1E40AF' },
  };
  const c = colors[type] || colors.info;
  return (
    <div style={{
      background: c.bg, border: `1px solid ${c.border}`, borderRadius: 10,
      padding: '12px 16px', marginBottom: 16, color: c.color,
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '.9rem',
    }}>
      <span>{message}</span>
      {onClose && <button onClick={onClose} style={{ background: 'none', border: 'none', color: c.color, cursor: 'pointer', fontSize: '1.1rem' }}>×</button>}
    </div>
  );
}
