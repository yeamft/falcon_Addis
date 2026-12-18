import type { ReactNode } from "react";
import { Info } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Tooltip as UiTooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** Colony / Ant Design tokens used by the portal dashboards. */
export const VIZ = {
  primary: "#1677ff",
  /** Categorical order, validated for colour-blind separation. */
  series: ["#1677ff", "#f47230", "#00b894", "#f2a600"],
  empty: "var(--pc-border)",
  grid: "var(--pc-border-soft)",
  axis: "var(--pc-text-3)",
  text: "var(--pc-text)",
  surface: "var(--pc-surface)",
};

export interface Datum {
  label: string;
  value: number;
}

const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: VIZ.axis, fontSize: 12 },
} as const;

/* ------------------------------ containers ------------------------------ */

/** Ant-style card: 56px head with title and optional extra, padded body. */
export function Card({
  title,
  extra,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)]",
        className,
      )}
    >
      {(title || extra) && (
        <div className="flex min-h-14 items-center justify-between gap-3 border-b border-[var(--pc-border-soft)] px-6">
          <h2 className="text-base font-semibold">{title}</h2>
          {extra && <div className="text-sm">{extra}</div>}
        </div>
      )}
      <div className={cn("p-6", bodyClassName)}>{children}</div>
    </section>
  );
}

/** KPI card: label, headline number, a note line, then a 40px visual. */
export function StatCard({
  label,
  help,
  value,
  note,
  children,
}: {
  label: string;
  help: string;
  value: ReactNode;
  note: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)] p-5">
      <div className="mb-2 flex items-center justify-between gap-2 text-[13px] text-[var(--pc-text-2)]">
        <span>{label}</span>
        <UiTooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={`About ${label}`}
              className="text-[var(--pc-text-3)] hover:text-[var(--pc-text-2)]"
            >
              <Info className="h-3.5 w-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-60">{help}</TooltipContent>
        </UiTooltip>
      </div>
      <strong className="block text-2xl font-semibold tracking-[-0.02em] tabular-nums">
        {value}
      </strong>
      <div className="mt-1 text-xs text-[var(--pc-text-3)]">{note}</div>
      <div className="-mx-1 mt-3 flex h-10 items-end">{children}</div>
    </div>
  );
}

/** Ant "solid button" radio group. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex">
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "-ml-px h-8 border px-[15px] text-sm transition-colors first:ml-0",
              i === 0 && "rounded-l-md",
              i === options.length - 1 && "rounded-r-md",
              on
                ? "relative z-10 border-[#1677ff] bg-[#1677ff] text-white"
                : "border-[var(--pc-border)] bg-[var(--pc-surface)] text-[var(--pc-text)] hover:text-[#1677ff]",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------ tooltip ------------------------------ */

type TipProps = {
  active?: boolean;
  payload?: { payload?: Datum }[];
};

function makeTip(unit: string) {
  return function Tip({ active, payload }: TipProps) {
    const d = payload?.[0]?.payload;
    if (!active || !d) return null;
    return (
      <div className="rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)] px-3 py-2 text-xs shadow-[0_1px_2px_rgb(28_34_48/5%),0_6px_16px_-8px_rgb(28_34_48/14%)]">
        <p className="font-medium text-[var(--pc-text)]">{d.label}</p>
        <p className="mt-0.5 text-[var(--pc-text-2)]">
          <span className="font-semibold tabular-nums text-[var(--pc-text)]">{d.value}</span> {unit}
        </p>
      </div>
    );
  };
}

/* ------------------------------ mini visuals ------------------------------ */

/** Tiny column chart for a stat card (no axes; hover a column for its value). */
export function MiniColumns({ data, unit }: { data: Datum[]; unit: string }) {
  if (data.length === 0) return null;
  return (
    <ResponsiveContainer width="100%" height={40}>
      <BarChart data={data} margin={{ top: 2, right: 4, bottom: 0, left: 4 }} barCategoryGap={2}>
        <XAxis dataKey="label" hide />
        <Tooltip
          content={makeTip(unit)}
          cursor={{ fill: VIZ.grid }}
          allowEscapeViewBox={{ x: false, y: true }}
          wrapperStyle={{ zIndex: 20 }}
        />
        <Bar dataKey="value" fill={VIZ.primary} radius={[3, 3, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Thin progress meter (Ant Progress look). */
export function Meter({ percent, label }: { percent: number; label: string }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div className="mb-3 flex w-full items-center gap-3 px-1">
      <div
        className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--pc-hover)]"
        role="meter"
        aria-valuenow={p}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className="h-full rounded-full" style={{ width: `${p}%`, background: VIZ.primary }} />
      </div>
      <span className="text-xs tabular-nums text-[var(--pc-text-2)]">{p}%</span>
    </div>
  );
}

/* ------------------------------ main charts ------------------------------ */

/** Column chart with a dashed horizontal grid. */
export function ColumnChart({ data, unit }: { data: Datum[]; unit: string }) {
  const tilt = data.length > 6;
  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid stroke={VIZ.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            {...axisProps}
            interval={0}
            height={tilt ? 56 : 30}
            angle={tilt ? -30 : 0}
            textAnchor={tilt ? "end" : "middle"}
          />
          <YAxis allowDecimals={false} {...axisProps} />
          <Tooltip content={makeTip(unit)} cursor={{ fill: VIZ.grid }} />
          <Bar
            dataKey="value"
            fill={VIZ.primary}
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Horizontal bar chart with category labels on the left. */
export function HBarChart({ data, unit }: { data: Datum[]; unit: string }) {
  return (
    <div className="h-[288px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
          <CartesianGrid stroke={VIZ.grid} strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" allowDecimals={false} {...axisProps} />
          <YAxis type="category" dataKey="label" width={96} {...axisProps} />
          <Tooltip content={makeTip(unit)} cursor={{ fill: VIZ.grid }} />
          <Bar
            dataKey="value"
            fill={VIZ.primary}
            radius={[0, 4, 4, 0]}
            maxBarSize={22}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Donut with a centre total; the legend underneath carries every number. */
export function Donut({
  data,
  colors,
  centerLabel,
  unit,
}: {
  data: Datum[];
  colors: string[];
  centerLabel: string;
  unit: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const slices =
    total > 0
      ? data.map((d, i) => ({ ...d, color: colors[i] })).filter((d) => d.value > 0)
      : [{ label: "None yet", value: 1, color: VIZ.empty }];
  return (
    <div>
      <div className="relative h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={total > 0 ? makeTip(unit) : () => null} />
            <Pie
              data={slices}
              dataKey="value"
              nameKey="label"
              innerRadius={62}
              outerRadius={94}
              paddingAngle={slices.length > 1 ? 2 : 0}
              stroke="none"
              isAnimationActive={false}
            >
              {slices.map((d) => (
                <Cell key={d.label} fill={d.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-[var(--pc-text-3)]">{centerLabel}</span>
          <span className="text-2xl font-semibold tabular-nums">{total}</span>
        </div>
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: colors[i] }}
              aria-hidden
            />
            <span className="flex-1 truncate text-[var(--pc-text-2)]">{d.label}</span>
            <span className="font-medium tabular-nums">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
