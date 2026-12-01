import {
  Button,
  EmptyState,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@moonwitness/ui";
import type { EmpireAppRoute } from "./empireDb.js";
import { useEmpireStore } from "./EmpireStoreContext.js";

export interface EmpireNotificationsDrawerProps {
  onNavigate: (route: EmpireAppRoute) => void;
}

export function EmpireNotificationsDrawer({
  onNavigate,
}: EmpireNotificationsDrawerProps) {
  const {
    activeUser,
    userNotifications,
    unreadNotificationCount,
    notificationsOpen,
    closeNotifications,
    markNotificationAsRead,
    markAllUserNotificationsRead,
    openAuthDialog,
    t,
  } = useEmpireStore();

  return (
    <Sheet
      open={notificationsOpen}
      onOpenChange={(open) => {
        if (!open) closeNotifications();
      }}
    >
      <SheetContent
        className="empire-notif-sheet"
        data-testid="empire-notifications-drawer"
        onPointerDownOutside={(event) => {
          event.preventDefault();
          closeNotifications();
        }}
        onFocusOutside={(event) => {
          event.preventDefault();
          closeNotifications();
        }}
      >
        <SheetHeader>
          <SheetTitle>
            {t("notif.title")} ({unreadNotificationCount} {t("notif.unread")})
          </SheetTitle>
          <SheetDescription>
            {activeUser
              ? `${activeUser.name} · ${activeUser.role}`
              : "Sign in to view account notifications."}
          </SheetDescription>
        </SheetHeader>

        {!activeUser ? (
          <EmptyState
            title="Sign in required"
            description="Sign in with any Empire account to receive discussion replies and moderation updates."
            action={
              <Button
                size="sm"
                onClick={() => {
                  closeNotifications();
                  openAuthDialog("Sign in to inspect your notifications.");
                }}
              >
                {t("nav.signIn")}
              </Button>
            }
          />
        ) : userNotifications.length === 0 ? (
          <EmptyState
            title={t("notif.emptyTitle")}
            description={t("notif.emptyBody")}
          />
        ) : (
          <div className="empire-notif-list">
            {unreadNotificationCount > 0 && (
              <div className="empire-notif-toolbar">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={markAllUserNotificationsRead}
                  data-testid="notif-mark-all-btn"
                >
                  {t("notif.markAllRead")}
                </Button>
              </div>
            )}
            {userNotifications.map((notif) => (
              <article
                key={notif.id}
                className="empire-notif-item"
                data-unread={notif.read ? "false" : "true"}
              >
                <div className="empire-notif-item-head">
                  <strong>{notif.title}</strong>
                  <span className="empire-meta-line">
                    {notif.type} · {new Date(notif.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="empire-muted-note">{notif.body}</p>
                <div className="empire-notif-item-actions">
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => {
                      markNotificationAsRead(notif.id);
                      closeNotifications();
                      onNavigate(notif.targetRoute);
                    }}
                  >
                    {t("notif.open")}
                  </Button>
                  {!notif.read && (
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => markNotificationAsRead(notif.id)}
                    >
                      Mark read
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
