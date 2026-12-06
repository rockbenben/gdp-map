import type { MouseEvent, ReactNode } from 'react';
import { formatPercent } from '../lib/format';
import { relativeError, STRATEGY_LABEL } from '../lib/match';
import type { MatchResult, MatchStrategy } from '../lib/match';
import { METRICS } from '../lib/metrics';
import type { Metric, MetricId, MetricTitle } from '../lib/metrics';
import type { Theme } from '../lib/theme';
import type { GeoFeature } from '../lib/types';
import { AreaSilhouette } from './AreaSilhouette';
import { CounterfactualCard } from './CounterfactualCard';
import type { RankRow } from './CounterfactualCard';
import { CountUp } from './CountUp';

export interface StrategyPreviewItem {
  id: MatchStrategy;
  label: string;
  hint: string;
  preview: string;
}

interface Props {
  sourceLabel: string;
  headline?: MetricTitle | null;
  target: number;
  targetText: string;
  result: MatchResult;
  unitName: string;
  metric: Metric;
  strategyLabel: string;
  strategy?: MatchStrategy;
  worldRank?: { rank: number; total: number; year?: string } | null;
  matchedPopulation?: number;
  closest?: { zh: string; value: number } | null;
  silhouette?: {
    source: GeoFeature;
    target: GeoFeature;
    sourceLabel: string;
    targetLabel: string;
    sourceArea: string;
    targetArea: string;
  } | null;
  comparison?: ReactNode;
  counterfactual?: { name: string; rows: RankRow[]; isCountry?: boolean } | null;
  fraction?: { value: number; of: string } | null;
  exhausted?: boolean;
  poolNote?: string | null;
  variant?: { label: string; canCycle: boolean; onCycle: () => void } | null;
  hideAnswer?: boolean;
  individualBars?: boolean;
  animate?: boolean;
  theme?: Theme;
  /** 2×2 名次卡点击切指标 */
  onSelectMetric?: (id: MetricId) => void;
  /** 结论卡内嵌对照口径切换器 */
  additive?: boolean;
  isRegionMode?: boolean;
  strategyPreviews?: StrategyPreviewItem[];
  onSelectStrategy?: (s: MatchStrategy) => void;
  ignoreMicro?: boolean;
  onToggleIgnoreMicro?: (next: boolean) => void;
  /** 列表与地图双向联动 */
  hoveredId?: string | null;
  onHoverItem?: (id: string | null) => void;
  /** 单个最接近处直接跳转擂台 PK */
  onQuickPkClosest?: () => void;
  /** 打开详细统计口径弹窗 */
  onOpenSources?: (event: MouseEvent<HTMLButtonElement>) => void;
}

