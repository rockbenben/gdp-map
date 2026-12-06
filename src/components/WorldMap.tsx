import { useMemo } from 'react';
import { createWorldPath, featureArea, getMapPalette, mixColor } from '../lib/geo';
import type { Theme } from '../lib/theme';
import type { FeatureCollection, GeoFeature } from '../lib/types';

interface Highlight {
  /** 几何 id（世界地图用 ISO3） */
  id: string;
  /** 累加顺序，0 为最小 */
  rank: number;
  label: string;
  value?: number;
  /** 指定颜色（不给就按名次取渐变） */
  color?: string;
}

interface Props {
  geo: FeatureCollection;
  highlights: Highlight[];
  /** 参照对象（如被选中的国家），用另一种颜色 */
  sources?: Highlight[];
  totalRanks: number;
  onSelect?: (id: string) => void;
  /** 当前选中的 id，描边加粗 */
  selectedIds?: string[];
  /** 悬停高亮 id（来自地图或右侧列表双向联动） */
  hoveredId?: string | null;
  /** 鼠标移动/移出时上报给 MapTooltip */
  onHover?: (id: string | null, clientX?: number, clientY?: number) => void;
  /** 当前主题 */
  theme?: Theme;
  /** 悬停提示里的名字（中文）；不给就用 geo 里的英文名 */
  labelFor?: (id: string) => string;
  /** 世界地图左下角的中国小图 */
  chinaInset?: React.ReactNode;
  /** 省/州细分层（画在国家之上） */
  subdivisions?: FeatureCollection;
  /** 被高亮的省/州 */
  subHighlights?: Highlight[];
  /** 右下角的小图（如南海诸岛） */
  southSea?: React.ReactNode;
  width?: number;
  height?: number;
}

