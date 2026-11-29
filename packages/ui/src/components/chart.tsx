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
  loading = false,
  error,
  emptyMessage = "No data available.",
  fx = "auto",
  className = "",
}: BarChartProps) {
  const formatter = new Intl.NumberFormat(locale);
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const pfx = useComponentPixelFx({ kind: "chart", fx, placement: "background" });

  return (
    <figure
      className={cn("mw-ui-chart mw-ui-bar-chart", className)}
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
      {loading ? (
        <div role="status" aria-busy="true" style={{ fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }}>
          Loading chart…
        </div>
      ) : error ? (
        <div role="alert" style={{ fontSize: "0.82rem", color: "var(--mw-destructive)" }}>
          {error}
        </div>
      ) : data.length === 0 ? (
        <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }}>
          {emptyMessage}
        </p>
      ) : (
        <>
          <div style={{ display: "grid", gap: "0.45rem" }} aria-hidden="true">
            {data.map((item) => {
              const pct = Math.max(2, Math.round((item.value / maxVal) * 100));
              return (
                <div
                  key={item.label}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "6.5rem 1fr auto",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontSize: "0.78rem",
                  }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                    {item.label}
                  </span>
                  <div
                    style={{
                      height: "0.85rem",
                      background: "var(--mw-surface-muted)",
                      border: "1px solid var(--mw-border)",
                    }}
                  >
                    <div
                      style={{
                        width: `${item.value === 0 ? 0 : pct}%`,
                        height: "100%",
                        background: "var(--mw-primary)",
                      }}
                    />
                  </div>
                  <span style={{ fontFamily: "var(--mw-font-mono)" }}>
                    {formatter.format(item.value)}
                  </span>
                </div>
              );
            })}
          </div>
          <table className="sr-only" aria-label={`${title} data table`}>
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col">{valueLabel}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.label}>
                  <td>{item.label}</td>
                  <td>{formatter.format(item.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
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
}: LineChartProps) {
  const formatter = new Intl.NumberFormat(locale);
  const allValues = series.flatMap((s) => s.values);
  const maxVal = Math.max(1, ...allValues);
  const pfx = useComponentPixelFx({ kind: "chart", fx, placement: "background" });

  return (
    <figure
      className={cn("mw-ui-chart mw-ui-line-chart", className)}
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
      {loading ? (
        <div role="status" aria-busy="true" style={{ fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }}>
          Loading line chart…
        </div>
      ) : error ? (
        <div role="alert" style={{ fontSize: "0.82rem", color: "var(--mw-destructive)" }}>
          {error}
        </div>
      ) : labels.length === 0 || series.length === 0 ? (
        <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }}>
          {emptyMessage}
        </p>
      ) : (
        <>
          <svg
            viewBox="0 0 260 110"
            role="img"
            aria-label={title}
            style={{ width: "100%", height: "7rem", overflow: "visible" }}
          >
            <line
              x1="12"
              y1="96"
              x2="248"
              y2="96"
              stroke="var(--mw-border)"
              strokeWidth="1"
            />
            {series.map((s, sIndex) => {
              const step =
                labels.length > 1 ? 236 / (labels.length - 1) : 0;
              const points = s.values
                .map((v, i) => {
                  const x = 12 + i * step;
                  const y = 96 - (v / maxVal) * 80;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(" ");
              const color = SERIES_COLORS[sIndex % SERIES_COLORS.length];
              return (
                <polyline
                  key={s.label}
                  fill="none"
                  stroke={color}
                  strokeWidth="2.5"
                  points={points}
                />
              );
            })}
          </svg>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", fontSize: "0.75rem" }}>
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
          <table className="sr-only" aria-label={`${title} data table`}>
            <thead>
              <tr>
                <th scope="col">Point</th>
                {series.map((s) => (
                  <th key={s.label} scope="col">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {labels.map((label, idx) => (
                <tr key={label}>
                  <td>{label}</td>
                  {series.map((s) => (
                    <td key={s.label}>
                      {formatter.format(s.values[idx] ?? 0)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </figure>
  );
}
