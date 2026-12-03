'use client';
import {
  createContext,
  useContext,
  useState,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

const CommandContext = createContext<{
  query: string;
  setQuery: (q: string) => void;
  shouldFilter: boolean;
}>({ query: "", setQuery: () => {}, shouldFilter: true });

export function Command({
  className,
  defaultValue: _defaultValue,
  shouldFilter,
  fx = "auto",
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { defaultValue?: string; shouldFilter?: boolean; fx?: PixelFxProp }) {
  const [query, setQuery] = useState("");
  const pfx = useComponentPixelFx({
    kind: "command",
    fx,
    placement: "background",
  });
  return (
    <CommandContext.Provider value={{ query, setQuery, shouldFilter: shouldFilter !== false }}>
      <div
        data-slot="command"
        role="dialog"
        aria-label={props["aria-label"] ?? "Command menu"}
        className={cn("mw-ui-command", className)}
        {...pfx.dataAttributes}
        {...pfx.handlers}
        {...props}
      >
        {pfx.layer}
        {children}
      </div>
    </CommandContext.Provider>
  );
}

export function CommandInput({
  className,
  onChange,
  onValueChange,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { onValueChange?: (value: string) => void }) {
  const { query, setQuery } = useContext(CommandContext);
  return (
    <input
      type="search"
      value={query}
      onChange={(e) => {
        setQuery(e.target.value);
        onValueChange?.(e.target.value);
        onChange?.(e);
      }}
      data-slot="command-input"
      className={cn("mw-ui-input mw-ui-command-input", className)}
      {...props}
    />
  );
}

export function CommandList({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="command-list"
      role="listbox"
      aria-label={props["aria-label"] ?? "Command options"}
      tabIndex={0}
      className={cn("mw-ui-command-list", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CommandEmpty({ children }: { children?: ReactNode }) {
  const { query } = useContext(CommandContext);
  if (!query.trim()) return null;
  return <p data-slot="command-empty" className="mw-ui-command-empty">{children}</p>;
}

export function CommandGroup({
  heading,
  children,
}: {
  heading?: string;
  children?: ReactNode;
}) {
  return (
    <div data-slot="command-group" role="group" aria-label={heading} className="mw-ui-command-group">
      {heading ? <div className="mw-ui-dropdown-label">{heading}</div> : null}
      <div className="mw-ui-command-group-items">{children}</div>
    </div>
  );
}

export function CommandItem({
  onSelect,
  value,
  className,
  children,
  ...props
}: Omit<HTMLAttributes<HTMLButtonElement>, "onSelect"> & {
  onSelect?: (value: string) => void;
  value?: string;
}) {
  const { query, shouldFilter } = useContext(CommandContext);
  const text =
    typeof children === "string"
      ? children
      : Array.isArray(children)
        ? children.map((c) => (typeof c === "string" ? c : "")).join(" ")
        : "";
  if (shouldFilter && query.trim() && text && !text.toLowerCase().includes(query.trim().toLowerCase())) {
    return null;
  }
  return (
    <button
      type="button"
      role="option"
      data-slot="command-item"
      className={cn("mw-ui-dropdown-item mw-ui-command-item", className)}
      onClick={() => onSelect?.(value ?? "")}
      {...props}
    >
      {children}
    </button>
  );
}

export function CommandSeparator({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="command-separator"
      role="separator"
      className={cn("mw-ui-command-separator", className)}
      {...props}
    />
  );
}

export function CommandShortcut({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn("mw-ui-command-shortcut", className)}
      {...props}
    />
  );
}

export type CommandDialogProps = HTMLAttributes<HTMLDivElement> & {
  defaultValue?: string;
  shouldFilter?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  fx?: PixelFxProp;
};
export function CommandDialog({
  open: _open,
  onOpenChange: _onOpenChange,
  ...props
}: CommandDialogProps) {
  return <Command {...props} />;
}