export function WorldMap({
  geo,
  highlights,
  sources = [],
  totalRanks,
  onSelect,
  selectedIds = [],
  hoveredId = null,
  onHover,
  theme = 'light',
  labelFor,
  chinaInset,
  subdivisions,
  subHighlights = [],
  southSea,
  width = 1000,
  height = 520
}: Props) {
  const { path, graticule } = useMemo(() => createWorldPath(width, height), [width, height]);
  const palette = getMapPalette(theme);
  const countryPaths = useMemo(
    () => geo.features.map((feature) => ({ feature, d: path(feature as never) ?? '' })),
    [geo.features, path]
  );

  const highlightMap = useMemo(() => new Map(highlights.map((h) => [h.id, h])), [highlights]);
  const subMap = useMemo(() => new Map(subHighlights.map((h) => [h.id, h])), [subHighlights]);
  const subdivisionPaths = useMemo(
    () => (subdivisions?.features ?? [])
      // 南海诸岛走小图；欧洲 NUTS-1 和日本都道府县只在高亮时画。
      .filter((f) => !f.properties.isSouthSea && (!f.properties.drawOnlyWhenHighlighted || subMap.has(String(f.id))))
      .map((feature) => ({ feature, d: path(feature as never) ?? '' })),
    [subdivisions, subMap, path]
  );
  const sourceMap = useMemo(() => new Map(sources.map((h) => [h.id, h])), [sources]);
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const colorFor = (h: Highlight) => {
    const t = totalRanks <= 1 ? 0 : h.rank / (totalRanks - 1);
    return mixColor(palette.matchedLow, palette.matchedHigh, t);
  };

  const labels = useMemo(() => {
    const out: Array<{ id: string; x: number; y: number; text: string; color: string }> = [];
    // 避让要算上标签的**宽度**：光比中心点距离，
    // 「马里 / 尼日尔 / 乍得 / 苏丹」这种挤在西非的一堆还是会叠在一起。
    const placed: Array<{ x: number; y: number; halfWidth: number }> = [];
    const candidates = geo.features
      .map((f) => ({ f, h: highlightMap.get(String(f.id)) }))
      .filter((c): c is { f: GeoFeature; h: Highlight } => Boolean(c.h))
      .sort((a, b) => featureArea(b.f) - featureArea(a.f));

    for (const { f, h } of candidates) {
      if (out.length >= 16) break;
      if (featureArea(f) < 0.0009) continue; // 太小的不标注
      const centroid = path.centroid(f as never);
      if (!Number.isFinite(centroid[0])) continue;
      // 13px 字号下一个汉字大约 13 个用户单位宽
      const halfWidth = (h.label.length * 13) / 2;
      const tooClose = placed.some(
        (p) => Math.hypot(p.x - centroid[0], p.y - centroid[1]) < p.halfWidth + halfWidth + 10
      );
      if (tooClose) continue;
      placed.push({ x: centroid[0], y: centroid[1], halfWidth });
      out.push({
        id: String(f.id),
        x: centroid[0],
        y: centroid[1],
        text: h.label,
        // 昼间用高对比深海墨字 + 白描边，暗夜用浅白字 + 深描边，彻底告别红底红字
        color: palette.text
      });
    }
    return out;
  }, [geo.features, highlightMap, path, palette.text]);

  return (
    <svg
      className="map-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="世界 GDP 等价地图"
      preserveAspectRatio="xMidYMid meet"
      onPointerLeave={() => onHover?.(null)}
    >
      <defs>
        <radialGradient id="ocean-grad" cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor={palette.oceanStart} />
          <stop offset="100%" stopColor={palette.oceanEnd} />
        </radialGradient>
      </defs>

      <path
        d={path({ type: 'Sphere' } as never) ?? ''}
        fill="url(#ocean-grad)"
        stroke={palette.sphereStroke}
        strokeWidth={1}
      />

      <g className="graticule" fill="none" stroke={palette.graticule} strokeWidth={0.55}>
        <path d={graticule ?? ''} />
      </g>

      <g className="countries">
        {countryPaths.map(({ feature: f, d }) => {
          const id = String(f.id);
          const h = highlightMap.get(id);
          const s = sourceMap.get(id);
          // 参照物可以有两个（两个地方对比），颜色由上层给，不能写死一种
          const fill = h ? colorFor(h) : s ? (s.color ?? palette.source) : palette.land;
          const isDim = (highlights.length > 0 || sources.length > 0) && !h && !s;
          const isSelected = selectedSet.has(id);
          const isHovered = hoveredId === id;
          const clickable = Boolean(onSelect);
          const ariaName = h?.label ?? s?.label ?? (labelFor ? labelFor(id) : undefined) ?? f.properties.name ?? id;
          return (
            <path
              key={id}
              d={d}
              fill={fill}
              fillOpacity={isHovered ? 1 : isDim ? (theme === 'light' ? 0.78 : 0.52) : 1}
              stroke={
                isHovered
                  ? palette.text
                  : h || s
                    ? 'rgba(255,255,255,0.72)'
                    : palette.landStroke
              }
              strokeWidth={isHovered ? 1.8 : h || s ? 0.95 : isSelected ? 1.4 : 0.45}
              className={`${clickable ? 'country hit' : 'country'}${isHovered ? ' is-hovered' : ''}`}
              data-id={id}
              aria-label={ariaName}
              onClick={clickable ? () => onSelect?.(id) : undefined}
              onPointerMove={
                onHover ? (e) => onHover(id, e.clientX, e.clientY) : undefined
              }
              onPointerLeave={onHover ? () => onHover(null) : undefined}
              style={{ cursor: clickable ? 'pointer' : 'default' }}
            />
          );
        })}
      </g>

      {subdivisions ? (
        <g className="subdivisions">
          {subdivisionPaths.map(({ feature: f, d }) => {
            const fid = String(f.id);
            const h = subMap.get(fid);
            const isHovered = hoveredId === fid || (h?.id != null && hoveredId === h.id);
            return (
              <path
                key={fid}
                d={d}
                fill={h ? (h.color ?? colorFor(h)) : 'none'}
                fillOpacity={h ? 0.95 : 0}
                stroke={isHovered ? palette.text : h ? 'rgba(255,255,255,0.75)' : palette.subdivisionStroke}
                strokeWidth={isHovered ? 1.5 : h ? 0.75 : 0.35}
                onPointerMove={
                  onHover && h ? (e) => onHover(fid, e.clientX, e.clientY) : undefined
                }
                onPointerLeave={onHover && h ? () => onHover(null) : undefined}
              />
            );
          })}
        </g>
      ) : null}

      <g className="map-labels">
        {labels.map((l) => (
          <text
            key={l.id}
            x={l.x}
            y={l.y}
            className="map-label"
            fill={l.color}
            style={{ stroke: palette.mapLabelStroke }}
          >
            {l.text}
          </text>
        ))}
      </g>

      {southSea ? <g className="south-sea">{southSea}</g> : null}
      {chinaInset ? <g className="china-inset">{chinaInset}</g> : null}
    </svg>
  );
}
