import { useId } from "react";
import { formatValue, type Format, type Locale } from "./model";
import style from "./showroom.module.css";

type Point = { key: number; value: number | null; label: string };
type Props = { data: Point[]; format: Format; locale: Locale; name: string; featured?: boolean };

export function TrendChart({ data, format, locale, name, featured = false }: Props) {
  const gradient = useId();
  const values = data.flatMap(point => point.value === null ? [] : [point.value]);
  if (!values.length) return null;

  const minimum = Math.min(0, ...values);
  const maximum = Math.max(0, ...values);
  const span = maximum - minimum || 1;
  const width = 600;
  const height = featured ? 194 : 196;
  const inset = 14;
  const chartHeight = height - inset * 2;
  const chartWidth = width - inset * 2;
  const x = (index: number) => inset + index * chartWidth / (data.length - 1);
  const y = (value: number) => inset + (1 - (value - minimum) / span) * chartHeight;
  const zero = y(0);
  const segments: { x: number; y: number; point: Point }[][] = [];
  let segment: (typeof segments)[number] = [];

  data.forEach((point, index) => {
    if (point.value === null) {
      segment = [];
      return;
    }
    if (!segment.length) segments.push(segment);
    segment.push({ x: x(index), y: y(point.value), point });
  });

  return (
    <div className={`${style.trend} ${featured ? style.featuredTrend : ""}`}>
      <div className={style.plot}>
        <div className={style.axis} aria-hidden="true">
          {[maximum, (minimum + maximum) / 2, minimum].map((tick, index) => (
            <span key={index}>{formatValue(tick, format, locale, true)}</span>
          ))}
        </div>
        <div className={style.chartCanvas}>
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={name}>
            <desc>{data.map(point => `${point.label} ${formatValue(point.value, format, locale)}`).join(" · ")}</desc>
            <defs>
              <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--chart)" stopOpacity=".30" />
                <stop offset="100%" stopColor="var(--chart)" stopOpacity=".035" />
              </linearGradient>
            </defs>
            {[inset, height / 2, height - inset].map(row => (
              <line key={row} x1={inset} y1={row} x2={width - inset} y2={row} stroke="var(--edge)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            ))}
            {minimum < 0 && maximum > 0 && <line x1={inset} y1={zero} x2={width - inset} y2={zero} stroke="var(--low)" vectorEffect="non-scaling-stroke" />}
            {segments.map((points, index) => {
              const line = points.map(point => `${point.x},${point.y}`).join(" ");
              return (
                <g key={index}>
                  {points.length > 1 && (
                    <>
                      <polygon points={`${points[0].x},${zero} ${line} ${points.at(-1)?.x},${zero}`} fill={`url(#${gradient})`} />
                      <polyline points={line} fill="none" stroke="var(--chart)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                    </>
                  )}
                  {points.map(({ x: cx, y: cy, point }) => (
                    <g key={point.key}>
                      <title>{`${point.label} · ${formatValue(point.value, format, locale)}`}</title>
                      <ellipse cx={cx} cy={cy} rx="4.3" ry="4.3" fill="var(--chart)" stroke="var(--panel)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
                    </g>
                  ))}
                </g>
              );
            })}
          </svg>
          <div className={style.monthAxis} aria-hidden="true" data-length={data.length}>
            {data.map((point, index) => <span key={point.key} style={{ left: `${(x(index) / width) * 100}%` }}>{point.label}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
