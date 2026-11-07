const MARK_W = 433;
const MARK_H = 490;

/** The F mark (Figma: Logo / İşaret). */
export function FMark({ height, color = '#EF233C' }: { height: number; color?: string }) {
  return (
    <svg width={(height * MARK_W) / MARK_H} height={height} viewBox={`25 30 ${MARK_W} ${MARK_H}`} aria-hidden>
      <path fill={color} d="M25 330 C55 300 82 285 82 255 V118 C82 65 115 30 168 30 H458 C430 75 410 118 372 122 H200 V170 Z" />
      <path fill={color} d="M82 302 L187 212 L276 290 L455 118 L450 178 L276 352 L187 272 L82 385 Z" />
      <path fill={color} d="M82 437 L190 333 V455 C190 495 150 515 82 520 Z" />
    </svg>
  );
}

/**
 * Horizontal logo (Figma: Logo / Açık · Logo / Koyu). `size` = font size of "inage".
 * Lockup: mark height 1.12·size, mark top 0.15·size, text at mark width + 0.09·size.
 */
export function Logo({ size = 22 }: { size?: number }) {
  const markH = 1.12 * size;
  const markW = (markH * MARK_W) / MARK_H;
  return (
    <span
      role="img"
      aria-label="Finage"
      style={{ position: 'relative', display: 'inline-block', height: 1.5 * size, width: markW + 0.09 * size + 2.88 * size }}>
      <span style={{ position: 'absolute', top: 0.15 * size, left: 0, lineHeight: 0 }}>
        <FMark height={markH} />
      </span>
      <span
        aria-hidden
        style={{
          position: 'absolute',
          left: markW + 0.09 * size,
          top: 0,
          fontFamily: 'var(--font-poppins)',
          fontWeight: 600,
          fontSize: size,
          lineHeight: `${1.5 * size}px`,
          letterSpacing: -0.01 * size,
          color: 'var(--logo-text)',
        }}>
        inage
      </span>
    </span>
  );
}
