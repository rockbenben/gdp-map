import type { ReactNode } from 'react';
import { METRICS, METRIC_ORDER } from '../lib/metrics';
import type { MetricId } from '../lib/metrics';
import type { CompareMode, ViewMode } from '../lib/types';

export interface DiscoveryPreset {
  id: string;
  label: string;
  title: string;
  onClick: () => void;
  active?: boolean;
}

interface Props {
  view: ViewMode;
  mode: CompareMode;
  metric: MetricId;
  sourceLabel: string;
  selectedCount: number;
  sourceColor: string;
  pickerOpen: boolean;
  onTogglePicker: () => void;
  onSwitchMode: (next: CompareMode) => void;
  onSwitchMetric: (next: MetricId) => void;
  /** 拼图进行中锁定部分切换 */
  puzzleActive: boolean;
  /** 换熟脸（在可累加且有变体时前置显示） */
  variantInfo?: { label: string; isOriginal: boolean; onCycle: () => void } | null;
  /** 探索盲盒快捷按钮 */
  presets: DiscoveryPreset[];
  /** 地图/地球图注与移动端首屏结论字 */
  captionLead?: string | null;
  captionText?: string | null;
  showMapClickHint?: boolean;
  /** 浮层选择器内容（由上层渲染 RegionPicker） */
  pickerPopover?: ReactNode;
}

/**
 * 顶部一句话互动指挥条：
 * 第一行让用户 0 滚动直达「选地方 · 反转方向 · 切指标」；
 * 第二行把「换熟脸」和「冷知识盲盒 / 区域联手」直接摆到前台。
 */
export function CommandBar({
  view,
  mode,
  metric,
  sourceLabel,
  selectedCount,
  sourceColor,
  pickerOpen,
  onTogglePicker,
  onSwitchMode,
  onSwitchMetric,
  puzzleActive,
  variantInfo,
  presets,
  captionLead,
  captionText,
  showMapClickHint,
  pickerPopover
}: Props) {
  const isRegionMode = mode === 'region-to-world';

  if (view === 'play') {
    return null;
  }

  return (
    <div className="command-bar">
      <div className="command-row">
        <div className="picker-anchor">
          <button
            type="button"
            className={`picker-trigger${pickerOpen ? ' open' : ''}`}
            onClick={onTogglePicker}
            aria-expanded={pickerOpen}
            disabled={puzzleActive}
            title={puzzleActive ? '拼图进行中不可更换目标' : '点击搜索并选择省、州或国家'}
          >
            <i className="trigger-dot" style={{ background: sourceColor }} aria-hidden="true" />
            <span className="trigger-label">{selectedCount > 0 ? sourceLabel : '挑一个地方'}</span>
            {selectedCount > 1 ? <span className="trigger-badge">+{selectedCount}</span> : null}
            <span className="trigger-caret" aria-hidden="true">
              {pickerOpen ? '▴' : '▾'}
            </span>
          </button>
          {pickerPopover}
        </div>

        <button
          type="button"
          className="mode-swap-btn"
          onClick={() => onSwitchMode(isRegionMode ? 'world-to-region' : 'region-to-world')}
          disabled={puzzleActive}
          title={
            isRegionMode
              ? '当前：地方 → 世界（点击反转为 世界 → 地方）'
              : '当前：世界 → 地方（点击反转为 地方 → 世界）'
          }
        >
          <span>{isRegionMode ? '地方 → 世界' : '世界 → 地方'}</span>
          <span className="swap-icon" aria-hidden="true">
            ⇄
          </span>
        </button>

        <div className="metric-options" role="radiogroup" aria-label="对比指标">
          {METRIC_ORDER.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={metric === m}
              className={`metric-btn${metric === m ? ' active' : ''}`}
              onClick={() => onSwitchMetric(m)}
              disabled={puzzleActive}
            >
              {METRICS[m].label}
            </button>
          ))}
        </div>
      </div>

      {!puzzleActive ? (
        <div className="discovery-row">
          {variantInfo ? (
            <button
              type="button"
              className={`chip variant-cycle-btn${variantInfo.isOriginal ? '' : ' active'}`}
              onClick={variantInfo.onCycle}
              title="把陌生小国换成大家耳熟能详的常见国家组合"
            >
              <span aria-hidden="true">🎲</span>
              <span>{variantInfo.isOriginal ? '换一桌熟脸' : variantInfo.label}</span>
            </button>
          ) : null}
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`chip discovery-chip${p.active ? ' active' : ''}`}
              onClick={p.onClick}
              title={p.title}
            >
              {p.label}
            </button>
          ))}
        </div>
      ) : null}

      {(view === 'map' || view === 'globe') && (captionLead || captionText) ? (
        <div className="stage-caption">
          <p>
            {captionLead ? <strong className="caption-lead">{captionLead}</strong> : null}
            {captionText}
            {showMapClickHint ? (
              <span className="map-click-hint"> · 点地图上的国家可以反过来查它的省/州</span>
            ) : null}
          </p>
        </div>
      ) : null}
    </div>
  );
}
