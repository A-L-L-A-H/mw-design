import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Catalog } from "./catalog.js";

describe("catalog disabled link", () => {
  afterEach(() => {
    window.location.hash = "";
    vi.restoreAllMocks();
  });

  it("renders a non-actionable disabled link with aria-disabled", async () => {
    window.location.hash = "#components";
    render(<Catalog />);

    const disabledLink = await screen.findByTestId(
      "disabled-button-link",
      {},
      { timeout: 10_000 },
    );
    expect(disabledLink).not.toHaveAttribute("href");
    expect(disabledLink).toHaveAttribute("aria-disabled", "true");
  });
});
