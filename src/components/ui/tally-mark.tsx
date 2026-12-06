import Svg, { Line, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';

/** Bars and strike on the 1024-unit grid of the app icon (`LOGO/tally-app-icon.svg`). */
const BAR_X = [272, 404, 536, 668] as const;
const STRIKE = { x1: 236, y1: 652, x2: 788, y2: 372 } as const;

/**
 * Tally's logo: four strokes and a strike on an ink tile, as on the app icon.
 * Decorative, because every screen that shows it also shows the name next to it. The wide ink line
 * under the strike is the gap that sets it apart from the bars; the icon files cut that gap out
 * instead, so they work on any background.
 */
export function TallyMark({ size = 44 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024" accessibilityElementsHidden>
      <Rect width={1024} height={1024} rx={228} fill={colors.ink} />
      {BAR_X.map((x) => (
        <Rect key={x} x={x} y={302} width={84} height={420} rx={42} fill={colors.onInk} />
      ))}
      <Line {...STRIKE} stroke={colors.ink} strokeWidth={132} strokeLinecap="round" />
      <Line {...STRIKE} stroke={colors.onInk} strokeWidth={84} strokeLinecap="round" />
    </Svg>
  );
}
