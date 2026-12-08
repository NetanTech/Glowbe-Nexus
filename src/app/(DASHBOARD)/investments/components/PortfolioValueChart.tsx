"use client";

type Range = "1Y" | "3Y" | "All";
export type ChartPoint = { t: number; v: number };

const WIDTH = 720;
const HEIGHT = 240;
const PAD = { top: 28, right: 88, bottom: 28, left: 48 };

const DEFAULT_LABELS = ["May 25", "Nov 25", "May 26", "Nov 26", "May 27", "Nov 27", "May 28"] as const;

/** Actual series through "today" (Nov 26 = index 3). Values in USD. */
const DEFAULT_ACTUAL: ChartPoint[] = [
  { t: 0, v: 10000 },
  { t: 0.35, v: 10400 },
  { t: 0.7, v: 11200 },
  { t: 1, v: 11800 },
  { t: 1.35, v: 13200 },
  { t: 1.7, v: 15100 },
  { t: 2, v: 17800 },
  { t: 2.35, v: 20500 },
  { t: 2.7, v: 24200 },
  { t: 3, v: 28148.25 },
];

/** Projection from today to final maturity tick (May 28 = index 6). */
const DEFAULT_PROJECTED: ChartPoint[] = [
  { t: 3, v: 28148.25 },
  { t: 4, v: 31800 },
  { t: 5, v: 35200 },
  { t: 6, v: 38500 },
];

