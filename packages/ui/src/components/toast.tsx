import { Toaster, toast } from "sonner";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";

export { toast };

export function ToastHost({ fx = "auto" }: { fx?: PixelFxProp } = {}) {
  const pfx = useComponentPixelFx({ kind: "toast", fx });
  return (
    <div {...pfx.dataAttributes} style={{ display: "contents" }}>
      <Toaster position="bottom-right" richColors closeButton />
    </div>
  );
}