export function ResultPanel({
  sourceLabel,
  headline,
  target,
  targetText,
  result,
  unitName,
  metric,
  strategyLabel,
  strategy,
  worldRank,
  matchedPopulation = 0,
  closest,
  silhouette,
  comparison,
  counterfactual,
  fraction = null,
  exhausted = false,
  poolNote = null,
  variant = null,
  individualBars = false,
  hideAnswer = false,
  animate = true,
  theme = 'light',
  onSelectMetric,
  additive = true,
  isRegionMode = true,
  strategyPreviews = [],
  onSelectStrategy,
  ignoreMicro = true,
  onToggleIgnoreMicro,
  hoveredId = null,
  onHoverItem,
  onQuickPkClosest,
  onOpenSources
}: Props) {
  const error = relativeError(result);
  const over = result.gap >= 0;
  const only = result.items[0];
  const title = headline ?? metric.title(sourceLabel, result.count, only?.zh ?? '', unitName);

  return (
    <section className="result">
      <div className="result-headline">
        {hideAnswer ? null : (
          <>
            <h1>
              {title.before}
              {title.eq ? <span className="eq">{title.eq}</span> : null}
              {title.value != null ? <CountUp value={title.value} format={title.format} animate={animate} /> : null}
              {title.suffix}
              {title.after}
            </h1>
            <p className="result-sub">
              {targetText} ·{' '}
              {result.count === 1 ? (
                <>
                  对照 <strong>{metric.format(result.sum)}</strong>
                </>
              ) : (
                <>
                  合计 <strong>{metric.format(result.sum)}</strong>
                </>
              )}
              {result.count > 0 ? (
                fraction != null ? (
                  <>
                    {' '}
                    · 是{fraction.of}的{' '}
                    <strong>
                      {fraction.value >= 1
                        ? `${fraction.value.toFixed(fraction.value < 10 ? 1 : 0)} 倍`
                        : `${(fraction.value * 100).toFixed(0)}%`}
                    </strong>
                  </>
                ) : exhausted ? null : (
                  <>
                    {' '}
                    · {over ? '超出' : '还差'} <strong>{formatPercent(error)}</strong>
                  </>
                )
              ) : null}
            </p>
          </>
        )}

        {counterfactual ? (
          <CounterfactualCard
            name={counterfactual.name}
            rows={counterfactual.rows}
            isCountry={counterfactual.isCountry}
            onSelectMetric={hideAnswer ? undefined : onSelectMetric}
          />
        ) : null}

        {hideAnswer || !closest ? null : (
          <div className="result-single-row">
            <p className="result-single">
              单个最接近：<strong>{closest.zh}</strong>（{metric.format(closest.value)}）
            </p>
            {onQuickPkClosest ? (
              <button
                type="button"
                className="chip ghost pk-mini-btn"
                onClick={onQuickPkClosest}
                title={`和 ${closest.zh} 去擂台逐项 PK`}
              >
                ⚔️ PK
              </button>
            ) : null}
          </div>
        )}

        <div className="result-meta-bar">
          <p className="result-strategy">
            {metric.valueLabel}｜对照方式：{strategyLabel}
            {worldRank
              ? `｜在 ${worldRank.year ?? ''} 年的 ${worldRank.total} 个经济体里排第 ${worldRank.rank} 位`
              : ''}
            {poolNote ? `｜${poolNote}` : ''}
          </p>
          {onOpenSources ? (
            <button type="button" className="link-btn meta-info-btn" onClick={onOpenSources} aria-haspopup="dialog" aria-controls="sources-dialog">
              口径ⓘ
            </button>
          ) : null}
        </div>

        {variant && variant.canCycle ? (
          <div className="result-variant">
            <button type="button" className="chip ghost" onClick={variant.onCycle}>
              换个组合
            </button>
            <span className="variant-label">
              {variant.label} · {result.count} 国 · 误差 {(error * 100).toFixed(1)}%
            </span>
          </div>
        ) : null}

        {hideAnswer || !(result.count > 1 && matchedPopulation > 0) ? null : (
          <p className="result-single">
            这 {result.count} 个{unitName}加起来住着 <strong>{METRICS.pop.format(matchedPopulation)}</strong>
          </p>
        )}

        {hideAnswer || !(result.count === 1 && only && only.value > 0 && strategy !== 'nearest') ? null : (
          <p className="result-single">
            {target <= only.value ? (
              <>
                相当于<strong>{only.zh}</strong>的 <strong>{((target / only.value) * 100).toFixed(0)}%</strong>
              </>
            ) : (
              <>
                是<strong>{only.zh}</strong>的 <strong>{(target / only.value).toFixed(2)} 倍</strong>
              </>
            )}
          </p>
        )}
      </div>

      {/* 内嵌紧凑对照口径切换器：把 4 种凑法与结果预览直接留在结论卡内 */}
      {!hideAnswer && strategyPreviews.length > 0 ? (
        <div className="compare-panel">
          {additive ? (
            <div className="choice-list" role="radiogroup" aria-label="对照方式">
              {strategyPreviews.map((opt) => {
                const active = strategy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`choice${active ? ' active' : ''}`}
                    onClick={() => onSelectStrategy?.(opt.id)}
                    title={opt.hint}
                  >
                    <span className="choice-title">{opt.label}</span>
                    <span className="choice-preview" title={opt.preview}>
                      {opt.preview}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="choice-list single">
              <div className="choice active static">
                <span className="choice-title">{STRATEGY_LABEL.nearest}</span>
                <span className="choice-preview" title={strategyPreviews[0]?.preview ?? ''}>
                  {strategyPreviews[0]?.preview ?? '—'}
                </span>
                <span className="choice-hint">{metric.label}不能相加，只能跟单个对象比。</span>
              </div>
            </div>
          )}
          {isRegionMode && onToggleIgnoreMicro ? (
            <label className="toggle inline">
              <input
                type="checkbox"
                checked={ignoreMicro}
                onChange={(e) => onToggleIgnoreMicro(e.target.checked)}
              />
              <span>忽略微型经济体（人口不足 100 万）</span>
            </label>
          ) : null}
        </div>
      ) : null}

      {comparison}

      {silhouette ? (
        <AreaSilhouette
          source={silhouette.source}
          target={silhouette.target}
          sourceLabel={silhouette.sourceLabel}
          targetLabel={silhouette.targetLabel}
          sourceArea={silhouette.sourceArea}
          targetArea={silhouette.targetArea}
          theme={theme}
        />
      ) : null}

      {hideAnswer ? null : result.items.length ? (
        <ol className="result-list">
          {result.items.map((item, i) => {
            const ratio = target
              ? Math.min(1, (individualBars ? item.value : item.cumulative) / target)
              : 0;
            const isHovered = hoveredId === item.id;
            return (
              <li
                key={item.id}
                className={`result-item${isHovered ? ' is-hovered' : ''}`}
                onPointerEnter={() => onHoverItem?.(item.id)}
                onPointerLeave={() => onHoverItem?.(null)}
              >
                <span className="idx">{i + 1}</span>
                <span className="name" title={item.zh}>
                  {item.zh}
                </span>
                <span className="bar">
                  <span className="bar-fill" style={{ width: `${(ratio * 100).toFixed(1)}%` }} />
                </span>
                <span className="gdp">{metric.short(item.value)}</span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="empty">没有可匹配的对象。</p>
      )}

      {hideAnswer || !(result.count === 1 && metric.additive) ? null : (
        <p className="result-hint">
          想看「几个加起来」，换一种对照方式{unitName === '国家' ? '或多选几个地区' : ''}。
        </p>
      )}
    </section>
  );
}
