import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toast } from "@moonwitness/ui/components/toast";
import { Catalog } from "./catalog.js";

describe("catalog toast host (ISS-0039)", () => {
  afterEach(() => {
    toast.dismiss();
    window.location.hash = "";
    vi.restoreAllMocks();
  });

  it("mounts one global host in the docs view and surfaces fired toasts", async () => {
    // Ensure hash is set before component renders so initial state picks it up
    window.location.hash = "#foundations";

    render(<Catalog />);

    // Catalog mounts behind a lazy provider, so allow slow CI runners to resolve it.
    await screen.findByRole("heading", { name: "Foundations" }, { timeout: 10_000 });

    toast.success("Docs toast probe");
    expect(
      await screen.findByText("Docs toast probe", {}, { timeout: 10_000 }),
    ).toBeInTheDocument();

    // Sonner only renders its <ol data-sonner-toaster> while a toast is live.
    // Exactly one means the single global shell host caught the toast; a
    // second host (the old demo-local one) would duplicate it.
    expect(document.querySelectorAll("[data-sonner-toaster]")).toHaveLength(1);
  });
});
