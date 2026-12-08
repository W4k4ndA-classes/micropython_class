import { createContext, useContext, useState, type CSSProperties, type ReactNode } from "react";

const SlideOverlayContext = createContext<HTMLDivElement | null>(null);

export function useSlideOverlay() {
  return useContext(SlideOverlayContext);
}

export const C = {
  accent: "var(--slide-accent)",
  amber: "var(--slide-accent-2)",
  cyan: "var(--slide-accent-3)",
  red: "var(--slide-danger)",
  muted: "var(--slide-muted)",
  line: "var(--slide-line)",
  fg: "var(--slide-fg)",
  surface: "var(--slide-surface)",
  surface2: "var(--slide-surface-2)",
  bg: "var(--slide-bg)",
  ledOff: "var(--slide-led-off)",
};

export function SlideLayout({
  children,
  kicker,
  title,
  n,
}: {
  children: ReactNode;
  kicker?: string;
  title?: ReactNode;
  n?: number;
}) {
  const [overlayHost, setOverlayHost] = useState<HTMLDivElement | null>(null);
  return (
    <SlideOverlayContext.Provider value={overlayHost}>
      <div className="slide-content">
        <div className="absolute inset-0 flex flex-col px-14 pb-12 pt-10">
          {(kicker || title) && (
            <header className="mb-7">
              {kicker && <div className="slide-kicker mb-3 text-slide-accent">{kicker}</div>}
              {title && <h2 className="slide-title">{title}</h2>}
            </header>
          )}
          <div className="relative min-h-0 flex-1">{children}</div>
        </div>
        {n !== undefined && (
          <div className="slide-chrome absolute bottom-4 right-14 font-code text-slide-muted">
            MicroPython × ESP32 · {String(n).padStart(2, "0")}
          </div>
        )}
        <div ref={setOverlayHost} className="pointer-events-none absolute inset-0 z-50" />
      </div>
    </SlideOverlayContext.Provider>
  );
}

