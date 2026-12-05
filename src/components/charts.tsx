"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { fmtNum } from "@/lib/format";

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function niceTicks(max: number, min = 0, count = 4): number[] {
  const span = max - min || 1;
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= count) ?? raw;
  const start = Math.floor(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 0.001; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

const compact = new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 });

function Tooltip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const left = Math.min(Math.max(x + 12, 0), width - 220);
  return (
    <div
      className="pointer-events-none absolute z-10 w-max max-w-[220px] rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs shadow-xl"
      style={{ left: x + 232 > width ? x - 232 : left, top: Math.max(y - 10, 0) }}
    >
      {children}
    </div>
  );
}

export interface LinePoint {
  date: Date;
  value: number;
  label?: ReactNode;
}

export function StepLineChart({
  points,
  height = 240,
  valueLabel,
  color = "var(--series-1)",
}: {
  points: LinePoint[];
  height?: number;
  valueLabel: string;
  color?: string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const m = { top: 12, right: 12, bottom: 28, left: 48 };
  const w = Math.max(width - m.left - m.right, 10);
  const h = height - m.top - m.bottom;

  const { x, y, ticks, xTicks, path, area } = useMemo(() => {
    const t0 = points[0]?.date.getTime() ?? 0;
    const t1 = points[points.length - 1]?.date.getTime() ?? 1;
    const maxV = Math.max(...points.map((p) => p.value), 1);
    const minV = Math.min(0, ...points.map((p) => p.value));
    const ticks = niceTicks(maxV, minV);
    const yMax = ticks[ticks.length - 1];
    const yMin = ticks[0];
    const x = (d: Date) => ((d.getTime() - t0) / (t1 - t0 || 1)) * w;
    const y = (v: number) => h - ((v - yMin) / (yMax - yMin || 1)) * h;
    let path = "";
    points.forEach((p, i) => {
      const px = x(p.date);
      const py = y(p.value);
      path += i === 0 ? `M${px},${py}` : `H${px}V${py}`;
    });
    const area = points.length ? `${path}V${y(Math.max(0, yMin))}H${x(points[0].date)}Z` : "";
    const xTicks: Date[] = [];
    const years = (t1 - t0) / (365 * 86_400_000);
    const stepMonths = years > 2 ? 12 : years > 0.8 ? 3 : 1;
    const start = new Date(t0);
    const cur = new Date(start.getFullYear(), Math.ceil((start.getMonth() + (start.getDate() > 1 ? 1 : 0)) / stepMonths) * stepMonths, 1);
    while (cur.getTime() <= t1) {
      xTicks.push(new Date(cur));
      cur.setMonth(cur.getMonth() + stepMonths);
    }
    return { x, y, ticks, xTicks, path, area };
  }, [points, w, h]);

  const onMove = (e: React.MouseEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    let idx = 0;
    for (let i = 0; i < points.length; i++) {
      if (x(points[i].date) <= mx) idx = i;
      else break;
    }
    setHover(idx);
  };

  const hp = hover !== null ? points[hover] : null;

  return (
    <div ref={ref} className="relative w-full">
      {width > 0 && points.length > 0 && (
        <svg width={width} height={height} role="img" aria-label={`Évolution : ${valueLabel}`}>
          <g transform={`translate(${m.left},${m.top})`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={0} x2={w} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeDasharray={t === 0 ? undefined : "2 4"} />
                <text x={-8} y={y(t)} dy="0.32em" textAnchor="end" className="tabular fill-ink-3 text-[11px]">
                  {compact.format(t)}
                </text>
              </g>
            ))}
            {xTicks.map((d) => (
              <text key={d.getTime()} x={x(d)} y={h + 18} textAnchor="middle" className="fill-ink-3 text-[11px]">
                {d.getMonth() === 0 ? d.getFullYear() : d.toLocaleDateString("fr-FR", { month: "short" })}
              </text>
            ))}
            <path d={area} fill={color} opacity={0.12} />
            <path d={path} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
            {hp && (
              <>
                <line x1={x(hp.date)} x2={x(hp.date)} y1={0} y2={h} stroke="var(--text-muted)" strokeWidth={1} />
                <circle cx={x(hp.date)} cy={y(hp.value)} r={4.5} fill={color} stroke="var(--surface-1)" strokeWidth={2} />
              </>
            )}
            <rect
              width={w}
              height={h}
              fill="transparent"
              onMouseMove={onMove}
              onMouseLeave={() => setHover(null)}
            />
          </g>
        </svg>
      )}
      {hp && (
        <Tooltip x={m.left + x(hp.date)} y={m.top + y(hp.value)} width={width}>
          <div className="text-ink-2">{hp.date.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}</div>
          <div className="tabular mt-0.5 font-semibold text-ink">
            {fmtNum(hp.value)} {valueLabel}
          </div>
          {hp.label && <div className="mt-1 text-ink-2">{hp.label}</div>}
        </Tooltip>
      )}
    </div>
  );
}


