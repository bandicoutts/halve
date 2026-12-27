/**
 * Halve design tokens — Soft toy direction (TS mirror of styles/tokens.css
 * and tokens.json). The puzzle as a physical tabletop object: paper ground,
 * molded tray, matte clay and sage pieces.
 */

export const color = {
  paper: '#ECEDE6',
  card: '#F7F6EF',
  surface: '#FAF8F1',
  ink: '#1B1A17',
  inkSoft: '#3B322C',
  ink2: '#5B584E',
  ink3: '#8A8578',
  clay: '#C96F4A',
  clayDark: '#A85A38',
  clayLight: '#E49B77',
  sage: '#7D9B76',
  sageDark: '#5F7D59',
  sageLight: '#A3BC9A',
  butter: '#F0D48A',
  butterDark: '#D9B96A',
  butterGiven: '#F4E6BC',
  error: '#B3402E',
  focus: '#1B1A17',
  onClay: '#FFF6EC',
  onSage: '#FBFDF9',
  btnBase: '#DCD5C6',
  clayBase: '#8A4527',
  sageBase: '#4C6647',
} as const;

export const font = {
  display: "'Fraunces', serif",
  body: "'Karla', sans-serif",
  mono: "'Space Mono', monospace",
} as const;

export const fontDisplayAxes = { SOFT: 100, WONK: 1 } as const;

export const fontSize = {
  xs: '11px',
  sm: '12.5px',
  base: '16px',
  lg: '17px',
  xl: '22px',
  '2xl': '32px',
  '3xl': 'clamp(38px, 6vw, 56px)',
  jumbo: 'clamp(64px, 12vw, 120px)',
} as const;

export const radius = {
  sm: '12px',
  md: '16px',
  lg: '22px',
  xl: '28px',
  pill: '999px',
} as const;

export const space = {
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
} as const;

export const shadow = {
  raise: '0 14px 30px rgba(59,50,44,.14), 0 3px 8px rgba(59,50,44,.08)',
  card: '0 8px 20px rgba(59,50,44,.10), 0 2px 6px rgba(59,50,44,.06)',
  chip: '0 2px 6px rgba(59,50,44,.10)',
  btn: '0 4px 0 #DCD5C6, 0 7px 14px rgba(59,50,44,.12)',
  btnHover: '0 5px 0 #DCD5C6, 0 9px 18px rgba(59,50,44,.14)',
  btnPress: '0 1px 0 #DCD5C6, 0 3px 7px rgba(59,50,44,.10)',
  well: 'inset 2px 3px 7px rgba(59,50,44,.12), inset -2px -2px 5px rgba(255,255,255,.85)',
  wellGiven: 'inset 2px 3px 7px rgba(59,50,44,.12), inset -1px -1px 4px rgba(255,255,255,.55)',
  /** LOCKED: tight contact shadow — pieces rest IN their wells, not floating. */
  token: 'drop-shadow(0 2px 1px rgba(59,50,44,.30))',
} as const;

export const motion = {
  durFast: '100ms',
  durMed: '150ms',
  durSlow: '300ms',
  stagger: '30ms',
  easeOut: 'cubic-bezier(.2,.8,.2,1)',
} as const;

export const board = {
  size: 6,
  gap: '9px',
  trayPadding: '16px',
  trayPaddingMobile: '12px',
  wellRadius: '16px',
  wellRadiusMobile: '12px',
  edgeBumpSize: '22px',
} as const;

/** The two playable symbols, encoded as the engine encodes them (0 = X/cross, 1 = O/ring). */
export const SYMBOL = { a: 0, b: 1 } as const;

export const symbols = {
  pair: 'X/O',
  a: { name: 'cross', color: color.clay, render: 'flat matte' },
  b: { name: 'ring', color: color.sage, render: 'flat matte' },
  viewBox: '0 0 100 100',
} as const;

export const logo = {
  description:
    'LOCKED: split square — the board itself, halved. Left clay tile with cream cross, right sage tile with cream ring, 8-unit cut between them. Favicon/16–24px: the two solid tile halves only.',
  viewBox: '0 0 100 100',
  leftPath: 'M20 8 H46 V92 H20 Q8 92 8 80 V20 Q8 8 20 8 Z',
  rightPath: 'M54 8 H80 Q92 8 92 20 V80 Q92 92 80 92 H54 Z',
  glyph: '#FAF8F1',
} as const;
