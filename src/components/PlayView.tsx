import { useEffect, useMemo, useRef, useState } from 'react';
import { METRICS, METRIC_ORDER } from '../lib/metrics';
import type { Metric, MetricId } from '../lib/metrics';
import { challengeUrlFor, dailyShareText, dailyTargetLine, resetPassport } from '../lib/play';
import type { BlindItem, DailyTarget, HigherItem, PlayProgress } from '../lib/play';
import type { GeoFeature } from '../lib/types';
import { BlindGuess } from './BlindGuess';
import { HigherLower } from './HigherLower';
import { Passport } from './Passport';
import type { PassportGroup } from './Passport';
import { ShapeSilhouette } from './ShapeSilhouette';

type Game = 'hub' | 'higher' | 'blind' | 'passport';

interface Props {
  progress: PlayProgress;
  onProgress: (next: PlayProgress) => void;
  dailyTarget: DailyTarget | null;
  dailyGeoId?: string | null;
  today: string;
  historyReady: boolean;
  metric: Metric;
  metricId: MetricId;
  onMetricChange: (m: MetricId) => void;
  year: number;
  playYears: number[];
  /** 国家侧最后一年的预测值（2025）；面积不随年份变，调用方会传 undefined */
  forecastYear?: number;
  onYearChange: (year: number) => void;
  yearLocked: boolean;
  higherItems: HigherItem[];
  blindItems: BlindItem[];
  features: Map<string, GeoFeature>;
  passportGroups: PassportGroup[];
  selectedIds: string[];
  onStartDaily: () => void;
  onSelectPassport: (id: string, kind: 'country' | 'region') => void;
  onShareText: (text: string, message: string) => void;
}

const ScoreBar = ({ score }: { score: number }) => {
  const filled = Math.max(0, Math.min(5, Math.floor(score / 20)));
  return (
    <span className="score-bar" aria-label={`得分 ${score}`}>
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={i < filled ? 'on' : ''} />
      ))}
    </span>
  );
};

