interface Props {
  worldYear: number;
  yearFrom: number;
  yearTo: number;
  yearToText: string;
  yearTicks: number[];
  variesByYear: boolean;
  defaultYear: string;
  historyReady: boolean;
  historyError: string | null;
  puzzle: boolean;
  playing: boolean;
  canBrowseYears: boolean;
  selectableCount: number;
  yearRangeNote: string | null;
  onSetYear: (y: number) => void;
  onTogglePlay: () => void;
  onScrubChange: (scrubbing: boolean) => void;
  onExportGif?: () => void;
}

/**
 * 舞台底部悬浮时空播放条：
 * 把历史年份回溯和「▶ 播放」提到舞台下方常驻，让用户一眼看到年份变迁的震撼。
 */
export function TimelineDock({
  worldYear,
  yearFrom,
  yearTo,
  yearToText,
  yearTicks,
  variesByYear,
  defaultYear,
  historyReady,
  historyError,
  puzzle,
  playing,
  canBrowseYears,
  selectableCount,
  yearRangeNote,
  onSetYear,
  onTogglePlay,
  onScrubChange,
  onExportGif
}: Props) {
  const isForecast = variesByYear && worldYear === Number(yearToText);

  return (
    <section className={`timeline-dock${!variesByYear ? ' is-fixed-metric' : ''}`} aria-label="年份时间轴">
      <div className="timeline-main">
        <div className="timeline-controls">
          <button
            type="button"
            className={playing ? 'play-btn on' : 'play-btn'}
            onClick={onTogglePlay}
            aria-pressed={playing}
            title={
              !variesByYear
                ? '当前指标不随年份变化'
                : selectableCount < 2
                  ? '只有一年数据，没有可播的年份'
                  : `从 ${yearFrom} 年播到 ${yearTo} 年，看这个地方的体量怎么变`
            }
            disabled={!variesByYear || !historyReady || puzzle || selectableCount < 2}
          >
            {playing ? '⏸ 暂停' : '▶ 播放'}
          </button>

          <span className="year-badge">
            <span className="year-now">{variesByYear ? worldYear : defaultYear}</span>
            {isForecast ? <span className="year-flag">预测值</span> : null}
          </span>
        </div>

        <div className="timeline-track-wrap">
          <input
            className="year-slider"
            type="range"
            min={yearFrom}
            max={yearTo}
            step={1}
            value={variesByYear ? worldYear : Number(defaultYear)}
            onChange={(e) => onSetYear(Number(e.target.value))}
            onPointerDown={() => onScrubChange(true)}
            onPointerUp={() => onScrubChange(false)}
            onPointerCancel={() => onScrubChange(false)}
            onBlur={() => onScrubChange(false)}
            aria-label="数据年份"
            disabled={!variesByYear || !historyReady || puzzle}
          />
          {variesByYear && yearTicks.length > 0 ? (
            <div className="year-ticks">
              {yearTicks.map((y) => (
                <button
                  key={y}
                  type="button"
                  className={y === worldYear ? 'active' : ''}
                  onClick={() => onSetYear(y)}
                  disabled={!historyReady || puzzle}
                >
                  {y}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {onExportGif && !puzzle && variesByYear && yearFrom !== yearTo ? (
          <button
            type="button"
            className="chip ghost timeline-gif-btn"
            onClick={onExportGif}
            disabled={!historyReady}
            title="把年份变迁过程导出为 GIF 动图"
          >
            导动图
          </button>
        ) : null}
      </div>

      <div className="timeline-meta">
        {!historyReady ? (
          <p className={`picker-hint${historyError ? ' year-error' : ''}`}>
            {historyError ?? (
              <>
                <span className="spinner" aria-hidden="true" />
                正在加载历史数据（省/州与世界侧往年数值）…
              </>
            )}
          </p>
        ) : puzzle ? (
          <p className="picker-hint">拼图进行中年份锁定，结束这一局即可回溯年份。</p>
        ) : !variesByYear ? (
          <p className="picker-hint">面积不随年份变化，固定按 {defaultYear} 年对比。</p>
        ) : yearRangeNote ? (
          <p className="picker-hint">
            {yearRangeNote}
            {canBrowseYears ? '。拖动或点击播放可查看历史位次变迁。' : '。'}
          </p>
        ) : canBrowseYears ? (
          <p className="picker-hint">两边均按同年对比：拖动滑块或点击播放，看它如何一步步追赶世界。</p>
        ) : null}
      </div>
    </section>
  );
}
