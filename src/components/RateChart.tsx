import { useMemo, useRef, useState } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { HistoricalPoint, RateSource, TimeRange } from '../types/currency';
import { computeSeriesStats } from '../utils/conversion';
import { formatPercent, formatRate, formatShortDate } from '../utils/format';

interface RateChartProps {
  fromCurrency: string;
  toCurrency: string;
  range: TimeRange;
  onRangeChange: (range: TimeRange) => void;
  points: HistoricalPoint[];
  source?: RateSource;
  isLoading: boolean;
}

const RANGES: TimeRange[] = ['7D', '1M', '3M', '1Y'];

const CHART_WIDTH = 640;
const CHART_HEIGHT = 240;
const PAD_LEFT = 58;
const PAD_RIGHT = 16;
const PAD_TOP = 18;
const PAD_BOTTOM = 30;

export function RateChart({
  fromCurrency,
  toCurrency,
  range,
  onRangeChange,
  points,
  source,
  isLoading,
}: RateChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const stats = useMemo(() => computeSeriesStats(points), [points]);

  const geometry = useMemo(() => {
    if (points.length === 0) return null;
    const rates = points.map((p) => p.rate);
    const rawMin = Math.min(...rates);
    const rawMax = Math.max(...rates);
    const spread = rawMax - rawMin;
    const padding = spread === 0 ? rawMin * 0.02 || 0.01 : spread * 0.14;
    const yMin = rawMin - padding;
    const yMax = rawMax + padding;
    const innerW = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
    const innerH = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

    const getX = (index: number) =>
      points.length === 1
        ? PAD_LEFT + innerW / 2
        : PAD_LEFT + (index / (points.length - 1)) * innerW;

    const getY = (rate: number) =>
      PAD_TOP + (1 - (rate - yMin) / (yMax - yMin || 1)) * innerH;

    const coords = points.map((pt, i) => ({
      ...pt,
      x: getX(i),
      y: getY(pt.rate),
    }));

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`)
      .join(' ');

    const baselineY = PAD_TOP + innerH;
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${baselineY.toFixed(
      2,
    )} L ${coords[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`;

    const yTicks = [0, 0.33, 0.66, 1].map((t) => {
      const val = yMin + (yMax - yMin) * t;
      return { value: val, y: getY(val) };
    });

    const xTickIndices =
      points.length <= 2
        ? points.map((_, i) => i)
        : [0, Math.floor((points.length - 1) / 2), points.length - 1];

    return { coords, linePath, areaPath, yTicks, xTickIndices, baselineY };
  }, [points]);

  const isPositive = (stats?.changePercent ?? 0) >= 0;
  const strokeColor = isPositive ? 'var(--positive)' : 'var(--negative)';
  const hoveredPoint =
    hoverIndex !== null && geometry?.coords[hoverIndex]
      ? geometry.coords[hoverIndex]
      : null;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current || !geometry || geometry.coords.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * CHART_WIDTH;
    const innerW = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
    const clamped = Math.max(0, Math.min(1, (relX - PAD_LEFT) / innerW));
    const idx = Math.round(clamped * (geometry.coords.length - 1));
    setHoverIndex(idx);
  };

  const gradientId = `rate-area-${fromCurrency}-${toCurrency}`;

  return (
    <section
      className="card-surface flex h-full flex-col rounded-3xl p-5 sm:p-6"
      aria-label="Historical exchange rate chart"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {fromCurrency} to {toCurrency} trend
            </h2>
            {stats && (
              <span
                className="tabular-nums inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: isPositive ? 'var(--positive-soft)' : 'var(--negative-soft)',
                  color: isPositive ? 'var(--positive)' : 'var(--negative)',
                }}
              >
                {isPositive ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {formatPercent(stats.changePercent)}
              </span>
            )}
          </div>
          <p className="mt-1 tabular-nums text-xs" style={{ color: 'var(--text-muted)' }}>
            {hoveredPoint
              ? `${formatShortDate(hoveredPoint.date, true)} • 1 ${fromCurrency} = ${formatRate(
                  hoveredPoint.rate,
                )} ${toCurrency}`
              : source === 'fallback'
                ? 'Offline illustrative trend — reconnect for ECB historical data'
                : `Past ${range === '1Y' ? '12 months' : range === '3M' ? '3 months' : range === '1M' ? '30 days' : '7 business days'}`}
          </p>
        </div>

        {/* Time Range Switcher */}
        <div
          className="inline-flex rounded-xl p-1"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
          role="tablist"
          aria-label="Chart timeframe"
        >
          {RANGES.map((option) => {
            const active = option === range;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onRangeChange(option)}
                className="rounded-lg px-2.5 py-1 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  boxShadow: active ? '0 1px 2px rgba(15,23,42,0.08)' : undefined,
                }}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* SVG Chart Canvas */}
      <div className="relative mt-4 flex-1">
        {isLoading && !geometry ? (
          <div
            className="flex h-[240px] w-full animate-pulse items-center justify-center rounded-2xl text-xs"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
          >
            Loading chart data…
          </div>
        ) : geometry ? (
          <div className="relative">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              className={`h-auto w-full touch-none transition-opacity duration-200 ${
                isLoading ? 'opacity-50' : 'opacity-100'
              }`}
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setHoverIndex(null)}
              role="img"
              aria-label={`Line chart showing ${fromCurrency} to ${toCurrency} over ${range}`}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal gridlines & Y ticks */}
              {geometry.yTicks.map((tick, idx) => (
                <g key={idx}>
                  <line
                    x1={PAD_LEFT}
                    y1={tick.y}
                    x2={CHART_WIDTH - PAD_RIGHT}
                    y2={tick.y}
                    stroke="var(--border-subtle)"
                    strokeDasharray={idx === 0 ? undefined : '4 4'}
                    strokeWidth="1"
                  />
                  <text
                    x={PAD_LEFT - 8}
                    y={tick.y + 4}
                    textAnchor="end"
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                    fill="var(--text-muted)"
                  >
                    {formatRate(tick.value)}
                  </text>
                </g>
              ))}

              {/* Area fill */}
              <path d={geometry.areaPath} fill={`url(#${gradientId})`} />

              {/* Line stroke */}
              <path
                d={geometry.linePath}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* X-axis date ticks */}
              {geometry.xTickIndices.map((pointIdx, posIdx) => {
                const pt = geometry.coords[pointIdx];
                if (!pt) return null;
                const anchor =
                  posIdx === 0
                    ? 'start'
                    : posIdx === geometry.xTickIndices.length - 1
                      ? 'end'
                      : 'middle';
                return (
                  <text
                    key={pointIdx}
                    x={pt.x}
                    y={CHART_HEIGHT - 8}
                    textAnchor={anchor}
                    fontSize="10.5"
                    fill="var(--text-muted)"
                  >
                    {formatShortDate(pt.date, range === '1Y')}
                  </text>
                );
              })}

              {/* Hover Crosshair */}
              {hoveredPoint && (
                <g>
                  <line
                    x1={hoveredPoint.x}
                    y1={PAD_TOP}
                    x2={hoveredPoint.x}
                    y2={geometry.baselineY}
                    stroke="var(--border-strong)"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={hoveredPoint.x}
                    cy={hoveredPoint.y}
                    r="5.5"
                    fill="var(--bg-surface)"
                    stroke={strokeColor}
                    strokeWidth="2.5"
                  />
                </g>
              )}
            </svg>
          </div>
        ) : (
          <div
            className="flex h-[240px] w-full items-center justify-center rounded-2xl text-sm"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
          >
            Historical data unavailable for this pair.
          </div>
        )}
      </div>

      {/* Stats Summary Row */}
      {stats && (
        <div
          className="mt-4 grid grid-cols-3 gap-3 border-t pt-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <span className="block text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
              Period high
            </span>
            <span
              className="tabular-nums mt-0.5 block font-mono text-sm font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {formatRate(stats.max)}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
              Period low
            </span>
            <span
              className="tabular-nums mt-0.5 block font-mono text-sm font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {formatRate(stats.min)}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
              Average
            </span>
            <span
              className="tabular-nums mt-0.5 block font-mono text-sm font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {formatRate(stats.average)}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
