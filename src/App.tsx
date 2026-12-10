import { useCallback, useEffect, useState } from "react";
import { Deck } from "@/components/deck/Deck";

function readSlideFromUrl(): number {
  const params = new URLSearchParams(window.location.search);
  const raw = Number(params.get("slide") ?? "1");
  const parsed = Math.floor(raw);
  return Number.isFinite(parsed) && parsed > 1 ? parsed : 1;
}

export default function App() {
  const [slide, setSlide] = useState<number>(() => readSlideFromUrl());

  useEffect(() => {
    const onPopState = () => setSlide(readSlideFromUrl());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleChange = useCallback((index: number) => {
    const nextSlide = index + 1;
    setSlide(nextSlide);
    const url = new URL(window.location.href);
    if (nextSlide > 1) {
      url.searchParams.set("slide", String(nextSlide));
    } else {
      url.searchParams.delete("slide");
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  return <Deck index={slide - 1} onChange={handleChange} />;
}