/** Catmull-Rom → cubic bezier path through points. */
function smoothPath(points: { x: number; y: number }[]) {
  if (points.length < 2) return "";
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export default function PortfolioValueChart({
  valueLabel,
  growthLabel,
  range,
  onRangeChange,
  title = "Portfolio value",
  todayCaption = "Today · 24 Nov 2026",
  todayValue,
  maturityCaption,
  maturityValue,
  footnote = "Illustrative projection using each portfolio's midpoint contract rate. Not guaranteed.",
  labels = [...DEFAULT_LABELS],
  actual = DEFAULT_ACTUAL,
  projected = DEFAULT_PROJECTED,
  yMax,
  showRange = true,
  showHeaderValue = true,
  legendProjected = "Projected to maturity",
  paused = false,
}: {
  valueLabel?: string;
  growthLabel?: string;
  range?: Range;
  onRangeChange?: (range: Range) => void;
  title?: string;
  todayCaption?: string;
  todayValue?: string;
  maturityCaption?: string;
  maturityValue?: string;
  footnote?: string;
  labels?: string[];
  actual?: ChartPoint[];
  projected?: ChartPoint[];
  yMax?: number;
  showRange?: boolean;
  showHeaderValue?: boolean;
  legendProjected?: string;
  /** Notice given: dashed projection turns orange and flattens to principal. */
  paused?: boolean;
}) {
  const projectedStroke = paused ? "#F79009" : "#98A2B3";
  const markerStroke = paused ? "#F79009" : "#1E3A5F";
  const maxT = Math.max(labels.length - 1, 1);
  const resolvedYMax =
    yMax ??
    Math.max(
      40000,
      ...actual.map((p) => p.v),
      ...projected.map((p) => p.v),
    );

  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;

  function xAt(t: number) {
    return PAD.left + (t / maxT) * plotW;
  }
  function yAt(v: number) {
    return PAD.top + (1 - Math.min(Math.max(v, 0), resolvedYMax) / resolvedYMax) * plotH;
  }
  function toPoints(series: ChartPoint[]) {
    return series.map((p) => ({ x: xAt(p.t), y: yAt(p.v) }));
  }

  const actualPts = toPoints(actual);
  const projectedPts = toPoints(projected);
  const actualLine = smoothPath(actualPts);
  const projectedLine = smoothPath(projectedPts);

  const today = actualPts[actualPts.length - 1];
  const maturity = projectedPts[projectedPts.length - 1];
  const baseline = PAD.top + plotH;
  const areaPath =
    actualPts.length > 0
      ? `${actualLine} L ${today.x} ${baseline} L ${actualPts[0].x} ${baseline} Z`
      : "";

  const tickCount = 5;
  const yTicks = Array.from({ length: tickCount }, (_, i) =>
    Math.round((resolvedYMax * i) / (tickCount - 1)),
  );

  const tipValue = todayValue ?? valueLabel ?? "";
  const tooltipW = Math.max(138, tipValue.length * 8 + 24);
  const tooltipH = 40;
  const tooltipX = Math.min(
    Math.max(today.x - tooltipW / 2, PAD.left),
    WIDTH - PAD.right - tooltipW,
  );
  const tooltipY = Math.max(today.y - tooltipH - 12, 4);

  const maturityBoxW = Math.max(108, (maturityValue?.length ?? 0) * 7.5 + 24);
  const maturityBoxH = 40;
  const maturityBoxX = Math.min(maturity.x - 8, WIDTH - maturityBoxW - 4);
  const maturityBoxY = Math.max(maturity.y - maturityBoxH - 10, 4);

  const gradientId = `portfolioAreaFill-${title.replace(/\s+/g, "-")}`;

  return (
    <div className="flex flex-col rounded-[10px] border border-[#E7E7E7] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {showHeaderValue ? (
            <>
              <p className="text-[13px] text-[#8B93A1]">{title}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                {valueLabel ? (
                  <span className="text-[22px] font-semibold tracking-tight text-[#1B2430]">
                    {valueLabel}
                  </span>
                ) : null}
                {growthLabel ? (
                  <span className="rounded-full bg-[#E7F6EC] px-2.5 py-0.5 text-[11px] font-medium text-[#12B76A]">
                    +{growthLabel}
                  </span>
                ) : null}
              </div>
            </>
          ) : (
            <h2 className="text-[14px] font-semibold text-[#1B2430]">{title}</h2>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 text-[11px] text-[#667085]">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-3 rounded-full bg-[#1E3A5F]" /> Actual
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className={`inline-block h-0 w-3 border-t border-dashed ${
                  paused ? "border-[#F79009]" : "border-[#98A2B3]"
                }`}
                aria-hidden
              />
              {legendProjected}
            </span>
          </div>

          {showRange && range && onRangeChange ? (
            <div className="flex rounded-lg bg-[#F2F4F7] p-0.5 text-[11px]">
              {(["1Y", "3Y", "All"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onRangeChange(r)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    range === r ? "bg-white text-[#1B2430] shadow-sm" : "text-[#8B93A1]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-5 w-full">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="block h-auto w-full"
          role="img"
          aria-label={title}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E3A5F" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#1E3A5F" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {yTicks.map((v) => {
            const y = yAt(v);
            return (
              <g key={v}>
                <line
                  x1={PAD.left}
                  x2={WIDTH - PAD.right}
                  y1={y}
                  y2={y}
                  stroke="#EEF1F4"
                  strokeWidth={1}
                />
                <text
                  x={4}
                  y={y}
                  textAnchor="start"
                  dominantBaseline="middle"
                  fontSize={10}
                  fill="#98A2B3"
                >
                  {v === 0 ? "$0" : `$${Math.round(v / 1000)}k`}
                </text>
              </g>
            );
          })}

          {areaPath ? <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" /> : null}

          <path
            d={actualLine}
            fill="none"
            stroke="#1E3A5F"
            strokeWidth={2.25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <path
            d={projectedLine}
            fill="none"
            stroke={projectedStroke}
            strokeWidth={1.75}
            strokeDasharray="7 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {today ? (
            <>
              {!paused ? (
                <line
                  x1={today.x}
                  x2={today.x}
                  y1={today.y}
                  y2={baseline}
                  stroke="#D0D5DD"
                  strokeWidth={1}
                />
              ) : null}
              <circle
                cx={today.x}
                cy={today.y}
                r={5}
                fill="white"
                stroke={markerStroke}
                strokeWidth={2.5}
              />
              <g transform={`translate(${tooltipX}, ${tooltipY})`}>
                <rect width={tooltipW} height={tooltipH} rx={8} fill="#1E3A5F" />
                <text x={12} y={16} fontSize={10} fill="#CBD5E1">
                  {todayCaption}
                </text>
                <text x={12} y={32} fontSize={12} fontWeight={600} fill="white">
                  {tipValue}
                </text>
              </g>
            </>
          ) : null}

          {maturity && maturityValue ? (
            <g transform={`translate(${maturityBoxX}, ${maturityBoxY})`}>
              <rect
                width={maturityBoxW}
                height={maturityBoxH}
                rx={8}
                fill="white"
                stroke="#E7EAF0"
                strokeWidth={1}
              />
              <text x={12} y={16} fontSize={10} fill="#98A2B3">
                {maturityCaption ?? "At maturity"}
              </text>
              <text x={12} y={32} fontSize={12} fontWeight={600} fill="#1B2430">
                {maturityValue}
              </text>
            </g>
          ) : null}

          {maturity ? (
            <circle
              cx={maturity.x}
              cy={maturity.y}
              r={4}
              fill="white"
              stroke={projectedStroke}
              strokeWidth={1.75}
            />
          ) : null}

          {labels.map((label, i) => {
            const x = xAt(i);
            const anchor = i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle";
            return (
              <text
                key={`${label}-${i}`}
                x={x}
                y={HEIGHT - 8}
                textAnchor={anchor}
                fontSize={10}
                fill="#98A2B3"
              >
                {label}
              </text>
            );
          })}
        </svg>
      </div>

      {footnote ? <p className="mt-3 text-[11px] text-[#98A2B3]">{footnote}</p> : null}
    </div>
  );
}
