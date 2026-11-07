// Mirrors the Figma "Finage" variable collection (modes: Açık / Koyu).
export const palette = {
  light: {
    canvas: '#F9F9FF',
    surface: '#FFFFFF',
    track: '#DFE5EB',
    borderSubtle: '#E2E8F8',
    textPrimary: '#111217',
    textSecondary: '#5E5E64',
    textInverse: '#FFFFFF',
    brand: '#EF233C',
    brandStrong: '#BB0026',
    income: '#059669',
    warning: '#D97706',
  },
  dark: {
    canvas: '#0E0F12',
    surface: '#18191E',
    track: '#2A2C33',
    borderSubtle: '#25272E',
    textPrimary: '#F2F3F5',
    textSecondary: '#9A9CA6',
    textInverse: '#111217',
    brand: '#EF233C',
    brandStrong: '#FF5A6E',
    income: '#34D399',
    warning: '#F5A524',
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type Colors = { [K in keyof (typeof palette)['light']]: string };
