import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "@/App";

describe("App presentation", () => {
  it("renders the presentation deck at the first slide by default", () => {
    window.history.replaceState(null, "", "/");
    render(<App />);
    expect(screen.getByText(/Presentar \(F\)/i)).toBeInTheDocument();
    expect(screen.getByText(/^1\/\d+$/)).toBeInTheDocument();
  });

  it("reads the ?slide= query parameter when provided", () => {
    window.history.replaceState(null, "", "/?slide=3");
    render(<App />);
    expect(screen.getByText(/^3\/\d+$/)).toBeInTheDocument();
  });
});
