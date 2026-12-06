export interface TooltipData {
  id: string;
  name: string;
  valueText?: string;
  roleLabel?: string;
  shareText?: string;
  hintText?: string;
  x: number;
  y: number;
  containerW: number;
  containerH: number;
}

/**
 * 地图跟手 Tooltip：
 * 替代延迟 1 秒的浏览器原生 <title>，实时显示名字、数值、占比与交互提示，
 * 并自动避开画布右缘和下缘，绝不裁切。
 */
export function MapTooltip({ data }: { data: TooltipData | null }) {
  if (!data) return null;

  const flipX = data.x > data.containerW * 0.68;
  const flipY = data.y > data.containerH * 0.72;

  return (
    <div
      className="map-tooltip"
      style={{
        left: `${data.x}px`,
        top: `${data.y}px`,
        transform: `translate(${flipX ? 'calc(-100% - 14px)' : '14px'}, ${flipY ? 'calc(-100% - 12px)' : '12px'})`
      }}
      role="status"
      aria-live="polite"
    >
      <div className="map-tooltip-top">
        <strong className="map-tooltip-name">{data.name}</strong>
        {data.roleLabel ? <span className="map-tooltip-role">{data.roleLabel}</span> : null}
      </div>
      {data.valueText ? <div className="map-tooltip-val">{data.valueText}</div> : null}
      {data.shareText ? <div className="map-tooltip-share">{data.shareText}</div> : null}
      {data.hintText ? <div className="map-tooltip-hint">{data.hintText}</div> : null}
    </div>
  );
}