export interface BarSeries {
  key: string;
  label: string;
  color: string;
}

export interface BarBucket {
  label: string;
  values: Record<string, number>;
}

export function BarChart({
  buckets,
  series,
  height = 220,
  unit = "",
}: {
  buckets: BarBucket[];
  series: BarSeries[];
  height?: number;
  unit?: string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const m = { top: 12, right: 8, bottom: 28, left: 48 };
  const w = Math.max(width - m.left - m.right, 10);
  const h = height - m.top - m.bottom;

  const sums = buckets.map((b) => {
    let pos = 0;
    let neg = 0;
    for (const s of series) {
      const v = b.values[s.key] ?? 0;
      if (v >= 0) pos += v;
      else neg += v;
    }
    return { pos, neg };
  });
  const maxV = Math.max(1, ...sums.map((s) => s.pos));
  const minV = Math.min(0, ...sums.map((s) => s.neg));
  const ticks = niceTicks(maxV, minV);
  const yMax = ticks[ticks.length - 1];
  const yMin = ticks[0];
  const y = (v: number) => h - ((v - yMin) / (yMax - yMin || 1)) * h;
  const band = w / Math.max(buckets.length, 1);
  const barW = Math.max(Math.min(band - 2, 28), 2);
  const labelEvery = Math.ceil(buckets.length / Math.max(Math.floor(w / 56), 1));

  return (
    <div ref={ref} className="relative w-full">
      {series.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-4 text-xs text-ink-2">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      )}
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label="Histogramme">
          <g transform={`translate(${m.left},${m.top})`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={0} x2={w} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeDasharray={t === 0 ? undefined : "2 4"} />
                <text x={-8} y={y(t)} dy="0.32em" textAnchor="end" className="tabular fill-ink-3 text-[11px]">
                  {compact.format(t)}
                </text>
              </g>
            ))}
            {buckets.map((b, i) => {
              const cx = i * band + band / 2;
              let up = 0;
              let down = 0;
              return (
                <g key={b.label} opacity={hover === null || hover === i ? 1 : 0.55}>
                  {series.map((s) => {
                    const v = b.values[s.key] ?? 0;
                    if (!v) return null;
                    const from = v >= 0 ? up : down;
                    const to = from + v;
                    if (v >= 0) up = to;
                    else down = to;
                    const top = y(Math.max(from, to));
                    const bh = Math.max(Math.abs(y(from) - y(to)) - 1, 1);
                    return (
                      <rect
                        key={s.key}
                        x={cx - barW / 2}
                        y={v >= 0 ? top : top + 1}
                        width={barW}
                        height={bh}
                        rx={Math.min(3, barW / 2)}
                        fill={s.color}
                      />
                    );
                  })}
                  {i % labelEvery === 0 && (
                    <text x={cx} y={h + 18} textAnchor="middle" className="fill-ink-3 text-[11px]">
                      {b.label}
                    </text>
                  )}
                  <rect
                    x={i * band}
                    width={band}
                    height={h}
                    fill="transparent"
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                  />
                </g>
              );
            })}
          </g>
        </svg>
      )}
      {hover !== null && buckets[hover] && (
        <Tooltip x={m.left + hover * band + band / 2} y={m.top + 10} width={width}>
          <div className="mb-1 font-semibold text-ink">{buckets[hover].label}</div>
          {series.map((s) => (
            <div key={s.key} className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-ink-2">
                <span className="inline-block h-2 w-2 rounded-sm" style={{ background: s.color }} />
                {s.label}
              </span>
              <span className="tabular text-ink">
                {fmtNum(Math.abs(buckets[hover].values[s.key] ?? 0))}
                {unit}
              </span>
            </div>
          ))}
        </Tooltip>
      )}
    </div>
  );
}

export function monthBuckets<T>(items: T[], getDate: (t: T) => Date | null): { key: string; date: Date; items: T[] }[] {
  const map = new Map<string, T[]>();
  let min: Date | null = null;
  let max: Date | null = null;
  for (const it of items) {
    const d = getDate(it);
    if (!d) continue;
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(it);
    if (!min || d < min) min = d;
    if (!max || d > max) max = d;
  }
  if (!min || !max) return [];
  const out: { key: string; date: Date; items: T[] }[] = [];
  const cur = new Date(min.getFullYear(), min.getMonth(), 1);
  while (cur <= max) {
    const k = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}`;
    out.push({ key: k, date: new Date(cur), items: map.get(k) ?? [] });
    cur.setMonth(cur.getMonth() + 1);
  }
  return out;
}
