/**
 * Knoball visual system.
 * Daily Quiz = field-green / navy energy.
 * Duel Mode = ember / crimson competition framing.
 * Shared neutrals keep Q&A UI consistent across modes.
 */

export const colors = {
  // Brand / Daily Quiz
  field: '#0B3D2E',
  fieldMid: '#145C43',
  turf: '#1FA971',
  turfBright: '#2EE09A',
  navy: '#0A1628',
  navyDeep: '#06101C',
  skyline: '#1B2B44',

  // Duel Mode
  ember: '#C43C1A',
  emberDeep: '#8B250F',
  blaze: '#FF6B35',
  duelNight: '#1A0E0C',

  // Shared
  cream: '#F7F3EB',
  chalk: '#FFFDF8',
  ink: '#0E1520',
  mute: '#6B7280',
  line: 'rgba(255,255,255,0.12)',
  lineDark: 'rgba(14,21,32,0.08)',
  correct: '#1FA971',
  incorrect: '#E23B3B',
  gold: '#F5B942',
  white: '#FFFFFF',
  black: '#000000',
  danger: '#E23B3B',
  warning: '#F5B942',
} as const;

export type ModeAccent = 'daily' | 'duel';

export function modeColors(mode: ModeAccent) {
  if (mode === 'duel') {
    return {
      bg: colors.duelNight,
      bgMid: colors.emberDeep,
      accent: colors.blaze,
      accentSoft: colors.ember,
      text: colors.chalk,
    };
  }
  return {
    bg: colors.navyDeep,
    bgMid: colors.field,
    accent: colors.turfBright,
    accentSoft: colors.turf,
    text: colors.chalk,
  };
}
