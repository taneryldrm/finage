import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/theme';
import { iconData, type IconName } from './icon-data';

type Props = { name: IconName; size?: number; color?: string };

/** Figma `icon/*` components. Default color = text/secondary, as in Figma. */
export function Icon({ name, size = 20, color }: Props) {
  const { colors } = useTheme();
  const icon = iconData[name];
  return (
    <Svg width={size} height={size} viewBox={icon.viewBox}>
      {icon.paths.map((p, i) => (
        <Path
          key={i}
          d={p.d}
          fill={color ?? colors.textSecondary}
          fillRule={'fillRule' in p ? (p.fillRule as 'evenodd' | 'nonzero') : undefined}
        />
      ))}
    </Svg>
  );
}

export type { IconName };
