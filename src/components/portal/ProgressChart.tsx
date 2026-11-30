'use client';

import React from 'react';

interface DataPoint {
  date: string;
  value: number;
}

interface ProgressChartProps {
  title: string;
  unit: string;
  color: string;
  points: DataPoint[];
}

export function ProgressChart({ title, unit, color, points }: ProgressChartProps) {
  if (points.length < 2) {
    return (
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
        <div className="font-bold text-slate-800 mb-1">{title}</div>
        Cần ít nhất 2 lần ghi nhận để vẽ biểu đồ xu hướng ({points.length} lần hiện có).
      </div>
    );
  }

  const width = 420;
  const height = 150;
  const padX = 28;
  const padY = 20;

  const vals = points.map((p) => p.value);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const range = Math.max(0.5, maxVal - minVal);

  const coords = points.map((p, i) => {
    const x = padX + (i / (points.length - 1)) * (width - padX * 2);
    const y = height - padY - ((p.value - minVal) / range) * (height - padY * 2);
    return { x, y, ...p };
  });

  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const first = points[0];
  const latest = points[points.length - 1];
  const delta = Math.round((latest.value - first.value) * 10) / 10;

  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-slate-500">{title}</div>
          <div className="font-mono text-xl font-extrabold text-slate-950">
            {latest.value} {unit}
          </div>
        </div>
        <span
          className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full ${
            delta <= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-sky-50 text-sky-700'
          }`}
        >
          {delta > 0 ? `+${delta}` : delta} {unit}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-36 overflow-visible"
        role="img"
        aria-label={`Biểu đồ ${title}`}
      >
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
        {coords.map((c, idx) => (
          <g key={idx}>
            <circle cx={c.x} cy={c.y} r="4.5" fill={color} />
            <text
              x={c.x}
              y={c.y - 10}
              textAnchor="middle"
              className="fill-slate-600 text-[10px] font-mono font-bold"
            >
              {c.value}
            </text>
          </g>
        ))}
      </svg>

      <div className="flex justify-between text-[10px] font-mono text-slate-400">
        <span>{first.date}</span>
        <span>{latest.date}</span>
      </div>
    </div>
  );
}
