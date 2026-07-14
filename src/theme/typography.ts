import { TextStyle } from 'react-native';

export const fonts = {
  display: 'BebasNeue_400Regular',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
} as const;

export const type = {
  hero: {
    fontFamily: fonts.display,
    fontSize: 56,
    letterSpacing: 1.5,
    lineHeight: 58,
  } as TextStyle,
  title: {
    fontFamily: fonts.display,
    fontSize: 36,
    letterSpacing: 1,
    lineHeight: 40,
  } as TextStyle,
  section: {
    fontFamily: fonts.display,
    fontSize: 28,
    letterSpacing: 0.8,
    lineHeight: 32,
  } as TextStyle,
  body: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
  } as TextStyle,
  bodyMedium: {
    fontFamily: fonts.bodyMedium,
    fontSize: 16,
    lineHeight: 24,
  } as TextStyle,
  bodyBold: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    lineHeight: 24,
  } as TextStyle,
  caption: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
  } as TextStyle,
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  } as TextStyle,
  button: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    letterSpacing: 0.4,
  } as TextStyle,
} as const;