/** 玩法大厅：每日挑战 + 三个随时能玩的小游戏 */
export function PlayView({
  progress,
  onProgress,
  dailyTarget,
  dailyGeoId,
  today,
  historyReady,
  metric,
  metricId,
  onMetricChange,
  year,
  playYears,
  forecastYear,
  onYearChange,
  yearLocked,
  higherItems,
  blindItems,
  features,
  passportGroups,
  selectedIds,
  onStartDaily,
  onSelectPassport,
  onShareText
}: Props) {
  const [game, setGame] = useState<Game>('hub');
  const lastGame = useRef<Game>('hub');
  useEffect(() => {
    if (game === lastGame.current) return;
    lastGame.current = game;
    requestAnimationFrame(() => {
      const el = document.querySelector(game === 'hub' ? '.play-hub' : '.play-game');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [game]);

  const dailyDone = progress.daily.date === today && progress.daily.done;
  const passportTotal = passportGroups.reduce((sum, g) => sum + g.items.length, 0);
  const passportCount = passportGroups.reduce(
    (sum, g) => sum + g.items.filter((item) => progress.passport.includes(item.id)).length,
    0
  );
  const passportPercent = passportTotal ? Math.round((passportCount / passportTotal) * 1000) / 10 : 0;

  const dailyFeature = useMemo(
    () => (dailyGeoId ? features.get(dailyGeoId) : undefined),
    [dailyGeoId, features]
  );
  const sampleBlindFeature = useMemo(() => {
    const first = blindItems.find((b) => features.has(b.geoId));
    return first ? features.get(first.geoId) : undefined;
  }, [blindItems, features]);

  const dailyChallenge =
    dailyTarget && typeof window !== 'undefined'
      ? challengeUrlFor(window.location.origin, window.location.pathname, {
          regionId: dailyTarget.regionId,
          metric: dailyTarget.metric,
          year: dailyTarget.year,
          score: progress.daily.best
        })
      : '';

  const shareDaily = () => {
    if (!dailyTarget) return;
    onShareText(
      dailyShareText({
        date: today,
        score: progress.daily.best,
        streak: progress.daily.streak,
        challengeUrl: dailyChallenge
      }),
      '今日成绩已复制'
    );
  };

  const shareDailyChallenge = () => {
    if (dailyChallenge) onShareText(dailyChallenge, '挑战链接已复制');
  };

  if (game === 'higher') {
    return (
      <HigherLower
        key={`${metricId}-${year}`}
        items={higherItems}
        metricId={metricId}
        metricLabel={metric.label}
        metricShort={metric.short}
        year={year}
        years={playYears}
        forecastYear={forecastYear}
        onYearChange={onYearChange}
        onMetricChange={onMetricChange}
        yearLocked={yearLocked}
        best={progress.higherBest}
        onBest={(best) => onProgress({ ...progress, higherBest: best })}
        features={features}
        onInspect={onSelectPassport}
        onShare={onShareText}
        onBack={() => setGame('hub')}
      />
    );
  }

  if (game === 'blind') {
    return (
      <BlindGuess
        items={blindItems}
        features={features}
        best={progress.blindBest}
        onBest={(best) => onProgress({ ...progress, blindBest: best })}
        onShare={onShareText}
        onBack={() => setGame('hub')}
      />
    );
  }

  if (game === 'passport') {
    return (
      <Passport
        groups={passportGroups}
        passport={progress.passport}
        selectedIds={selectedIds}
        onSelect={onSelectPassport}
        onReset={() => onProgress(resetPassport(progress))}
        onShare={onShareText}
        onBack={() => setGame('hub')}
      />
    );
  }

  const dailyLabel = dailyTarget
    ? `${dailyTarget.regionZh}的${METRICS[dailyTarget.metric].label}`
    : '今日题目准备中';
  const dailySub = dailyTargetLine(dailyTarget);
  const dailyBusy = !historyReady || !dailyTarget;

  return (
    <div className="play-hub">
      <header className="play-hub-head">
        <span className="play-kicker">挑战与图鉴</span>
        <h2>换个方式玩这张地图</h2>
        <p>每天一局拼图挑战，或者随时开一局猜大小与认轮廓。成绩只存在这台设备上。</p>
      </header>

      <div className="play-cards">
        <section className="play-card daily">
          {dailyFeature ? (
            <span className="play-card-art" aria-hidden="true">
              <ShapeSilhouette feature={dailyFeature} width={160} height={110} />
            </span>
          ) : null}
          <div className="play-card-top">
            <span className="play-kicker">每日挑战 · {today}</span>
            {dailyDone ? (
              <span className="play-badge ok">已完成</span>
            ) : progress.daily.streak > 0 ? (
              <span className="play-badge hot">🔥 连胜 {progress.daily.streak} 天</span>
            ) : (
              <span className="play-badge">今日待挑战</span>
            )}
          </div>
          <h3>{dailyLabel}</h3>
          <p className="play-card-sub">{dailySub}</p>
          {dailyDone ? (
            <>
              <div className="play-scoreline">
                <ScoreBar score={progress.daily.best} />
                <strong>{progress.daily.best} 分</strong>
                <span>🔥 连胜 {progress.daily.streak}</span>
              </div>
              <div className="play-actions">
                <button type="button" className="chip ghost" onClick={shareDaily}>
                  分享成绩
                </button>
                <button type="button" className="chip ghost" onClick={shareDailyChallenge} disabled={!dailyChallenge}>
                  挑战好友
                </button>
                <button type="button" className="chip ghost" onClick={onStartDaily} disabled={dailyBusy}>
                  再来一次
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="play-card-note">
                {!historyReady
                  ? '正在加载历史数据…'
                  : dailyTarget
                    ? '最多选 3 个国家凑出目标，合计不能超过它，越接近分越高。'
                    : '今天的题还没抽出来。'}
              </p>
              <div className="play-actions">
                <button type="button" className="primary-btn" onClick={onStartDaily} disabled={dailyBusy}>
                  {progress.daily.date === today ? '再来一次' : '开始今日挑战'}
                </button>
              </div>
            </>
          )}
        </section>

        <section className="play-card">
          <div className="play-card-top">
            <span className="play-kicker">Higher / Lower</span>
            <span className="play-badge">最佳 {progress.higherBest} 连</span>
          </div>
          <h3>谁更大？</h3>
          <p className="play-card-sub">
            翻两张带轮廓的卡片，比比谁更大。点选你想挑战的指标：
          </p>
          <div className="play-card-metrics" role="radiogroup" aria-label="Higher / Lower 用哪个指标">
            {METRIC_ORDER.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={metricId === m}
                className={`chip${metricId === m ? ' active' : ''}`}
                onClick={() => onMetricChange(m)}
              >
                {METRICS[m].label}
              </button>
            ))}
          </div>
          <div className="play-actions">
            <button type="button" className="primary-btn" onClick={() => setGame('higher')} disabled={!historyReady || !higherItems.length}>
              开一局
            </button>
            {!historyReady ? <span className="play-hint">正在加载历史数据…</span> : null}
          </div>
        </section>

        <section className="play-card">
          {sampleBlindFeature ? (
            <span className="play-card-art" aria-hidden="true">
              <ShapeSilhouette feature={sampleBlindFeature} width={160} height={110} />
            </span>
          ) : null}
          <div className="play-card-top">
            <span className="play-kicker">盲猜轮廓</span>
            <span className="play-badge">最佳 {progress.blindBest}/10</span>
          </div>
          <h3>看形状猜地方</h3>
          <p className="play-card-sub">只给一个等积投影剪影，从四个名字里选。10 题一轮，考验地理直觉。</p>
          <div className="play-actions">
            <button type="button" className="primary-btn" onClick={() => setGame('blind')} disabled={!blindItems.length}>
              开一局
            </button>
            {!blindItems.length ? <span className="play-hint">轮廓加载中…</span> : null}
          </div>
        </section>

        <section className="play-card passport-card">
          <span className="passport-card-stamp" aria-hidden="true">
            PASSPORT
          </span>
          <div className="play-card-top">
            <span className="play-kicker">经济护照</span>
            <span className="play-badge">
              {passportCount}/{passportTotal}
            </span>
          </div>
          <h3>盖满一本护照</h3>
          <p className="play-card-sub">选过的地方自动盖上复古签证邮戳，按国家或地区分组。点印章跳回地图。</p>
          <div className="passport-bar" aria-hidden="true">
            <span style={{ width: `${passportPercent}%` }} />
          </div>
          <div className="play-actions">
            <button type="button" className="primary-btn" onClick={() => setGame('passport')} disabled={!passportGroups.length}>
              翻开护照
            </button>
            <span className="play-hint">
              {passportPercent.toFixed(1)}% · 已收集 {passportCount} 个
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
