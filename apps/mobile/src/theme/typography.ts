import type { TextStyle } from 'react-native';

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  logo: 'Poppins_600SemiBold',
} as const;

// Mirrors the Figma text styles. Line height is left to the font ("auto" in Figma).
export const type = {
  heroAmount: { fontFamily: fonts.semibold, fontSize: 34, letterSpacing: -0.68 },
  heroCents: { fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2 },
  heroSub: { fontFamily: fonts.regular, fontSize: 13 },
  rowTitle: { fontFamily: fonts.regular, fontSize: 14 },
  rowAmount: { fontFamily: fonts.semibold, fontSize: 14 },
  rowCents: { fontFamily: fonts.medium, fontSize: 12, letterSpacing: 0.12 },
  meta: { fontFamily: fonts.medium, fontSize: 11, letterSpacing: 0.22 },
  group: { fontFamily: fonts.medium, fontSize: 11, letterSpacing: 0.55 },
  note: { fontFamily: fonts.medium, fontSize: 12, letterSpacing: 0.12 },
  action: { fontFamily: fonts.semibold, fontSize: 13 },
  screenTitle: { fontFamily: fonts.semibold, fontSize: 17, letterSpacing: -0.2 },
} satisfies Record<string, TextStyle>;
