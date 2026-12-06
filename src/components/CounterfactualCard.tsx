import type { MetricId } from '../lib/metrics';

export interface RankRow {
  id: MetricId;
  label: string;
  value: string;
  rank: number;
  total: number;
  isCurrent: boolean;
}

interface Props {
  /** 参照物的名字 */
  name: string;
  rows: RankRow[];
  /** 参照物本来就是国家：不要再问「假如它是一个国家」 */
  isCountry?: boolean;
  /** 点击某一项名次格，直接切换到对应指标 */
  onSelectMetric?: (id: MetricId) => void;
}

/**
 * 排名卡：2×2 杂志感名次格。
 * 省/州问「假如它是一个国家」，国家侧直接给世界名次；点击卡片直接切换对应指标。
 */
export function CounterfactualCard({ name, rows, isCountry = false, onSelectMetric }: Props) {
  return (
    <section className="counterfactual">
      <h3>
        {isCountry ? (
          <>
            <strong>{name}</strong> 的世界名次
          </>
        ) : (
          <>
            假如 <strong>{name}</strong> 是一个国家
          </>
        )}
      </h3>
      <ul>
        {rows.map((r) => (
          <li key={r.id} className={r.isCurrent ? 'current' : ''}>
            <button
              type="button"
              className="cf-tile"
              onClick={() => onSelectMetric?.(r.id)}
              title={`点击切换到「${r.label}」`}
            >
              <span className="cf-top">
                <span className="cf-label">{r.label}</span>
                <span className="cf-rank">
                  第 <b>{r.rank}</b> 位
                </span>
              </span>
              <span className="cf-value">{r.value}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
