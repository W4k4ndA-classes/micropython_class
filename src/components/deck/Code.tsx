import type { ReactNode } from "react";

const TOKEN =
  /(#.*$)|("[^"]*"|'[^']*')|\b(from|import|def|while|for|in|if|else|elif|async|await|return|as|try|except|True|False|None|not|and|or|break)\b|\b(\d+(?:\.\d+)?)\b|\b(print|range|Pin|PWM|sleep|sleep_ms|network|socket|asyncio|machine|time|WLAN)\b/g;

function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of line.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push(line.slice(last, i));
    const cls = m[1]
      ? "text-slide-muted italic"
      : m[2]
        ? "text-slide-accent-2"
        : m[3]
          ? "text-slide-accent-3 font-semibold"
          : m[4]
            ? "text-slide-danger"
            : "text-slide-accent";
    out.push(
      <span key={k++} className={cls}>
        {m[0]}
      </span>,
    );
    last = i + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export function Code({
  code,
  title,
  active,
  className = "",
  size,
}: {
  code: string;
  title?: string;
  active?: number[];
  className?: string;
  size?: number;
}) {
  const lines = code.replace(/^\n/, "").replace(/\s+$/, "").split("\n");
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slide-line bg-slide-surface ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-slide-line bg-slide-surface-2 px-6 py-3">
        <span className="h-4 w-4 rounded-full bg-slide-danger" />
        <span className="h-4 w-4 rounded-full bg-slide-accent-2" />
        <span className="h-4 w-4 rounded-full bg-slide-accent" />
        {title && <span className="slide-chrome ml-3 font-code text-slide-muted">{title}</span>}
      </div>
      <pre
        className="slide-code px-6 py-4"
        style={size ? { fontSize: size, lineHeight: 1.45 } : undefined}
      >
        {lines.map((l, i) => (
          <div
            key={i}
            className={`-mx-6 px-6 transition-colors ${active?.includes(i + 1) ? "bg-slide-accent/15" : ""}`}
          >
            <span className="mr-5 inline-block w-8 select-none text-right text-slide-line">
              {i + 1}
            </span>
            {highlight(l)}
            {l === "" ? " " : null}
          </div>
        ))}
      </pre>
    </div>
  );
}
