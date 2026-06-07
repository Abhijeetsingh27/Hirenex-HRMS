import { colors, fonts } from '../theme/colors';

/** Form controls on white dashboard surfaces */
export const input = {
  width: '100%',
  background: colors.white,
  border: `1px solid rgba(27,38,59,0.2)`,
  borderRadius: 10,
  padding: '10px 14px',
  color: colors.text,
  fontSize: '.9rem',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: fonts.body,
};

export const select = { ...input, cursor: 'pointer' };

export const label = {
  display: 'block',
  fontSize: '.75rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '.05em',
  color: colors.text,
  marginBottom: 6,
  fontFamily: fonts.body,
};

export const btnPrimary = {
  background: colors.navy,
  border: `1px solid ${colors.navy}`,
  borderRadius: 10,
  padding: '10px 20px',
  color: colors.white,
  fontWeight: 600,
  cursor: 'pointer',
  fontSize: '.9rem',
  fontFamily: fonts.body,
};

export const btnSuccess = {
  background: colors.success,
  border: `1px solid ${colors.success}`,
  borderRadius: 10,
  padding: '10px 20px',
  color: colors.white,
  fontWeight: 600,
  cursor: 'pointer',
  fontSize: '.9rem',
  fontFamily: fonts.body,
};

export const btnGhost = {
  background: colors.white,
  border: `1px solid rgba(27,38,59,0.2)`,
  borderRadius: 10,
  padding: '10px 20px',
  color: colors.text,
  fontWeight: 600,
  cursor: 'pointer',
  fontSize: '.9rem',
  fontFamily: fonts.body,
};

export const btnDanger = {
  background: 'rgba(155,34,38,0.08)',
  border: '1px solid rgba(155,34,38,0.35)',
  borderRadius: 8,
  padding: '6px 14px',
  color: colors.danger,
  fontSize: '.8rem',
  cursor: 'pointer',
  fontWeight: 600,
  fontFamily: fonts.body,
};

export const btnSm = {
  background: colors.navy,
  border: `1px solid ${colors.navy}`,
  color: colors.white,
  borderRadius: 8,
  padding: '6px 14px',
  fontSize: '.8rem',
  cursor: 'pointer',
  fontWeight: 600,
  fontFamily: fonts.body,
};

/** Card on white dashboard background */
export const card = {
  background: colors.white,
  border: `1px solid rgba(27,38,59,0.12)`,
  borderRadius: 16,
  boxShadow: '0 2px 12px rgba(27,38,59,0.06)',
};

export const cardMuted = {
  background: '#F4F5F7',
  border: `1px solid rgba(27,38,59,0.08)`,
  borderRadius: 16,
};
