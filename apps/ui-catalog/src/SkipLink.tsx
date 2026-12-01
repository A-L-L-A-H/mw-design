import type { ReactNode } from "react";

export interface SkipLinkProps {
  targetId: string;
  children: ReactNode;
}

/**
 * ISS-0042: skip links must not go through the hash router. A plain
 * `href="#id"` fires a hashchange, which `parseEmpireHash` reads as a route —
 * clicking "skip" would switch views instead of moving focus. This link
 * prevents the hash change and moves focus to the target, which must carry
 * `tabIndex={-1}` so it is programmatically focusable.
 */
export function SkipLink({ targetId, children }: SkipLinkProps) {
  return (
    <a
      className="skip-link"
      href={`#${targetId}`}
      onClick={(event) => {
        event.preventDefault();
        const target = document.getElementById(targetId);
        if (!target) return;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      }}
    >
      {children}
    </a>
  );
}