export function Card({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`rounded-3xl border border-slide-line bg-slide-surface p-9 ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`slide-badge inline-flex items-center rounded-full border border-slide-line bg-slide-surface-2 px-5 py-2 font-code ${className}`}
    >
      {children}
    </span>
  );
}

export function SimButton({
  children,
  onClick,
  active,
}: {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`slide-caption rounded-2xl border-2 px-7 py-3 font-semibold transition-all ${
        active
          ? "border-slide-accent bg-slide-accent text-slide-bg"
          : "border-slide-line bg-slide-surface-2 text-slide-fg hover:border-slide-accent"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------- SVG circuit parts ---------- */
type PinDef = { label: string; y: number; color?: string };

export function Esp32({
  x,
  y,
  h = 420,
  pins,
  onboardLed,
}: {
  x: number;
  y: number;
  h?: number;
  pins: PinDef[];
  onboardLed?: boolean;
}) {
  const w = 230;
  return (
    <g>
      <rect x={x + 70} y={y - 34} width={90} height={40} rx={6} style={{ fill: C.line }} />
      <text x={x + 115} y={y - 8} textAnchor="middle" fontSize={16} style={{ fill: C.fg }}>
        USB
      </text>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={18}
        style={{ fill: C.surface2, stroke: C.line, strokeWidth: 3 }}
      />
      <rect
        x={x + 40}
        y={y + h - 110}
        width={150}
        height={90}
        rx={8}
        style={{ fill: C.bg, stroke: C.line }}
      />
      <text
        x={x + 115}
        y={y + h - 72}
        textAnchor="middle"
        fontSize={20}
        fontWeight={700}
        style={{ fill: C.fg }}
      >
        ESP32
      </text>
      <text x={x + 115} y={y + h - 44} textAnchor="middle" fontSize={15} style={{ fill: C.muted }}>
        DevKit V1
      </text>
      {onboardLed !== undefined && (
        <g>
          <circle
            cx={x + 40}
            cy={y + 40}
            r={12}
            style={{
              fill: onboardLed ? C.cyan : C.ledOff,
              filter: onboardLed ? "drop-shadow(0 0 12px var(--slide-accent-3))" : "none",
            }}
          />
          <text x={x + 62} y={y + 46} fontSize={16} style={{ fill: C.muted }}>
            LED GPIO2
          </text>
        </g>
      )}
      {pins.map((p) => (
        <g key={p.label}>
          <text
            x={x + w - 24}
            y={p.y + 6}
            textAnchor="end"
            fontSize={19}
            fontFamily="JetBrains Mono, monospace"
            style={{ fill: p.color ?? C.fg }}
          >
            {p.label}
          </text>
          <circle
            cx={x + w}
            cy={p.y}
            r={8}
            style={{ fill: p.color ?? C.fg, stroke: C.bg, strokeWidth: 2 }}
          />
        </g>
      ))}
    </g>
  );
}

export function Wire({
  pts,
  color,
  flow,
}: {
  pts: [number, number][];
  color: string;
  flow?: boolean;
}) {
  return (
    <polyline
      points={pts.map((p) => p.join(",")).join(" ")}
      className={flow ? "flow-line" : ""}
      style={{
        fill: "none",
        stroke: color,
        strokeWidth: 5,
        strokeLinejoin: "round",
        strokeLinecap: "round",
      }}
    />
  );
}

export function Resistor({
  x,
  y,
  label,
  vertical,
}: {
  x: number;
  y: number;
  label: string;
  vertical?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) ${vertical ? "rotate(90)" : ""}`}>
      <rect
        x={-34}
        y={-13}
        width={68}
        height={26}
        rx={10}
        style={{ fill: "oklch(0.75 0.06 70)", stroke: C.bg, strokeWidth: 2 }}
      />
      {[-18, -6, 6].map((dx, i) => (
        <rect
          key={i}
          x={dx}
          y={-13}
          width={6}
          height={26}
          style={{ fill: [C.red, C.red, "oklch(0.5 0.1 50)"][i] }}
        />
      ))}
      <text
        x={0}
        y={vertical ? 40 : -24}
        textAnchor="middle"
        fontSize={17}
        transform={vertical ? "rotate(-90 0 40) translate(30 -20)" : ""}
        style={{ fill: C.muted }}
      >
        {label}
      </text>
    </g>
  );
}

export function Led({
  x,
  y,
  on,
  color = C.red,
  label,
}: {
  x: number;
  y: number;
  on: boolean;
  color?: string;
  label?: string;
}) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={26}
        style={{
          fill: on ? color : C.ledOff,
          filter: on ? `drop-shadow(0 0 22px ${color})` : "none",
          transition: "fill .12s",
        }}
      />
      <path
        d={`M${x - 12} ${y - 10} L${x + 12} ${y} L${x - 12} ${y + 10} Z M${x + 12} ${y - 10} V${y + 10}`}
        style={{ fill: "none", stroke: C.bg, strokeWidth: 3 }}
      />
      {label && (
        <text x={x} y={y + 52} textAnchor="middle" fontSize={18} style={{ fill: C.muted }}>
          {label}
        </text>
      )}
    </g>
  );
}

export function Motor({
  x,
  y,
  angle = 0,
  label = "Motor DC",
}: {
  x: number;
  y: number;
  angle?: number;
  label?: string;
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={58} style={{ fill: C.surface2, stroke: C.amber, strokeWidth: 4 }} />
      <g transform={`rotate(${angle} ${x} ${y})`}>
        {[0, 120, 240].map((a) => (
          <path
            key={a}
            transform={`rotate(${a} ${x} ${y})`}
            d={`M${x} ${y} Q ${x + 18} ${y - 30} ${x} ${y - 48} Q ${x - 14} ${y - 26} ${x} ${y}`}
            style={{ fill: C.amber }}
          />
        ))}
        <circle cx={x} cy={y} r={8} style={{ fill: C.bg }} />
      </g>
      <text x={x} y={y + 90} textAnchor="middle" fontSize={20} style={{ fill: C.muted }}>
        {label}
      </text>
    </g>
  );
}

export function Module({
  x,
  y,
  w,
  h,
  title,
  sub,
  left = [],
  right = [],
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  left?: PinDef[];
  right?: PinDef[];
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={14}
        style={{ fill: "oklch(0.3 0.08 25)", stroke: C.red, strokeWidth: 3 }}
      />
      <text
        x={x + w / 2}
        y={y + h / 2 - 6}
        textAnchor="middle"
        fontSize={28}
        fontWeight={700}
        style={{ fill: C.fg }}
      >
        {title}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 24}
          textAnchor="middle"
          fontSize={16}
          style={{ fill: C.muted }}
        >
          {sub}
        </text>
      )}
      {left.map((p) => (
        <g key={p.label}>
          <circle cx={x} cy={p.y} r={8} style={{ fill: p.color ?? C.fg }} />
          <text
            x={x + 18}
            y={p.y + 6}
            fontSize={18}
            fontFamily="JetBrains Mono, monospace"
            style={{ fill: p.color ?? C.fg }}
          >
            {p.label}
          </text>
        </g>
      ))}
      {right.map((p) => (
        <g key={p.label}>
          <circle cx={x + w} cy={p.y} r={8} style={{ fill: p.color ?? C.fg }} />
          <text
            x={x + w - 18}
            y={p.y + 6}
            textAnchor="end"
            fontSize={18}
            fontFamily="JetBrains Mono, monospace"
            style={{ fill: p.color ?? C.fg }}
          >
            {p.label}
          </text>
        </g>
      ))}
    </g>
  );
}

export function Battery({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={120}
        height={70}
        rx={10}
        style={{ fill: C.surface2, stroke: C.amber, strokeWidth: 3 }}
      />
      <rect x={x + 120} y={y + 22} width={10} height={26} style={{ fill: C.amber }} />
      <text
        x={x + 60}
        y={y + 44}
        textAnchor="middle"
        fontSize={22}
        fontWeight={700}
        style={{ fill: C.amber }}
      >
        {label}
      </text>
    </g>
  );
}

export function Gnd({ x, y }: { x: number; y: number }) {
  return (
    <g style={{ stroke: C.muted, strokeWidth: 4 }}>
      <line x1={x - 22} y1={y} x2={x + 22} y2={y} />
      <line x1={x - 14} y1={y + 9} x2={x + 14} y2={y + 9} />
      <line x1={x - 6} y1={y + 18} x2={x + 6} y2={y + 18} />
    </g>
  );
}

export function Legend({ items }: { items: [string, string][] }) {
  return (
    <div className="flex flex-wrap gap-x-8 gap-y-3">
      {items.map(([c, l]) => (
        <div key={l} className="slide-caption flex items-center gap-3 text-slide-muted">
          <span className="h-2 w-10 rounded-full" style={{ background: c }} />
          {l}
        </div>
      ))}
    </div>
  );
}
