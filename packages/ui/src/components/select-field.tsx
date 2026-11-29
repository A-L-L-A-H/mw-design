import { forwardRef, type SelectHTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface SelectFieldProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  fx?: PixelFxProp;
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  function SelectField({ className, fx = "auto", ...props }, ref) {
    const pfx = useComponentPixelFx({ kind: "select-field", fx });
    return (
      <select
        ref={ref}
        className={cn("mw-ui-select-field", className)}
        {...pfx.dataAttributes}
        {...props}
      />
    );
  },
);
