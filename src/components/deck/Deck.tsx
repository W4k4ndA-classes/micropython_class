import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SLIDES } from "./slides";

export function ScaledSlide({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(Math.min(el.clientWidth / 1920, el.clientHeight / 1080));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden">
      <div
        className="absolute left-1/2 top-1/2 h-[1080px] w-[1920px] -ml-[960px] -mt-[540px]"
        style={{ transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}

export function Deck({ index, onChange }: { index: number; onChange: (i: number) => void }) {
  const total = SLIDES.length;
  const i = Math.min(Math.max(index, 0), total - 1);
  const [grid, setGrid] = useState(false);
  const [full, setFull] = useState(false);
  const touch = useRef<number | null>(null);
  const go = useCallback(
    (n: number) => onChange(Math.min(Math.max(n, 0), total - 1)),
    [onChange, total],
  );
  const cur = SLIDES[i] ?? SLIDES[0]!;
  const prev = useRef(i);
  const dir = i >= prev.current ? "next" : "prev";
  useEffect(() => {
    prev.current = i;
  }, [i]);

  useEffect(() => {
    document.title = `${i + 1}/${total} — ${cur.title}`;
  }, [i, total, cur.title]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        go(i + 1);
      } else if (["ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        go(i - 1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(total - 1);
      else if (e.key.toLowerCase() === "g") setGrid((g) => !g);
      else if (e.key.toLowerCase() === "f" || e.key === "F5") {
        e.preventDefault();
        toggleFull();
      } else if (e.key === "Escape") setGrid(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go, total]);

  useEffect(() => {
    const h = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  function toggleFull() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
  }

  const Current = cur.Component;
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slide-bg text-slide-fg">
      {!full && (
        <div className="flex items-center justify-between gap-4 border-b border-slide-line px-4 py-1.5 text-sm">
          <div className="min-w-0 truncate font-semibold">
            <span className="text-slide-accent">MicroPython</span> × ESP32
            <span className="ml-3 font-normal text-slide-muted">{cur.title}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setGrid((g) => !g)}
              className="rounded-md border border-slide-line px-3 py-1 hover:border-slide-accent"
            >
              Todas (G)
            </button>
            <button
              onClick={toggleFull}
              className="rounded-md bg-slide-accent px-3 py-1 font-semibold text-slide-bg"
            >
              Presentar (F)
            </button>
          </div>
        </div>
      )}
      <div
        className="relative min-h-0 flex-1"
        onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          const s = touch.current;
          const x = e.changedTouches[0]?.clientX;
          if (s !== null && x !== undefined && Math.abs(x - s) > 50) go(x < s ? i + 1 : i - 1);
          touch.current = null;
        }}
      >
        <ScaledSlide>
          <div key={i} className={`slide-anim slide-anim-${dir}`}>
            <Current />
          </div>
        </ScaledSlide>
        {grid && (
          <div className="absolute inset-0 z-10 overflow-auto bg-slide-bg/95 p-6">
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
              {SLIDES.map((s, k) => (
                <button
                  key={s.title}
                  onClick={() => {
                    go(k);
                    setGrid(false);
                  }}
                  className={`overflow-hidden rounded-lg border-2 text-left ${k === i ? "border-slide-accent" : "border-slide-line"}`}
                >
                  <div className="pointer-events-none aspect-video">
                    <ScaledSlide>
                      <s.Component />
                    </ScaledSlide>
                  </div>
                  <div className="bg-slide-surface px-3 py-2 text-sm">
                    <span className="mr-2 font-code text-slide-accent">{k + 1}</span>
                    {s.title}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div
        className={
          full
            ? "fixed bottom-2 left-1/2 z-20 flex w-[420px] -translate-x-1/2 items-center gap-3 rounded-full border border-slide-line/70 bg-slide-bg/80 px-4 py-1 opacity-30 backdrop-blur transition-opacity hover:opacity-100"
            : "flex items-center gap-4 border-t border-slide-line/60 px-4 py-1.5"
        }
      >
        <button
          aria-label="Diapositiva anterior"
          onClick={() => go(i - 1)}
          className="rounded-md px-2.5 py-0.5 text-base hover:bg-slide-surface"
        >
          ←
        </button>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slide-surface-2">
          <div
            className="h-full bg-slide-accent transition-all"
            style={{ width: `${((i + 1) / total) * 100}%` }}
          />
        </div>
        <span className="font-code text-xs text-slide-muted">
          {i + 1}/{total}
        </span>
        <button
          aria-label="Diapositiva siguiente"
          onClick={() => go(i + 1)}
          className="rounded-md px-2.5 py-0.5 text-base hover:bg-slide-surface"
        >
          →
        </button>
      </div>
    </div>
  );
}
