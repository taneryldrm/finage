import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { fonts, useTheme } from '@/theme';

const BRAND = '#EF233C';
const MARK_W = 433;
const MARK_H = 490;

/** The F mark (Figma: Logo / İşaret). */
export function FMark({ height, color = BRAND }: { height: number; color?: string }) {
  return (
    <Svg width={(height * MARK_W) / MARK_H} height={height} viewBox={`25 30 ${MARK_W} ${MARK_H}`}>
      <Path
        fill={color}
        d="M25 330 C55 300 82 285 82 255 V118 C82 65 115 30 168 30 H458 C430 75 410 118 372 122 H200 V170 Z"
      />
      <Path fill={color} d="M82 302 L187 212 L276 290 L455 118 L450 178 L276 352 L187 272 L82 385 Z" />
      <Path fill={color} d="M82 437 L190 333 V455 C190 495 150 515 82 520 Z" />
    </Svg>
  );
}

/**
 * Horizontal logo (Figma: Logo / Açık · Logo / Koyu).
 * `size` = font size of "inage". Geometry follows the Figma lockup:
 * mark height 1.12·size, mark top 0.15·size, text starts at mark width + 0.09·size.
 */
export function Logo({ size }: { size: number }) {
  const { scheme } = useTheme();
  const markH = 1.12 * size;
  const markW = (markH * MARK_W) / MARK_H;
  return (
    // One accessible element named "Finage" (the F is a drawing, so the text alone would read "inage").
    <View accessible accessibilityRole="image" accessibilityLabel="Finage" style={{ height: 1.5 * size, width: markW + 0.09 * size + 2.88 * size }}>
      <View style={[StyleSheet.absoluteFill, { top: 0.15 * size, left: 0 }]}>
        <FMark height={markH} />
      </View>
      <Text
        allowFontScaling={false}
        style={{
          position: 'absolute',
          left: markW + 0.09 * size,
          top: 0,
          fontFamily: fonts.logo,
          fontSize: size,
          lineHeight: 1.5 * size,
          letterSpacing: -0.01 * size,
          color: scheme === 'dark' ? '#FFFFFF' : '#111217',
        }}>
        inage
      </Text>
    </View>
  );
}
