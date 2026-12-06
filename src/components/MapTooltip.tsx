import type { Ref } from 'react';

export interface TooltipData {
  name: string;
  valueText?: string;
  roleLabel?: string;
  shareText?: string;
  hintText?: string;
}

/**
 * 地图跟手 Tooltip：
 * 替代延迟 1 秒的浏览器原生 <title>，实时显示名字、数值、占比与交互提示，
 * 并自动避开画布右缘和下缘，绝不裁切。
 */
export function MapTooltip({ data, ref, chartShareText }: {
  data: TooltipData | null;
  ref: Ref<HTMLDivElement>;
  chartShareText?: string;
}) {
  return (
    <div ref={ref} className="map-tooltip" hidden={!data} role="status" aria-live="polite">
      {data ? (
        <>
          <div className="map-tooltip-top">
            <strong className="map-tooltip-name">{data.name}</strong>
            {data.roleLabel ? <span className="map-tooltip-role">{data.roleLabel}</span> : null}
          </div>
          {data.valueText ? <div className="map-tooltip-val">{data.valueText}</div> : null}
          {chartShareText ? <div className="map-tooltip-share">{chartShareText}</div> : null}
          {data.shareText ? <div className="map-tooltip-share">{data.shareText}</div> : null}
          {data.hintText ? <div className="map-tooltip-hint">{data.hintText}</div> : null}
        </>
      ) : null}
    </div>
  );
}
