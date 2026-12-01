import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Breadcrumbs,
  CharacterDisplay,
  CharacterReaction,
  Pagination,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@moonwitness/ui";

describe("Accordion", () => {
  it("expands a section on trigger click and collapses it again", async () => {
    const user = userEvent.setup();
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="wires">
          <AccordionTrigger>How are wires drawn?</AccordionTrigger>
          <AccordionContent>With an SVG stroke overlay.</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );

    const trigger = screen.getByRole("button", {
      name: "How are wires drawn?",
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText("With an SVG stroke overlay."),
    ).not.toBeInTheDocument();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("With an SVG stroke overlay.")).toBeVisible();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText("With an SVG stroke overlay."),
    ).not.toBeInTheDocument();
  });
});

describe("Tabs", () => {
  it("switches active panel and marks the selected trigger", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="ink">
        <TabsList aria-label="Ink modes">
          <TabsTrigger value="ink">Ink</TabsTrigger>
          <TabsTrigger value="halftone">Halftone</TabsTrigger>
        </TabsList>
        <TabsContent value="ink">Ink panel</TabsContent>
        <TabsContent value="halftone">Halftone panel</TabsContent>
      </Tabs>,
    );

    const inkTrigger = screen.getByRole("tab", { name: "Ink" });
    const halftoneTrigger = screen.getByRole("tab", { name: "Halftone" });
    expect(inkTrigger).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Ink panel")).toBeVisible();
    expect(screen.queryByText("Halftone panel")).not.toBeInTheDocument();

    await user.click(halftoneTrigger);
    expect(halftoneTrigger).toHaveAttribute("aria-selected", "true");
    expect(inkTrigger).toHaveAttribute("aria-selected", "false");
    expect(screen.getByText("Halftone panel")).toBeVisible();
  });
});

describe("Tooltip", () => {
  it("renders controlled content into a portal with the tooltip role", () => {
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Hover me</TooltipTrigger>
          <TooltipContent>Ink drying…</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    expect(
      screen.getByRole("tooltip", { name: "Ink drying…" }),
    ).toBeInTheDocument();
  });
});

describe("Sheet", () => {
  it("opens a dialog via trigger and closes through SheetClose", async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger>Open sheet</SheetTrigger>
        <SheetContent>
          <SheetTitle>Reader panel</SheetTitle>
          <SheetDescription>Marginalia for this page.</SheetDescription>
          <SheetClose>Close sheet</SheetClose>
        </SheetContent>
      </Sheet>,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open sheet" }));
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { name: "Reader panel" }),
    ).toBeInTheDocument();
    expect(within(dialog).getByText("Marginalia for this page.")).toBeVisible();

    await user.click(
      within(dialog).getByRole("button", { name: "Close sheet" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Pagination", () => {
  it("reports page selection, disables Previous on the first page, and clamps out-of-range pages", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const { rerender } = render(
      <Pagination page={1} pageCount={3} onPageChange={onPageChange} />,
    );

    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "3" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "2" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);

    rerender(
      <Pagination page={99} pageCount={3} onPageChange={onPageChange} />,
    );
    expect(screen.getByRole("button", { name: "3" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });
});

describe("Breadcrumbs", () => {
  it("renders links for intermediate crumbs, marks the current page, and sanitizes unsafe hrefs", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Evil", href: "javascript:alert(1)" },
          { label: "Field notes", href: "/notes" },
          { label: "Issue 12" },
        ]}
      />,
    );

    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    const home = within(nav).getByRole("link", { name: "Home" });
    expect(home).toHaveAttribute("href", "/");
    expect(
      within(nav).getByRole("link", { name: "Field notes" }),
    ).toHaveAttribute("href", "/notes");

    expect(within(nav).queryByRole("link", { name: "Evil" })).toBeNull();
    expect(within(nav).getByText("Evil")).toBeInTheDocument();

    const current = within(nav).getByText("Issue 12");
    expect(current).toHaveAttribute("aria-current", "page");
  });
});

describe("CharacterDisplay", () => {
  it("renders the sprite figure with the character id and sized image", () => {
    render(<CharacterDisplay characterId="kuro-signal" size="lg" />);
    const figure = document.querySelector(
      'figure[data-character-id="kuro-signal"]',
    );
    expect(figure).not.toBeNull();
    const img = within(figure as HTMLElement).getByRole("img");
    expect(img).toHaveAttribute("width", "140");
    expect(img).toHaveAttribute("height", "140");
  });
});

describe("CharacterReaction", () => {
  it("announces a spoken message as a status region and honors reduced motion", () => {
    render(
      <CharacterReaction
        characterId="vesper-ink"
        reducedMotion
        speaker="System"
        message="Level up"
      />,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("data-character-id", "vesper-ink");
    expect(status).toHaveAttribute("data-reduced-motion", "true");
    expect(status).toHaveTextContent("System: Level up");
  });
});
