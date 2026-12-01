import crownYellow from "@moonwitness/assets/illustrations/allah-brand/allah-asset-crown-yellow.png";
import { Badge, Button } from "@moonwitness/ui";
import type { EmpireAppRoute } from "./empireDb.js";
import { useEmpireStore } from "./EmpireStoreContext.js";
import { PWAInstallButton } from "./usePwaInstall.js";

export interface EmpireShellHeaderProps {
  currentView: "world" | "community" | "admin";
  onNavigate: (route: EmpireAppRoute) => void;
}

export function EmpireShellHeader({
  currentView,
  onNavigate,
}: EmpireShellHeaderProps) {
  const {
    activeUser,
    isAdmin,
    locale,
    setLocale,
    t,
    unreadNotificationCount,
    openAuthDialog,
    openCommandPalette,
    openNotifications,
    signOut,
  } = useEmpireStore();

  return (
    <header className="empire-shell-header" data-testid="empire-shell-header">
      <a
        href="#portal"
        className="empire-shell-brand"
        onClick={(event) => {
          event.preventDefault();
          onNavigate({ view: "portal" });
        }}
      >
        <img src={crownYellow} alt="" className="empire-brand-crown" aria-hidden="true" />
        <span className="empire-brand-wordmark">A-L-L-A-H.COM</span>
      </a>

      <nav className="empire-shell-nav" aria-label="Empire workspace navigation">
        <button
          type="button"
          className="empire-shell-nav-btn"
          data-active="false"
          onClick={() => onNavigate({ view: "portal" })}
        >
          {t("nav.portal")}
        </button>
        <button
          type="button"
          className="empire-shell-nav-btn"
          data-active={currentView === "world" ? "true" : "false"}
          onClick={() => onNavigate({ view: "world", worldId: "moonwitness" })}
        >
          {t("nav.worlds")}
        </button>
        <button
          type="button"
          className="empire-shell-nav-btn"
          data-active={currentView === "community" ? "true" : "false"}
          onClick={() => onNavigate({ view: "community", tab: "feed" })}
        >
          {t("nav.community")}
        </button>
        <button
          type="button"
          className="empire-shell-nav-btn"
          data-active={currentView === "admin" ? "true" : "false"}
          onClick={() => onNavigate({ view: "admin", tab: "overview" })}
        >
          {t("nav.admin")}
        </button>
        <button
          type="button"
          className="empire-shell-nav-btn"
          data-active="false"
          onClick={() => onNavigate({ view: "docs", sectionId: "foundations" })}
        >
          {t("nav.docs")}
        </button>
      </nav>

      <div className="empire-shell-account">
        <button
          type="button"
          className="empire-shell-utility-btn"
          onClick={openCommandPalette}
          title={t("nav.searchPlaceholder")}
          data-testid="shell-cmd-btn"
        >
          <span>{t("nav.searchShortcut")}</span>
          <kbd className="empire-kbd">⌘K</kbd>
        </button>

        <button
          type="button"
          className="empire-shell-utility-btn"
          onClick={openNotifications}
          aria-label={t("nav.notifications")}
          data-testid="shell-notif-btn"
        >
          <span>{t("nav.notifications")}</span>
          {unreadNotificationCount > 0 && (
            <span className="empire-notif-count empire-tabular">
              {unreadNotificationCount}
            </span>
          )}
        </button>

        <button
          type="button"
          className="empire-shell-utility-btn"
          onClick={() => setLocale(locale === "en" ? "id" : "en")}
          aria-label="Toggle language EN/ID"
          data-testid="shell-locale-btn"
        >
          {locale.toUpperCase()}
        </button>

        <PWAInstallButton />

        {activeUser ? (
          <>
            <button
              type="button"
              className="empire-account-chip"
              onClick={() => onNavigate({ view: "community", tab: "profile" })}
              title="Open account profile"
            >
              <span className="empire-account-name">{activeUser.name}</span>
              <Badge
                size="sm"
                variant={isAdmin ? "magenta" : activeUser.role === "creator" ? "cyan" : "primary"}
              >
                {activeUser.role}
              </Badge>
            </button>
            <Button size="xs" variant="outline" onClick={signOut}>
              {t("nav.signOut")}
            </Button>
          </>
        ) : (
          <Button
            size="sm"
            onClick={() => openAuthDialog()}
            data-testid="shell-signin-btn"
          >
            {t("nav.signIn")}
          </Button>
        )}
      </div>
    </header>
  );
}
