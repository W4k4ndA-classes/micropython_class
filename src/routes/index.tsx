import { createFileRoute } from "@tanstack/react-router";
import { Deck } from "@/components/deck/Deck";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { slide?: number } => {
    const n = Math.floor(Number(s["slide"] ?? 1)) || 1;
    return n > 1 ? { slide: n } : {};
  },
  head: () => ({
    meta: [
      { title: "MicroPython + ESP32 — Presentación interactiva" },
      {
        name: "description",
        content: "Qué es MicroPython, instalación en ESP32 y ejercicios con LEDs, motores y WiFi.",
      },
      { property: "og:title", content: "MicroPython + ESP32 — Presentación interactiva" },
      {
        property: "og:description",
        content: "Qué es MicroPython, instalación en ESP32 y ejercicios con LEDs, motores y WiFi.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const slide = Route.useSearch().slide ?? 1;
  const navigate = Route.useNavigate();
  return (
    <Deck
      index={slide - 1}
      onChange={(i) => void navigate({ to: ".", search: { slide: i + 1 }, replace: true })}
    />
  );
}
