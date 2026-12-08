"use client";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type BarChartDatum = {
  label: string;
  value: number;
};

export type BarChartProps = {
  title: string;
  data: readonly BarChartDatum[];
  locale?: string;
  valueLabel?: string;
  renderValue?: (value: number) => string;
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
  fx?: PixelFxProp;
  className?: string;
};

export function BarChart({
  title,
  data,
  locale = "en-US",
  valueLabel = "Value",
  renderValue,
  loading = false,
  error,
  emptyMessage = "No chart data available",
  fx = "auto",
  className = "",
}: BarChartProps) {
  const formatter = new Intl.NumberFormat(locale);
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const pfx = useComponentPixelFx({ kind: "chart", fx, placement: "background" });

  if (loading) {
    return (
      <figure
        className={cn("mw-ui-chart mw-ui-bar-chart", className)}
        role="status"
        aria-busy="true"
        {...pfx.dataAttributes}
        style={{
          position: "relative",
          overflow: "hidden",
          margin: 0,
          padding: "0.95rem",
          border: "1.5px solid var(--mw-border)",
          background: "var(--mw-surface)",
          display: "grid",
          gap: "0.65rem",
        }}
      >
        {pfx.layer}
        <figcaption style={{ fontWeight: 700, fontSize: "0.9rem" }}>
          {title}
        </figcaption>
        <div style={{ fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }}>
          Loading chart…
        </div>
      </figure>
    );
  }

  if (error) {
    return (
      <figure
        className={cn("mw-ui-chart mw-ui-bar-chart", className)}
        {...pfx.dataAttributes}
        style={{
          position: "relative",
          overflow: "hidden",
          margin: 0,
          padding: "0.95rem",
          border: "1.5px solid var(--mw-border)",
          background: "var(--mw-surface)",
          display: "grid",
          gap: "0.65rem",
        }}
      >
        {pfx.layer}
        <figcaption style={{ fontWeight: 700, fontSize: "0.9rem" }}>
          {title}
        </figcaption>
        <div
          role="alert"
          style={{ fontSize: "0.82rem", color: "var(--mw-destructive)" }}
        >
          {error}
        </div>
      </figure>
    );
  }

  if (data.length === 0) {
    return (
      <figure
        className={cn("mw-ui-chart mw-ui-bar-chart", className)}
        {...pfx.dataAttributes}
        style={{
          position: "relative",
          overflow: "hidden",
          margin: 0,
          padding: "0.95rem",
          border: "1.5px solid var(--mw-border)",
          background: "var(--mw-surface)",
          display: "grid",
          gap: "0.65rem",
        }}
      >
        {pfx.layer}
        <figcaption style={{ fontWeight: 700, fontSize: "0.9rem" }}>
          {title}
        </figcaption>
        <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }}>
          {emptyMessage}
        </p>
      </figure>
    );
  }

  // SVG-based bar chart for proper accessibility
  const barHeight = 20;
  const chartHeight = Math.max(100, data.length * (barHeight + 8) + 60);
  const chartWidth = 400;
  const maxBarWidth = chartWidth - 100;
  const labelWidth = 80;
  
  return (
    <figure
      className={cn("mw-ui-chart mw-ui-bar-chart", className)}
      role="img"
      aria-label={title}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        overflow: "hidden",
        margin: 0,
        padding: "0.95rem",
        border: "1.5px solid var(--mw-border)",
        background: "var(--mw-surface)",
        display: "grid",
        gap: "0.65rem",
      }}
    >
      {pfx.layer}
      <figcaption style={{ fontWeight: 700, fontSize: "0.9rem" }}>
        {title}
      </figcaption>
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label={title}
        style={{ width: "100%", height: "auto", overflow: "visible" }}
      >
        <title>{title}</title>
        <defs>
          <filter id="bar-texture">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
            <feDisplacementMap in="SourceGraphic" scale="3" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        {data.map((item, index) => {
          const y = 35 + index * (barHeight + 8);
          const barWidth = item.value === 0 ? 0 : Math.max(2, (item.value / maxVal) * maxBarWidth);
          const formattedValue = formatter.format(item.value);
          return (
            <g key={item.label}>
              <rect
                key={item.label}
                className="mw-ui-chart-bar"
                x={labelWidth}
                y={y}
                width={barWidth}
                height={barHeight}
                fill="var(--mw-primary)"
                filter="url(#bar-texture)"
                rx="2"
              />
              <text
                x={labelWidth - 10}
                y={y + barHeight / 2 + 4}
                textAnchor="end"
                fontSize="12"
                fontFamily="var(--mw-font-sans)"
                fill="var(--mw-foreground)"
              >
                {item.label}
              </text>
              <text
                x={labelWidth + barWidth + 8}
                y={y + barHeight / 2 + 4}
                fontSize="12"
                fontFamily="var(--mw-font-mono)"
                fill="var(--mw-muted-foreground)"
              >
                {formattedValue}
              </text>
              <title>{`${item.label}: ${formattedValue}`}</title>
            </g>
          );
        })}
      </svg>
      <table className="sr-only" role="region" aria-label={`${title} chart data`} tabIndex={0}>
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.label}>
              <th scope="row">{item.label}</th>
              <td>{formatter.format(item.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export type LineChartSeries = {
  label: string;
  values: readonly number[];
};

export type LineChartProps = {
  title: string;
  labels: readonly string[];
  series: readonly LineChartSeries[];
  locale?: string;
  valueLabel?: string;
  renderValue?: (value: number) => string;
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
  fx?: PixelFxProp;
  className?: string;
};

const SERIES_COLORS = [
  "var(--mw-primary)",
  "var(--mw-cyan)",
  "var(--mw-yellow)",
  "var(--mw-violet)",
];

export function LineChart({
  title,
  labels,
  series,
  locale = "en-US",
  loading = false,
  error,
  emptyMessage = "No series points available.",
  fx = "auto",
  className = "",
  renderValue,
  valueLabel = "Value",
}: LineChartProps) {
  const formatter = new Intl.NumberFormat(locale);
  const allValues = series.flatMap((s) => s.values).filter(Number.isFinite);
  const maxValue = Math.max(0, ...allValues);
  const minValue = Math.min(0, ...allValues);
  const hasPoint = series.some((item) => item.values.some(Number.isFinite));
  const pfx = useComponentPixelFx({ kind: "chart", fx, placement: "background" });

  if (loading) {
    return (
      <figure
        className={cn("mw-ui-chart mw-ui-line-chart", className)}
        role="status"
        aria-busy="true"
        {...pfx.dataAttributes}
        style={{
          position: "relative",
          overflow: "hidden",
          margin: 0,
          padding: "0.95rem",
          border: "1.5px solid var(--mw-border)",
          background: "var(--mw-surface)",
          display: "grid",
          gap: "0.65rem",
        }}
      >
        {pfx.layer}
        <figcaption style={{ fontWeight: 700, fontSize: "0.9rem" }}>
          {title}
        </figcaption>
        <div style={{ fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }}>
          Loading line chart…
        </div>
      </figure>
    );
  }

  if (error) {
    return (
      <figure
        className={cn("mw-ui-chart mw-ui-line-chart", className)}
        {...pfx.dataAttributes}
        style={{
          position: "relative",
          overflow: "hidden",
          margin: 0,
          padding: "0.95rem",
          border: "1.5px solid var(--mw-border)",
          background: "var(--mw-surface)",
          display: "grid",
          gap: "0.65rem",
        }}
      >
        {pfx.layer}
        <figcaption style={{ fontWeight: 700, fontSize: "0.9rem" }}>
          {title}
        </figcaption>
        <div
          role="alert"
          style={{ fontSize: "0.82rem", color: "var(--mw-destructive)" }}
        >
          {error}
        </div>
      </figure>
    );
  }

  if (labels.length === 0 || !hasPoint) {
    return (
      <figure
        className={cn("mw-ui-chart mw-ui-line-chart", className)}
        {...pfx.dataAttributes}
        style={{
          position: "relative",
          overflow: "hidden",
          margin: 0,
          padding: "0.95rem",
          border: "1.5px solid var(--mw-border)",
          background: "var(--mw-surface)",
          display: "grid",
          gap: "0.65rem",
        }}
      >
        {pfx.layer}
        <figcaption style={{ fontWeight: 700, fontSize: "0.9rem" }}>
          {title}
        </figcaption>
        <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }}>
          {emptyMessage}
        </p>
      </figure>
    );
  }

  const width = Math.max(320, labels.length * 72);
  const height = 110;
  const step = labels.length > 1 ? (width - 24) / (labels.length - 1) : 0;
  const x = (index: number) => (labels.length === 1 ? 32 : 12 + index * step);
  const y = (value: number) => 96 - ((value - minValue) / Math.max(1, maxValue - minValue)) * 80;

  return (
    <figure
      className={cn("mw-ui-chart mw-ui-line-chart", className)}
      role="img"
      aria-label={title}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        overflow: "hidden",
        margin: 0,
        padding: "0.95rem",
        border: "1.5px solid var(--mw-border)",
        background: "var(--mw-surface)",
        display: "grid",
        gap: "0.65rem",
      }}
    >
      {pfx.layer}
      <figcaption style={{ fontWeight: 700, fontSize: "0.9rem" }}>
        {title}
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={title}
        style={{ width: "100%", height: "7rem", overflow: "visible" }}
      >
        <title>{title}</title>
        <line
          x1="12"
          y1="96"
          x2={12 + (labels.length <= 1 ? 0 : width - 24)}
          y2="96"
          stroke="var(--mw-border)"
          strokeWidth="1"
        />
        {series.map((s, sIndex) => {
          const color = SERIES_COLORS[sIndex % SERIES_COLORS.length];
          const points = s.values
            .map((v, i) => {
              if (!Number.isFinite(v)) return null;
              return `${x(i)},${y(v)}`;
            })
            .filter((p): p is string => p !== null)
            .join(" ");
          const pointTitles = s.values
            .map((v, i) => {
              if (!Number.isFinite(v)) return null;
              const formattedValue = renderValue ? renderValue(v) : formatter.format(v);
              return `${s.label}, ${labels[i]}: ${formattedValue}`;
            })
            .filter((p): p is string => p !== null);
          return (
            <g key={s.label}>
              <polyline
                fill="none"
                stroke={color}
                strokeWidth="2.5"
                points={points}
              />
              {pointTitles.map((t, i) => (
                <title key={i}>{t}</title>
              ))}
            </g>
          );
        })}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", fontSize: "0.75rem" }}>
        <span style={{ fontWeight: 700, alignSelf: "center", marginRight: "0.5rem" }}>Chart series</span>
        {series.map((s, i) => (
          <span
            key={s.label}
            style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
          >
            <span
              aria-hidden="true"
              style={{
                width: "0.65rem",
                height: "0.65rem",
                background: SERIES_COLORS[i % SERIES_COLORS.length],
                display: "inline-block",
              }}
            />
            {s.label}
          </span>
        ))}
      </div>
      <table className="sr-only" role="region" aria-label={`${title} chart data`} tabIndex={0}>
        <thead>
          <tr>
            <th scope="col">{valueLabel}</th>
            {labels.map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {series.map((s) => (
            <tr key={s.label}>
              <th scope="row">{s.label}</th>
              {s.values.map((v, i) => (
                <td key={i}>
                  {Number.isFinite(v) ? renderValue ? renderValue(v) : formatter.format(v) : "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}