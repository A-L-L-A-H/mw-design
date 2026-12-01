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
}>({ query: "", setQuery: () => {} });

export function Command({
  className,
  defaultValue: _defaultValue,
  shouldFilter: _shouldFilter,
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
    <CommandContext.Provider value={{ query, setQuery }}>
      <div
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
      role="listbox"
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
  return <p className="mw-ui-command-empty">{children}</p>;
}

export function CommandGroup({
  heading,
  children,
}: {
  heading?: string;
  children?: ReactNode;
}) {
  return (
    <div role="group" aria-label={heading} className="mw-ui-command-group">
      {heading ? <div className="mw-ui-dropdown-label">{heading}</div> : null}
      <div className="mw-ui-command-group-items">{children}</div>
    </div>
  );
}

export function CommandItem({
  onSelect,
  value: _value,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLButtonElement> & { onSelect?: () => void; value?: string }) {
  const { query } = useContext(CommandContext);
  const text =
    typeof children === "string"
      ? children
      : Array.isArray(children)
        ? children.map((c) => (typeof c === "string" ? c : "")).join(" ")
        : "";
  if (query.trim() && text && !text.toLowerCase().includes(query.trim().toLowerCase())) {
    return null;
  }
  return (
    <button
      type="button"
      role="option"
      className={cn("mw-ui-dropdown-item mw-ui-command-item", className)}
      onClick={() => onSelect?.()}
      {...props}
    >
      {children}
    </button>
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
