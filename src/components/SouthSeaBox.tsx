import { useMemo } from 'react';
import { geoPath } from 'd3-geo';
import { chinaSouthSeaFeature, createSouthSeaProjection, getMapPalette } from '../lib/geo';
import type { Theme } from '../lib/theme';
import type { FeatureCollection } from '../lib/types';

interface Props {
  /** 包含南海诸岛要素的边界数据 */
  geo: FeatureCollection;
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  theme?: Theme;
}

/** 南海诸岛小图（合规要求：竖版地图需附南海诸岛） */
export function SouthSeaBox({ geo, width = 108, height = 128, x = 0, y = 0, theme = 'light' }: Props) {
  const palette = getMapPalette(theme);
  const sea = useMemo(() => {
    const feature = chinaSouthSeaFeature(geo);
    if (!feature) return null;
    const proj = createSouthSeaProjection(width - 16, height - 26, feature);
    return { path: geoPath(proj), feature };
  }, [geo, width, height]);

  if (!sea) return null;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={0} y={0} width={width} height={height} fill={palette.insetBg} stroke={palette.insetBorder} strokeWidth={0.8} rx={4} />
      <text x={width / 2} y={height - 8} className="sea-label" textAnchor="middle" fill={palette.textMute}>
        南海诸岛
      </text>
      <g transform={`translate(8, 6)`}>
        <path
          d={sea.path(sea.feature as never) ?? ''}
          /* ⚠️ 岛礁用**中性色**，不用参照物色（青）：
             图例里青色 = 「你选的那个地方」，这里也用青，
             读者会以为岛礁是选中的参照物。 */
          fill={palette.seaLand}
          stroke={palette.seaStroke}
          strokeWidth={0.6}
        />
      </g>
    </g>
  );
}
