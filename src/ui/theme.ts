// Colours from the reference screenshots (docs/structure.md §7), plus a dark palette with the same keys.
export const lightColors = {
  text: '#1f2937',
  secondary: '#4b5563',
  muted: '#6b7280',
  faint: '#9ca3af',
  border: '#e5e7eb',
  inputBorder: '#d1d5db',
  bg: '#ffffff',
  /** Cards, inputs, nav bars, dialogs. */
  surface: '#ffffff',
  /** Closed days, inline forms, grey panels. */
  surfaceAlt: '#f9fafb',
  subtle: '#f3f4f6',
  /** Text and icons on blue/green/red fills. */
  onAccent: '#ffffff',
  backdrop: 'rgba(0,0,0,0.35)',

  blue: '#1d5cff',
  green: '#16a34a',
  red: '#ef4444',
  purple: '#9333ea',
  orange: '#f97316',

  morningBg: '#eaf2ff',
  morningText: '#1d4ed8',
  morningSub: '#3b82f6',
  nightBg: '#f8f0ff',
  nightText: '#7e22ce',
  nightSub: '#a855f7',
  unavailableBg: '#fef2f2',
  unavailableText: '#dc2626',
  avatarBg: '#dbeafe',
};

export type Colors = typeof lightColors;

export const darkColors: Colors = {
  text: '#f3f4f6',
  secondary: '#d1d5db',
  muted: '#9ca3af',
  faint: '#6b7280',
  border: '#374151',
  inputBorder: '#4b5563',
  bg: '#111827',
  surface: '#1f2937',
  surfaceAlt: '#18212f',
  subtle: '#374151',
  onAccent: '#ffffff',
  backdrop: 'rgba(0,0,0,0.6)',

  blue: '#4f7dff',
  green: '#22c55e',
  red: '#f87171',
  purple: '#a855f7',
  orange: '#fb923c',

  morningBg: '#172554',
  morningText: '#93c5fd',
  morningSub: '#60a5fa',
  nightBg: '#3b0764',
  nightText: '#d8b4fe',
  nightSub: '#c084fc',
  unavailableBg: '#450a0a',
  unavailableText: '#fca5a5',
  avatarBg: '#1e3a8a',
};

/** Afternoon shifts and Night-only starters swap their period's light and dark colours. */
export const tonesFor = (c: Colors) => ({
  morning: { bg: c.morningBg, text: c.morningText, sub: c.morningSub },
  afternoon: { bg: c.morningText, text: c.morningBg, sub: c.morningBg },
  night: { bg: c.nightBg, text: c.nightText, sub: c.nightSub },
  nightStart: { bg: c.nightText, text: c.nightBg, sub: c.nightBg },
});

export type Tones = ReturnType<typeof tonesFor>;

export const MAX_WIDTH = 960;
/** Below this width the app uses the phone layout (bottom tabs, stacked forms). */
export const PHONE_WIDTH = 700;
