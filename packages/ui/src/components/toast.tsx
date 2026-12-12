"use client";
import { Toaster, toast } from "sonner";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";

export { toast };

export function ToastHost({
  fx = "auto",
  theme,
}: { fx?: PixelFxProp; theme?: "light" | "dark" | "system" } = {}) {
  const pfx = useComponentPixelFx({ kind: "toast", fx });
  return (
    <div {...pfx.dataAttributes} style={{ display: "contents" }}>
      <div role="region" aria-label="Notifications">
        <Toaster
          position="bottom-right"
          richColors
          closeButton
          theme={theme ?? "system"}
        />
      </div>
    </div>
  );
}
