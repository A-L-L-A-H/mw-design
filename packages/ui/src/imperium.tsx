"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Button } from "./components/button.js";
import { Badge } from "./components/badge.js";
import { useReducedMotion } from "./lib/use-reduced-motion.js";
import { SearchLensIcon } from "./imperium-icons.js";
export { SearchLensIcon } from "./imperium-icons.js";
export type { SearchLensIconProps } from "./imperium-icons.js";
import { cn } from "./utils.js";
import type { PixelFxEffectId } from "./pixelfx-registry.js";

type FxProps = { fx?: PixelFxEffectId | "auto" | false };

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  FxProps & { variant?: "default" | "outline" | "ghost" | "magenta"; tone?: string };

export function DnaButton({ fx = "auto", variant = "default", className, ...props }: ButtonProps) {
  return (
    <Button
      data-tone={props.tone}
      fx={fx}
      variant={variant}
      className={cn("mw-ui-imp-dna-button", className)}
      {...props}
    />
  );
}

type BadgeProps = HTMLAttributes<HTMLSpanElement> & FxProps & { tone?: string };

export function DnaBadge({ fx = "auto", tone, className, ...props }: BadgeProps) {
  return (
    <Badge
      data-tone={tone}
      fx={fx}
      className={cn("mw-ui-imp-dna-badge", className)}
      {...props}
    />
  );
}

function Vector({
  className,
  label,
  viewBox,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { label?: string; viewBox: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <div
      className={cn("mw-ui-imp-vector", className)}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-labelledby={label ? titleId : undefined}
      {...props}
    >
      {label ? <span id={titleId} className="mw-ui-visually-hidden">{label}</span> : null}
      <svg viewBox={viewBox} width="100%" height="100%" aria-hidden="true" focusable="false">
        {children}
      </svg>
    </div>
  );
}

export function DnaChamber({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mw-ui-imp-chamber", className)} data-slot="dna-chamber" {...props} />;
}

export function DnaPortalArch({ className, label, ...props }: HTMLAttributes<HTMLDivElement> & { label?: string }) {
  return (
    <Vector className={cn("mw-ui-imp-portal-arch", className)} label={label} viewBox="0 0 120 160" {...props}>
      <path className="mw-ui-imp-portal-arch-frame" d="M12 156V62a48 48 0 0 1 96 0v94" />
      <path className="mw-ui-imp-portal-arch-inner" d="M28 156V64a32 32 0 0 1 64 0v92" />
    </Vector>
  );
}

export function SacredCornerBrackets({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <Vector className={cn("mw-ui-imp-corner-brackets", className)} viewBox="0 0 120 120" {...props}>
      <path className="mw-ui-imp-corner-bracket" d="M8 40V8h32M80 8h32v32M112 80v32H80M40 112H8V80" />
    </Vector>
  );
}

export function DiamondStarOrnament({ className, label, ...props }: HTMLAttributes<HTMLDivElement> & { label?: string }) {
  return (
    <Vector className={cn("mw-ui-imp-diamond-star", className)} label={label} viewBox="0 0 120 120" {...props}>
      <path className="mw-ui-imp-diamond-star-shape" d="M60 4 116 60 60 116 4 60Z" />
      <path className="mw-ui-imp-diamond-star-cross" d="M60 20v80M20 60h80" />
    </Vector>
  );
}

export function DoorPortalVector({ className, label, ...props }: HTMLAttributes<HTMLDivElement> & { label?: string }) {
  return (
    <Vector className={cn("mw-ui-imp-door-portal", className)} label={label} viewBox="0 0 120 160" {...props}>
      <path className="mw-ui-imp-door-portal-frame" d="M24 156V28a36 36 0 0 1 72 0v128Z" />
      <path className="mw-ui-imp-door-portal-seam" d="M60 28v128" />
      <circle className="mw-ui-imp-door-portal-handle" cx="50" cy="92" r="3" />
      <circle className="mw-ui-imp-door-portal-handle" cx="70" cy="92" r="3" />
    </Vector>
  );
}

export function GatewayWaveformVector({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <Vector className={cn("mw-ui-imp-gateway-waveform", className)} viewBox="0 0 160 48" {...props}>
      <path className="mw-ui-imp-gateway-waveform-line" d="M2 24h18l8-14 10 28 10-22 10 16 10-8 10 12 10-28 10 36 10-20 10 8h40" />
    </Vector>
  );
}

export function MeridianArcLines({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <Vector className={cn("mw-ui-imp-meridian-arcs", className)} viewBox="0 0 160 80" {...props}>
      <path className="mw-ui-imp-meridian-arc" d="M4 76A76 76 0 0 1 156 76" />
      <path className="mw-ui-imp-meridian-arc" d="M24 76A56 56 0 0 1 136 76" />
      <path className="mw-ui-imp-meridian-arc" d="M44 76A36 36 0 0 1 116 76" />
    </Vector>
  );
}

export interface MotionRevealProps extends HTMLAttributes<HTMLDivElement> {
  reveal?: "fade" | "rise";
  delayMs?: number;
  reduceMotion?: boolean;
  children?: ReactNode;
}

interface RevealContextValue {
  index: number;
  reduced: boolean;
  reveal: "fade" | "rise";
  delayMs: number;
}

const RevealContext = createContext<RevealContextValue | null>(null);

export function MotionReveal({
  reveal = "rise",
  delayMs = 80,
  reduceMotion,
  className,
  style,
  children,
  ...props
}: MotionRevealProps) {
  const systemReduced = useReducedMotion(reduceMotion);
  const context = useContext(RevealContext);
  const index = context ? context.index + 1 : 0;
  const reduced = context ? context.reduced || systemReduced : systemReduced;
  const revealMode = context?.reveal ?? reveal;
  const stagger = context?.delayMs ?? delayMs;
  const value = useMemo(
    () => ({ index, reduced, reveal: revealMode, delayMs: stagger }),
    [delayMs, index, reduced, revealMode, stagger],
  );

  return (
    <RevealContext.Provider value={value}>
      <div
        className={cn("mw-ui-imp-motion-reveal", className)}
        data-reveal={revealMode}
        data-reduced={reduced ? "true" : "false"}
        style={{
          animationDelay: reduced ? "0ms" : `${index * stagger}ms`,
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    </RevealContext.Provider>
  );
}

export interface DnaSearchFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  label?: string;
  onChange?: (value: string) => void;
  onValueChange?: (value: string) => void;
}

export function DnaSearchField({
  value,
  defaultValue = "",
  placeholder = "Searchâ€¦",
  label = "Search",
  onChange,
  onValueChange,
  className,
  ...props
}: DnaSearchFieldProps) {
  const inputId = useId();
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const update = useCallback(
    (next: string) => {
      if (value === undefined) setInternal(next);
      onChange?.(next);
      onValueChange?.(next);
    },
    [onChange, onValueChange, value],
  );

  return (
    <div className={cn("mw-ui-imp-search-field", className)} {...props}>
      <label className="mw-ui-visually-hidden" htmlFor={inputId}>{label}</label>
      <SearchLensIcon aria-hidden="true" />
      <input
        id={inputId}
        type="search"
        value={current}
        placeholder={placeholder}
        onChange={(event) => update(event.target.value)}
      />
    </div>
  );
}

export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
