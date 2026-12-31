"use client";

import {
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useState,
  type ButtonHTMLAttributes,
  type FocusEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { JaggedBorderSvg, PixelFxCanvas, usePixelFxBurst } from "../pixelfx.js";
import {
  resolveButtonPixelFxLifecycle,
  type ButtonFxMode,
  type EmpirePaletteId,
  type PixelFxProp,
} from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type ButtonVariant =
  | "default"
  | "magenta"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link"
  | "tab";

export type ButtonSize =
  | "xs"
  | "sm"
  | "default"
  | "lg"
  | "icon-xs"
  | "icon-sm"
  | "icon"
  | "icon-lg";

export type ButtonTreatment = "solid" | "brush" | "pixelfx";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  treatment?: ButtonTreatment;
  fx?: PixelFxProp;
  fxMode?: ButtonFxMode;
  fxPalette?: EmpirePaletteId;
  jagged?: boolean;
  loading?: boolean;
  asChild?: boolean;
}

const VARIANT_JAGGED_BORDER_TOKEN: Record<ButtonVariant, string> = {
  default: "var(--mw-yellow)",
  magenta: "var(--mw-magenta)",
  destructive: "var(--mw-destructive)",
  outline: "var(--mw-cyan)",
  secondary: "var(--mw-yellow)",
  ghost: "var(--mw-cyan)",
  link: "var(--mw-magenta)",
  tab: "var(--mw-cyan)",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "default",
      size = "default",
      treatment,
      fx = "auto",
      fxMode,
      fxPalette,
      jagged,
      loading = false,
      disabled = false,
      asChild = false,
      className,
      children,
      onClick,
      onMouseEnter,
      onMouseLeave,
      onMouseMove,
      onFocus,
      onBlur,
      type = "button",
      ...props
    },
    ref,
  ) {
    const [engaged, setEngaged] = useState(false);
    const burst = usePixelFxBurst();

    const isBlocked = Boolean(disabled || loading);
    // Tabs swap faces with state instead of carrying the loud primary face:
    // they run the solid treatment without ambient fx or jagged chrome.
    const isQuietVariant =
      variant === "ghost" || variant === "link" || variant === "tab";
    const effectiveTreatment: ButtonTreatment =
      treatment ?? (isQuietVariant ? "solid" : "pixelfx");
    const mergedClass = cn("mw-ui-button", className);
    const effectiveFxMode: ButtonFxMode =
      fxMode ??
      (effectiveTreatment === "pixelfx" && !isQuietVariant
        ? "living"
        : "reactive");
    const showJagged =
      jagged ?? (effectiveTreatment === "pixelfx" && !isQuietVariant);
    const lifecycle = resolveButtonPixelFxLifecycle(variant, fx, effectiveFxMode);
    const loadingPalette = fxPalette ?? lifecycle?.loading.paletteId;
    const loadingIndicator = loading ? (
      <>
        {lifecycle ? (
          <span className="mw-ui-button-fx-loading" aria-hidden="true">
            <PixelFxCanvas
              effectId={lifecycle.loading.effectId}
              paletteId={loadingPalette}
              layer={lifecycle.loading.layer}
              loop
              active={loading}
              speed={lifecycle.loading.speed}
              seed={lifecycle.loading.seed}
              lightK={lifecycle.loading.lightK}
              width={44}
              height={44}
              className="mw-ui-button-fx-loading-canvas"
            />
          </span>
        ) : null}
        <span className="mw-ui-button-spinner" aria-hidden="true" />
      </>
    ) : null;

    const handlePointerMove = useCallback(
      (event: MouseEvent<HTMLButtonElement>) => {
        if (!isBlocked) {
          const rect = event.currentTarget.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const px = Math.max(
              0,
              Math.min(100, ((event.clientX - rect.left) / rect.width) * 100),
            );
            const py = Math.max(
              0,
              Math.min(100, ((event.clientY - rect.top) / rect.height) * 100),
            );
            event.currentTarget.style.setProperty("--mw-btn-px", `${px.toFixed(1)}%`);
            event.currentTarget.style.setProperty("--mw-btn-py", `${py.toFixed(1)}%`);
          }
        }
        onMouseMove?.(event);
      },
      [isBlocked, onMouseMove],
    );

    if (asChild && isValidElement(children)) {
      const child = children as ReactElement<Record<string, unknown>>;
      const childClass = cn(
        mergedClass,
        typeof child.props.className === "string"
          ? child.props.className
          : undefined,
      );
      const existingClick = child.props.onClick as
        | ((e: MouseEvent) => void)
        | undefined;
      return cloneElement(child, {
        ...props,
        ...(loading
          ? {
              children: (
                <>
                  {loadingIndicator}
                  {child.props.children as ReactNode}
                </>
              ),
            }
          : {}),
        className: childClass,
        "data-variant": variant,
        "data-size": size,
        "data-treatment": effectiveTreatment,
        "data-fx": typeof fx === "string" ? fx : fx ? "auto" : undefined,
        "data-fx-mode": lifecycle ? effectiveFxMode : "none",
        "data-jagged": showJagged ? "true" : undefined,
        "data-pixelfx": lifecycle?.burst.effectId,
        "data-pixelfx-ready": lifecycle ? "true" : undefined,
        "data-loading": loading ? "true" : undefined,
        "aria-disabled": isBlocked ? "true" : undefined,
        "aria-busy": loading ? "true" : undefined,
        // Props merge onto the slotted child. Never stamp tabIndex here: a native
        // <a> cannot be disabled, and aria-disabled already conveys the blocked
        // state without silently removing the element from the tab order.
        // The child's own tabIndex survives the clone; an explicit tabIndex prop
        // passed by the caller wins because ...props is spread above.
        "data-slot": "button",
        onClick: (event: MouseEvent) => {
          if (isBlocked) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          existingClick?.(event);
          onClick?.(event as unknown as MouseEvent<HTMLButtonElement>);
        },
      });
    }

    const showAmbient =
      Boolean(lifecycle) && !isBlocked && effectiveFxMode === "living";
    const showHover =
      Boolean(lifecycle) &&
      !isBlocked &&
      engaged &&
      effectiveFxMode !== "burst";
    const showBurst = Boolean(lifecycle) && burst.active;

    const fxState = loading
      ? "loading"
      : disabled
        ? "disabled"
        : showBurst
          ? "burst"
          : engaged
            ? "engaged"
            : "idle";

    const ambientPalette = fxPalette ?? lifecycle?.ambient.paletteId;
    const hoverPalette = fxPalette ?? lifecycle?.hover.paletteId;
    const burstPalette = fxPalette ?? lifecycle?.burst.paletteId;

    return (
      <button
        ref={ref}
        type={type}
        className={mergedClass}
        data-treatment={effectiveTreatment}
        data-variant={variant}
        data-size={size}
        data-fx={typeof fx === "string" ? fx : fx ? "auto" : undefined}
        data-fx-mode={lifecycle ? effectiveFxMode : "none"}
        data-fx-state={fxState}
        data-fx-burst={showBurst ? "true" : "false"}
        data-jagged={showJagged ? "true" : undefined}
        data-pixelfx={lifecycle?.burst.effectId}
        data-pixelfx-ambient={showAmbient ? lifecycle?.ambient.effectId : undefined}
        data-pixelfx-ready={lifecycle ? "true" : undefined}
        data-loading={loading ? "true" : undefined}
        disabled={isBlocked}
        aria-busy={loading || undefined}
        onMouseEnter={(event: MouseEvent<HTMLButtonElement>) => {
          if (!isBlocked) setEngaged(true);
          onMouseEnter?.(event);
        }}
        onMouseLeave={(event: MouseEvent<HTMLButtonElement>) => {
          setEngaged(false);
          onMouseLeave?.(event);
        }}
        onMouseMove={handlePointerMove}
        onFocus={(event: FocusEvent<HTMLButtonElement>) => {
          if (!isBlocked) setEngaged(true);
          onFocus?.(event);
        }}
        onBlur={(event: FocusEvent<HTMLButtonElement>) => {
          setEngaged(false);
          onBlur?.(event);
        }}
        onClick={(event) => {
          if (isBlocked) {
            event.preventDefault();
            return;
          }
          if (lifecycle) {
            burst.trigger(event);
          }
          onClick?.(event);
        }}
        {...props}
      >
        {showJagged ? (
          <JaggedBorderSvg
            color={VARIANT_JAGGED_BORDER_TOKEN[variant]}
            className="mw-ui-button-jagged-svg"
          />
        ) : null}

        {showAmbient && lifecycle ? (
          <span className="mw-ui-button-fx-ambient" aria-hidden="true">
            <PixelFxCanvas
              effectId={lifecycle.ambient.effectId}
              paletteId={ambientPalette}
              layer={lifecycle.ambient.layer}
              loop
              active={showAmbient}
              speed={lifecycle.ambient.speed}
              seed={lifecycle.ambient.seed}
              lightK={lifecycle.ambient.lightK}
              width={144}
              height={52}
              className="mw-ui-button-fx-ambient-canvas"
            />
          </span>
        ) : null}

        {showHover && lifecycle ? (
          <span className="mw-ui-button-fx-hover" aria-hidden="true">
            <PixelFxCanvas
              effectId={lifecycle.hover.effectId}
              paletteId={hoverPalette}
              layer={lifecycle.hover.layer}
              loop
              active={showHover}
              speed={lifecycle.hover.speed}
              seed={lifecycle.hover.seed}
              lightK={lifecycle.hover.lightK}
              width={168}
              height={72}
              className="mw-ui-button-fx-canvas"
            />
          </span>
        ) : null}

        <span className="mw-ui-button-label">
          {loadingIndicator}
          {children}
        </span>

        {showBurst && lifecycle ? (
          <span className="mw-ui-button-fx" aria-hidden="true">
            <PixelFxCanvas
              effectId={lifecycle.burst.effectId}
              paletteId={burstPalette}
              layer={lifecycle.burst.layer}
              loop={false}
              active={burst.active}
              speed={lifecycle.burst.speed}
              seed={burst.triggerKey + 1}
              triggerKey={burst.triggerKey}
              lightK={lifecycle.burst.lightK}
              originXRatio={burst.originXRatio}
              originYRatio={burst.originYRatio}
              width={160}
              height={96}
              className="mw-ui-button-fx-canvas"
              onComplete={burst.handleComplete}
            />
          </span>
        ) : null}
      </button>
    );
  },
);
