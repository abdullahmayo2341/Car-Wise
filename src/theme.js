// CarWise design tokens - same values as the "Design System" page in Figma.
// All text colours below pass WCAG 2.2 AA (4.5:1) on the backgrounds they are used on.
export const colors = {
  primary: '#0f766e', // main buttons, links, selected chips (white text on it = 5.5:1)
  primaryDark: '#115e59', // pressed state
  primarySoft: '#f0fdfa', // pressed / selected card background
  text: '#000000', // headings and body text
  muted: '#64748b', // captions and hints (4.8:1 on white)
  slate: '#475569', // disabled text (6.1:1 on #e2e8f0)
  success: '#166534', // match badges, "good value" (6.5:1 on successBg)
  successBg: '#dcfce7',
  warn: '#92400e',
  warnBg: '#fef3c7',
  danger: '#b91c1c', // errors, delete, log out (white text on it = 6.5:1)
  dangerBg: '#fee2e2',
  bgSoft: '#f1f5f9',
  panel: '#f8fafc', // card / panel background
  border: '#e2e8f0',
  border2: '#cbd5e1',
  fieldBorder: '#64748b', // input border (3:1 non-text contrast)
  disabled: '#e2e8f0',
  white: '#ffffff',
  toast: '#1e293b',
  toastAction: '#5eead4',
};

export const radius = { card: 12, big: 16, pill: 999 };

export const font = { regular: 'Inter_400Regular', semi: 'Inter_600SemiBold', bold: 'Inter_700Bold' };

// Type scale (Design System 2.2). Body text is never smaller than 16 px.
export const type = {
  h1: { fontFamily: font.bold, fontSize: 24, color: colors.text },
  h2: { fontFamily: font.semi, fontSize: 18, color: colors.text },
  body: { fontFamily: font.regular, fontSize: 16, color: colors.text },
  bodySemi: { fontFamily: font.semi, fontSize: 16, color: colors.text },
  caption: { fontFamily: font.regular, fontSize: 16, color: colors.muted },
  button: { fontFamily: font.bold, fontSize: 18, color: colors.white },
  price: { fontFamily: font.bold, fontSize: 20, color: colors.primary },
};

// Spacing: multiples of 4 (mostly 8, 16, 32). Touch targets are at least 48 px.
export const space = { xs: 4, s: 8, m: 16, l: 24, xl: 32 };
export const TOUCH = 48;
