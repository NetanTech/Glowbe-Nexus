"use client";

import { CalendarIcon, ChevronIcon } from "../../../../../public/svgs/svg";

const defaultPoints = [148, 156, 142, 134, 126, 108, 96, 62, 98, 118, 108, 122];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type GrowthChartProps = {
  title?: string;
  value?: string;
  change?: string;
  year?: string;
  points?: number[];
  peakLabel?: string;
  peakIndex?: number;
};

export default function GrowthChart({
  title = "Accrued Growth",
  value = "$5,753.90",
  change = "↓ 4.9% (-$805)",
  year = "2026",
  points = defaultPoints,
  peakLabel = "$10,000",
  peakIndex = 7,
}: GrowthChartProps) {
  const width = 640;
  const height = 210;
  const step = width / (points.length - 1);
  const line = points
    .map((y, index) => `${index === 0 ? "M" : "L"} ${index * step} ${y}`)
    .join(" ");
  const peakX = peakIndex * step;
  const peakY = points[peakIndex] ?? points[points.length - 1];

  return (
    <div className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[14px] font-medium text-[#667085]">{title}</p>
          <p className="mt-2 flex flex-wrap items-center gap-2.5">
            <span className="text-[24px] font-semibold tracking-tight text-[#101828]">{value}</span>
            <span className="text-[13px] font-semibold text-[#F04438]">{change}</span>
          </p>
        </div>
        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#EAECF0] bg-white px-3 text-[13px] font-medium text-[#101828] hover:bg-[#F9FAFB]"
        >
          <CalendarIcon size={16} className="text-[#667085]" />
          {year}
          <ChevronIcon size={14} className="text-[#98A2B3]" />
        </button>
      </div>

      <div className="mt-6 grid grid-cols-[40px_1fr] gap-3">
        <div className="flex h-[210px] flex-col justify-between py-0.5 text-[11px] text-[#98A2B3]">
          <span>100k</span>
          <span>50k</span>
          <span>10k</span>
          <span>1k</span>
          <span>500</span>
          <span>100</span>
        </div>
        <div>
          <svg viewBox={`0 0 ${width} ${height}`} className="h-[210px] w-full" role="img" aria-label="Accrued growth chart">
            {[40, 80, 120, 160, 200].map((y) => (
              <line key={y} x1="0" x2={width} y1={y} y2={y} stroke="#F2F4F7" />
            ))}
            <path d={line} fill="none" stroke="#667085" strokeWidth="1.8" strokeLinejoin="round" />
            <line x1={peakX} x2={peakX} y1={peakY} y2={height} stroke="#D0D5DD" strokeDasharray="4 4" />
            <circle cx={peakX} cy={peakY} r="5.5" fill="#23406A" stroke="white" strokeWidth="2" />
            <g transform={`translate(${peakX - 34}, ${peakY - 38})`}>
              <rect width="68" height="26" rx="13" fill="white" stroke="#EAECF0" />
              <text x="34" y="17" textAnchor="middle" fontSize="11" fontWeight="600" fill="#101828">
                {peakLabel}
              </text>
            </g>
          </svg>
          <div className="mt-2 grid grid-cols-12 text-center text-[11px] text-[#98A2B3]">
            {months.map((month) => (
              <span key={month}>{month}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
