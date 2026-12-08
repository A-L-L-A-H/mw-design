"use client";
import { Toaster, toast } from "sonner";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";

export { toast };

export function ToastHost({ fx = "auto", theme: _theme }: { fx?: PixelFxProp; theme?: string } = {}) {
  const pfx = useComponentPixelFx({ kind: "toast", fx });
  return (
    <div {...pfx.dataAttributes} style={{ display: "contents" }}>
      <Toaster position="bottom-right" richColors closeButton />
    </div>
  );
}
