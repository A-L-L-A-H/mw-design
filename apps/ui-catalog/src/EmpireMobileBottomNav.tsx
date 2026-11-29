import type { EmpireAppRoute } from "./empireDb.js";
import { useEmpireStore } from "./EmpireStoreContext.js";

export interface EmpireMobileBottomNavProps {
  activeView: EmpireAppRoute["view"];
  onNavigate: (route: EmpireAppRoute) => void;
}

export function EmpireMobileBottomNav({
  activeView,
  onNavigate,
}: EmpireMobileBottomNavProps) {
  const { openCommandPalette, t } = useEmpireStore();

  return (
    <nav
      className="empire-mobile-bottom-nav"
      aria-label="Mobile navigation"
      data-testid="empire-mobile-bottom-nav"
    >
      <button
        type="button"
        className="empire-mobile-tab"
        data-active={activeView === "portal" ? "true" : "false"}
        onClick={() => onNavigate({ view: "portal" })}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z" />
        </svg>
        <span>{t("nav.portal")}</span>
      </button>

      <button
        type="button"
        className="empire-mobile-tab"
        data-active={activeView === "world" ? "true" : "false"}
        onClick={() => onNavigate({ view: "world", worldId: "moonwitness" })}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18" />
        </svg>
        <span>{t("nav.worlds")}</span>
      </button>

      <button
        type="button"
        className="empire-mobile-tab"
        data-active={activeView === "community" ? "true" : "false"}
        onClick={() => onNavigate({ view: "community", tab: "feed" })}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M16 19v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 19v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
        <span>{t("nav.community")}</span>
      </button>

      <button
        type="button"
        className="empire-mobile-tab"
        data-active={activeView === "admin" ? "true" : "false"}
        onClick={() => onNavigate({ view: "admin", tab: "overview" })}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3 4 6.5v5.5c0 4.6 3.4 8.2 8 9 4.6-.8 8-4.4 8-9V6.5z" />
        </svg>
        <span>{t("nav.admin")}</span>
      </button>

      <button
        type="button"
        className="empire-mobile-tab"
        data-active="false"
        onClick={openCommandPalette}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span>{t("nav.searchShortcut")}</span>
      </button>
    </nav>
  );
}
