import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SectionErrorBoundary } from "./SectionErrorBoundary.js";

describe("SectionErrorBoundary (ISS-0026)", () => {
  it("isolates a crashing section behind an alert and recovers on retry", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    let shouldThrow = true;

    function Flaky() {
      if (shouldThrow) {
        throw new Error("boom");
      }
      return <p>recovered section content</p>;
    }

    render(
      <SectionErrorBoundary sectionId="demo" sectionTitle="Demo section">
        <Flaky />
      </SectionErrorBoundary>,
    );

    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert.textContent).toContain("Demo section");
    expect(alert.textContent).toContain("Section error");

    shouldThrow = false;
    fireEvent.click(screen.getByRole("button", { name: /retry section/i }));

    expect(screen.getByText("recovered section content")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it("renders children untouched when nothing throws", () => {
    render(
      <SectionErrorBoundary sectionId="ok" sectionTitle="OK section">
        <p>healthy content</p>
      </SectionErrorBoundary>,
    );

    expect(screen.getByText("healthy content")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
