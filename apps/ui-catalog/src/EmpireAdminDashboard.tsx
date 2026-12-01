import { useMemo, useState, type FormEvent } from "react";
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Input,
  Label,
  MetricTile,
  Panel,
  SelectField,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  Toolbar,
} from "@moonwitness/ui";
import {
  exportAuditLogsCsv,
  exportWorldMetricsCsv,
  type EmpireAppRoute,
  type EmpireRole,
  type WorldOperationalStatus,
} from "./empireDb.js";
import { useEmpireStore } from "./EmpireStoreContext.js";
import { EmpireShellHeader } from "./EmpireShellHeader.js";
import { SkipLink } from "./SkipLink.js";
import {
  requestModerationTriage,
  type AiTriageResult,
} from "./EmpireAiClient.js";

export type AdminTabId =
  | "overview"
  | "analytics"
  | "users"
  | "worlds"
  | "moderation"
  | "audit";

export interface EmpireAdminDashboardProps {
  initialTab?: AdminTabId;
  onNavigate: (route: EmpireAppRoute) => void;
}

const ADMIN_NAV_ITEMS: readonly { id: AdminTabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "analytics", label: "Analytics & Insights" },
  { id: "users", label: "Users & Roles" },
  { id: "worlds", label: "9 Worlds Manager" },
  { id: "moderation", label: "Moderation Queue" },
  { id: "audit", label: "Audit & Backup" },
];

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function EmpireAdminDashboard({
  initialTab = "overview",
  onNavigate,
}: EmpireAdminDashboardProps) {
  const {
    db,
    activeUser,
    isAdmin,
    stats,
    analytics,
    locale,
    t,
    openAuthDialog,
    signInDemoRole,
    updateUserAsAdmin,
    createUserAsAdmin,
    updateWorldAsAdmin,
    resolveModerationAsAdmin,
    exportDatabaseSnapshot,
    importDatabaseSnapshot,
    resetDemoDatabase,
  } = useEmpireStore();

  const [activeTab, setActiveTab] = useState<AdminTabId>(initialTab);

  // User management state
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<string>("all");
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<EmpireRole>("member");
  const [userFormError, setUserFormError] = useState<string | null>(null);

  // Worlds editor drafts
  const [worldDrafts, setWorldDrafts] = useState<
    Record<string, { status: WorldOperationalStatus; tagline: string }>
  >({});

  // Moderation & AI Triage state
  const [modFilter, setModFilter] = useState<"pending" | "resolved">("pending");
  const [modNotes, setModNotes] = useState<Record<string, string>>({});
  const [triageLoadingId, setTriageLoadingId] = useState<string | null>(null);
  const [triageResults, setTriageResults] = useState<Record<string, AiTriageResult>>({});
  const [triageErrors, setTriageErrors] = useState<Record<string, string>>({});

  // Snapshot & Backup state
  const [showSnapshot, setShowSnapshot] = useState(false);
  const [importDraft, setImportDraft] = useState("");
  const [importError, setImportError] = useState<string | null>(null);

  async function handleRunAiTriage(ticket: (typeof db.moderationQueue)[number]) {
    setTriageLoadingId(ticket.id);
    setTriageErrors((prev) => {
      const next = { ...prev };
      delete next[ticket.id];
      return next;
    });
    const res = await requestModerationTriage({
      targetTitle: ticket.targetTitle,
      sourceType: ticket.sourceType,
      worldName: ticket.worldId,
      reason: ticket.reason,
      locale,
    });
    setTriageLoadingId(null);
    if (!res.ok) {
      setTriageErrors((prev) => ({ ...prev, [ticket.id]: res.error }));
      return;
    }
    setTriageResults((prev) => ({ ...prev, [ticket.id]: res.data }));
  }

  function handleImportSnapshot() {
    setImportError(null);
    const res = importDatabaseSnapshot(importDraft);
    if (!res.ok) {
      setImportError(res.error ?? "Snapshot validation failed.");
      return;
    }
    setImportDraft("");
  }

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return db.users.filter((u) => {
      if (userRoleFilter !== "all" && u.role !== userRoleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.handle.toLowerCase().includes(q)
      );
    });
  }, [db.users, userSearch, userRoleFilter]);

  const filteredTickets = useMemo(
    () =>
      db.moderationQueue.filter((t) =>
        modFilter === "pending"
          ? t.status === "pending"
          : t.status !== "pending",
      ),
    [db.moderationQueue, modFilter],
  );

  function handleAddUser(event: FormEvent) {
    event.preventDefault();
    setUserFormError(null);
    const res = createUserAsAdmin({
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
    });
    if (!res.ok) {
      setUserFormError(res.error ?? "Unable to create user.");
      return;
    }
    setNewUserName("");
    setNewUserEmail("");
  }

  return (
    <div className="empire-app-page" data-testid="empire-admin-dashboard">
      <SkipLink targetId="admin-main">Skip to main content</SkipLink>
      <EmpireShellHeader currentView="admin" onNavigate={onNavigate} />

      {!isAdmin ? (
        <main id="admin-main" tabIndex={-1} className="empire-app-container empire-admin-gate">
          <EmptyState
            title="Administrator Access Required"
            description={
              activeUser
                ? `You are signed in as ${activeUser.name} (${activeUser.role}). Only Super Admin accounts can modify users, manage the 9 Worlds, and resolve moderation tickets.`
                : "Sign in with the Super Admin demo account to access the Empire Operations Console."
            }
            action={
              <div className="empire-action-row">
                <Button
                  variant="magenta"
                  data-testid="admin-quick-login-btn"
                  onClick={() => signInDemoRole("admin")}
                >
                  Sign In as Super Admin Demo
                </Button>
                <Button variant="outline" onClick={() => openAuthDialog()}>
                  Open Sign In Dialog
                </Button>
              </div>
            }
          />
        </main>
      ) : (
        <div className="empire-admin-shell">
          <aside className="empire-admin-sidebar" aria-label="Admin console navigation">
            <div className="empire-admin-sidebar-head">
              <span className="empire-admin-kicker">OPERATIONS CONSOLE</span>
              <strong>{activeUser?.name}</strong>
              <span className="empire-muted-note">{activeUser?.email}</span>
            </div>

            <nav className="empire-admin-nav">
              {ADMIN_NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="empire-admin-nav-btn"
                  data-active={activeTab === item.id ? "true" : "false"}
                  data-testid={`admin-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <span>{item.label}</span>
                  {item.id === "moderation" && stats.pendingModeration > 0 ? (
                    <Badge size="sm" variant="magenta">
                      {stats.pendingModeration}
                    </Badge>
                  ) : null}
                </button>
              ))}
            </nav>

            <div className="empire-admin-sidebar-foot">
              <Button
                size="xs"
                variant="outline"
                onClick={() => onNavigate({ view: "docs", sectionId: "foundations" })}
              >
                Open UI DOCS
              </Button>
              <Button
                size="xs"
                variant="destructive"
                onClick={resetDemoDatabase}
              >
                Reset Demo DB
              </Button>
            </div>
          </aside>

          <main id="admin-main" tabIndex={-1} className="empire-admin-main">
            <div className="empire-admin-topbar">
              <div className="empire-meta-row">
                <span>Admin</span>
                <span aria-hidden="true">/</span>
                <span>
                  {ADMIN_NAV_ITEMS.find((i) => i.id === activeTab)?.label}
                </span>
              </div>
              <div className="empire-action-row">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => onNavigate({ view: "portal" })}
                >
                  View Portal
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => onNavigate({ view: "community", tab: "feed" })}
                >
                  View Community
                </Button>
              </div>
            </div>

            {/* ANALYTICS & INSIGHTS (MW10) */}
            {activeTab === "analytics" ? (
              <div className="empire-admin-section" data-testid="admin-analytics-tab">
                <div className="empire-kpi-grid">
                  <MetricTile
                    label="Moderation SLA Rate"
                    value={`${analytics.moderation.resolutionRatePercent}%`}
                    detail={`${analytics.moderation.approved} approved · ${analytics.moderation.removed} removed`}
                  />
                  <MetricTile
                    label="Pending Queue"
                    value={String(analytics.moderation.pending)}
                    detail={`Out of ${analytics.moderation.total} total tickets`}
                  />
                  <MetricTile
                    label="Total World Votes"
                    value={String(
                      analytics.worlds.reduce((sum, w) => sum + w.totalVotes, 0),
                    )}
                    detail="Computed live across 9 Worlds"
                  />
                  <MetricTile
                    label="Top Citizen XP"
                    value={`${analytics.topCitizens[0]?.xp ?? 0} XP`}
                    detail={analytics.topCitizens[0]?.name ?? "No citizens"}
                  />
                </div>

                <Panel
                  title="9 Worlds Activity & Content Distribution"
                  description="Computed directly from Local Engine v2 entries, posts, and member counts."
                >
                  <div className="empire-analytics-bars">
                    {analytics.worlds.map((row) => {
                      const maxMembers = Math.max(
                        1,
                        ...analytics.worlds.map((w) => w.members),
                      );
                      const pct = Math.max(8, Math.round((row.members / maxMembers) * 100));
                      return (
                        <div key={row.worldId} className="empire-bar-row">
                          <div className="empire-bar-label">
                            <strong>
                              {row.num} {row.name}
                            </strong>
                            <span className="empire-meta-line empire-tabular">
                              {row.members.toLocaleString()} members · {row.items} entries · {row.posts} posts
                            </span>
                          </div>
                          <div className="empire-bar-track">
                            <div
                              className="empire-bar-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="empire-action-row">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        downloadTextFile(
                          `empire-world-metrics-${Date.now()}.csv`,
                          exportWorldMetricsCsv(db),
                          "text/csv;charset=utf-8",
                        )
                      }
                      data-testid="export-metrics-csv-btn"
                    >
                      {t("admin.exportAnalyticsCsv")}
                    </Button>
                  </div>
                </Panel>

                <div className="empire-admin-two-col">
                  <Panel
                    title="Role Distribution"
                    description="Active account distribution across Super Admin, World Creator, and Explorer."
                  >
                    <div className="empire-analytics-bars">
                      {analytics.roles.map((r) => (
                        <div key={r.role} className="empire-bar-row">
                          <div className="empire-bar-label">
                            <strong>{r.role}</strong>
                            <span className="empire-meta-line empire-tabular">
                              {r.count} accounts ({r.percent}%)
                            </span>
                          </div>
                          <div className="empire-bar-track">
                            <div
                              className="empire-bar-fill"
                              style={{ width: `${Math.max(6, r.percent)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </Panel>

                  <Panel
                    title="Citizen XP Leaderboard (World 05 Sync)"
                    description="Top citizens ranked by RockSoul DX quest completions."
                  >
                    <Table density="compact">
                      <TableHead>
                        <TableRow>
                          <TableHeader>Citizen</TableHeader>
                          <TableHeader>Role</TableHeader>
                          <TableHeader>Level</TableHeader>
                          <TableHeader>XP</TableHeader>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {analytics.topCitizens.map((c) => (
                          <TableRow key={c.userId}>
                            <TableCell>{c.name}</TableCell>
                            <TableCell>{c.role}</TableCell>
                            <TableCell className="empire-tabular">Lv.{c.level}</TableCell>
                            <TableCell className="empire-tabular">{c.xp} XP</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Panel>
                </div>
              </div>
            ) : null}

            {/* OVERVIEW */}
            {activeTab === "overview" ? (
              <div className="empire-admin-section">
                <div className="empire-kpi-grid">
                  <MetricTile
                    label="Total Users"
                    value={String(stats.totalUsers)}
                    detail={`${stats.activeUsers} active accounts`}
                  />
                  <MetricTile
                    label="Operational Worlds"
                    value={`${stats.liveWorlds}/9`}
                    detail={`${stats.featuredWorlds} featured · ${stats.totalWorldItems} entries`}
                  />
                  <MetricTile
                    label="Community Posts"
                    value={String(stats.publishedPosts)}
                    detail={`${stats.totalComments} threaded replies`}
                  />
                  <MetricTile
                    label="Pending Moderation"
                    value={String(stats.pendingModeration)}
                    detail={
                      stats.pendingModeration > 0
                        ? "Requires admin review"
                        : "Queue completely clear"
                    }
                  />
                </div>

                <div className="empire-admin-two-col">
                  <Panel
                    title="Pending Moderation Queue"
                    description="Flagged community posts and World 09 civic reports awaiting resolution."
                  >
                    {db.moderationQueue.filter((t) => t.status === "pending").length > 0 ? (
                      <div className="empire-post-stack">
                        {db.moderationQueue
                          .filter((t) => t.status === "pending")
                          .map((ticket) => (
                            <div key={ticket.id} className="empire-bookmark-row">
                              <div>
                                <strong>{ticket.targetTitle}</strong>
                                <div className="empire-meta-row">
                                  <span>{ticket.sourceType}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>Reported by {ticket.reporterName}</span>
                                </div>
                              </div>
                              <Button
                                size="xs"
                                variant="magenta"
                                onClick={() => setActiveTab("moderation")}
                              >
                                Review
                              </Button>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p className="empire-muted-note">
                        All moderation tickets have been reviewed.
                      </p>
                    )}
                  </Panel>

                  <Panel
                    title="Recent Audit Activity"
                    description="Immutable operational log of admin actions."
                  >
                    <div className="empire-post-stack">
                      {db.auditLogs.slice(0, 5).map((log) => (
                        <div key={log.id} className="empire-audit-mini-row">
                          <div className="empire-meta-row">
                            <strong>{log.action}</strong>
                            <span aria-hidden="true">·</span>
                            <span>{log.actorName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="empire-tabular">
                              {new Date(log.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="empire-muted-note">
                            {log.target} — {log.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Panel>
                </div>
              </div>
            ) : null}

            {/* USERS & ROLES */}
            {activeTab === "users" ? (
              <div className="empire-admin-section">
                <Panel
                  title="Provision Demo User"
                  description="Adds a new account immediately to the local Fake DB (default password: empire123)."
                >
                  {userFormError ? (
                    <Alert variant="destructive" title="Unable to create user">
                      {userFormError}
                    </Alert>
                  ) : null}
                  <form className="empire-admin-inline-form" onSubmit={handleAddUser} noValidate>
                    <div className="empire-form-field">
                      <Label htmlFor="adm-usr-name">Display Name</Label>
                      <Input
                        id="adm-usr-name"
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        placeholder="e.g. Layla Curator"
                        required
                      />
                    </div>
                    <div className="empire-form-field">
                      <Label htmlFor="adm-usr-email">Email</Label>
                      <Input
                        id="adm-usr-email"
                        type="email"
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="layla@a-l-l-a-h.com"
                        required
                      />
                    </div>
                    <div className="empire-form-field">
                      <Label htmlFor="adm-usr-role">Role</Label>
                      <SelectField
                        id="adm-usr-role"
                        value={newUserRole}
                        onChange={(e) =>
                          setNewUserRole(e.target.value as EmpireRole)
                        }
                      >
                        <option value="member">Community Explorer</option>
                        <option value="creator">World Creator</option>
                        <option value="admin">Super Admin</option>
                      </SelectField>
                    </div>
                    <div className="empire-admin-form-btn">
                      <Button type="submit" data-testid="admin-create-user-submit">
                        Create User
                      </Button>
                    </div>
                  </form>
                </Panel>

                <Toolbar
                  filters={
                    <div className="empire-filter-bar" role="group" aria-label="Filter users by role">
                      {(["all", "admin", "creator", "member"] as const).map(
                        (role) => (
                          <button
                            key={role}
                            type="button"
                            className="empire-filter-btn"
                            data-active={userRoleFilter === role ? "true" : "false"}
                            onClick={() => setUserRoleFilter(role)}
                          >
                            {role === "all" ? "All Roles" : role}
                          </button>
                        ),
                      )}
                    </div>
                  }
                  actions={
                    <Input
                      type="search"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search users..."
                      aria-label="Search users"
                      className="empire-toolbar-search"
                    />
                  }
                />

                <Table density="compact">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Worlds</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <strong>{u.name}</strong>
                          <div className="empire-muted-note">{u.handle}</div>
                        </TableCell>
                        <TableCell className="empire-tabular">{u.email}</TableCell>
                        <TableCell>
                          <SelectField
                            aria-label={`Role for ${u.name}`}
                            value={u.role}
                            onChange={(e) =>
                              updateUserAsAdmin(u.id, {
                                role: e.target.value as EmpireRole,
                              })
                            }
                          >
                            <option value="admin">admin</option>
                            <option value="creator">creator</option>
                            <option value="member">member</option>
                          </SelectField>
                        </TableCell>
                        <TableCell>
                          <Badge
                            size="sm"
                            variant={u.status === "active" ? "success" : "destructive"}
                          >
                            {u.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="empire-tabular">
                          {u.joinedWorldIds.length}/9
                        </TableCell>
                        <TableCell>
                          <Button
                            size="xs"
                            variant={u.status === "active" ? "outline" : "default"}
                            disabled={u.id === activeUser?.id}
                            onClick={() =>
                              updateUserAsAdmin(u.id, {
                                status:
                                  u.status === "active" ? "suspended" : "active",
                              })
                            }
                          >
                            {u.status === "active" ? "Suspend" : "Activate"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : null}

            {/* 9 WORLDS MANAGER */}
            {activeTab === "worlds" ? (
              <div className="empire-admin-section">
                <Panel
                  title="Manage the Nine Worlds"
                  description="Updates to operational status or taglines sync live across the Portal and every World Workspace."
                >
                  <div className="empire-worlds-admin-list">
                    {db.worlds.map((world) => {
                      const draft = worldDrafts[world.id] ?? {
                        status: world.status,
                        tagline: world.tagline,
                      };
                      const itemCount = db.worldItems.filter(
                        (i) => i.worldId === world.id && i.status === "published",
                      ).length;

                      return (
                        <div key={world.id} className="empire-world-admin-row">
                          <div className="empire-world-admin-meta">
                            <div className="empire-meta-row">
                              <strong className="empire-tabular">
                                {world.num} {world.name}
                              </strong>
                              <span aria-hidden="true">·</span>
                              <span className="empire-tabular">
                                {world.memberCount.toLocaleString()} members
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="empire-tabular">{itemCount} entries</span>
                            </div>
                            <Input
                              aria-label={`Tagline for ${world.name}`}
                              value={draft.tagline}
                              onChange={(e) =>
                                setWorldDrafts((prev) => ({
                                  ...prev,
                                  [world.id]: { ...draft, tagline: e.target.value },
                                }))
                              }
                            />
                          </div>

                          <div className="empire-world-admin-controls">
                            <SelectField
                              aria-label={`Operational status for ${world.name}`}
                              value={draft.status}
                              onChange={(e) =>
                                setWorldDrafts((prev) => ({
                                  ...prev,
                                  [world.id]: {
                                    ...draft,
                                    status: e.target.value as WorldOperationalStatus,
                                  },
                                }))
                              }
                            >
                              <option value="live">Live</option>
                              <option value="featured">Featured</option>
                              <option value="maintenance">Maintenance</option>
                            </SelectField>
                            <Button
                              size="sm"
                              onClick={() =>
                                updateWorldAsAdmin(world.id, {
                                  status: draft.status,
                                  tagline: draft.tagline,
                                })
                              }
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                onNavigate({ view: "world", worldId: world.id })
                              }
                            >
                              Open
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Panel>
              </div>
            ) : null}

            {/* MODERATION QUEUE */}
            {activeTab === "moderation" ? (
              <div className="empire-admin-section">
                <Toolbar
                  filters={
                    <div className="empire-filter-bar" role="group" aria-label="Filter moderation queue">
                      <button
                        type="button"
                        className="empire-filter-btn"
                        data-active={modFilter === "pending" ? "true" : "false"}
                        onClick={() => setModFilter("pending")}
                      >
                        Pending ({stats.pendingModeration})
                      </button>
                      <button
                        type="button"
                        className="empire-filter-btn"
                        data-active={modFilter === "resolved" ? "true" : "false"}
                        onClick={() => setModFilter("resolved")}
                      >
                        Resolved (
                        {
                          db.moderationQueue.filter((t) => t.status !== "pending")
                            .length
                        }
                        )
                      </button>
                    </div>
                  }
                />

                {filteredTickets.length > 0 ? (
                  <div className="empire-post-stack">
                    {filteredTickets.map((ticket) => (
                      <Panel
                        key={ticket.id}
                        title={ticket.targetTitle}
                        description={`Source: ${ticket.sourceType} · World: ${ticket.worldId} · Reported by ${ticket.reporterName}`}
                      >
                        <p className="empire-card-copy">
                          <strong>Reason:</strong> {ticket.reason}
                        </p>

                        {ticket.status === "pending" ? (
                          <div className="empire-mod-action-box">
                            <div className="empire-action-row">
                              <Button
                                size="xs"
                                variant="secondary"
                                disabled={triageLoadingId === ticket.id}
                                onClick={() => void handleRunAiTriage(ticket)}
                                data-testid={`mod-ai-triage-${ticket.id}`}
                              >
                                {triageLoadingId === ticket.id
                                  ? "Analyzing..."
                                  : t("admin.aiTriage")}
                              </Button>
                            </div>

                            {triageErrors[ticket.id] ? (
                              <Alert variant="warning" title="AI Triage Notice">
                                {triageErrors[ticket.id]}
                              </Alert>
                            ) : null}

                            {triageResults[ticket.id] ? (
                              <div className="empire-triage-card" data-testid={`mod-triage-result-${ticket.id}`}>
                                <div className="empire-meta-row">
                                  <Badge
                                    size="sm"
                                    variant={
                                      triageResults[ticket.id].riskLevel === "high"
                                        ? "destructive"
                                        : triageResults[ticket.id].riskLevel === "medium"
                                          ? "warning"
                                          : "cyan"
                                    }
                                  >
                                    Risk: {triageResults[ticket.id].riskLevel}
                                  </Badge>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    Suggested: {triageResults[ticket.id].recommendedAction}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{triageResults[ticket.id].charterCitation}</span>
                                </div>
                                <p className="empire-muted-note">
                                  {triageResults[ticket.id].summary}
                                </p>
                              </div>
                            ) : null}

                            <Input
                              value={modNotes[ticket.id] ?? ""}
                              onChange={(e) =>
                                setModNotes((prev) => ({
                                  ...prev,
                                  [ticket.id]: e.target.value,
                                }))
                              }
                              placeholder="Optional resolution note for the audit log..."
                              aria-label="Resolution note"
                            />
                            <div className="empire-action-row">
                              <Button
                                size="sm"
                                variant="default"
                                data-testid={`mod-approve-${ticket.id}`}
                                onClick={() =>
                                  resolveModerationAsAdmin(
                                    ticket.id,
                                    "approved",
                                    modNotes[ticket.id] ?? "",
                                  )
                                }
                              >
                                Approve &amp; Keep
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                data-testid={`mod-remove-${ticket.id}`}
                                onClick={() =>
                                  resolveModerationAsAdmin(
                                    ticket.id,
                                    "removed",
                                    modNotes[ticket.id] ?? "",
                                  )
                                }
                              >
                                Remove Content
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="empire-meta-row">
                            <Badge
                              size="sm"
                              variant={
                                ticket.status === "approved"
                                  ? "success"
                                  : "destructive"
                              }
                            >
                              {ticket.status}
                            </Badge>
                            <span aria-hidden="true">·</span>
                            <span>Resolved by {ticket.resolvedBy ?? "Admin"}</span>
                            <span aria-hidden="true">·</span>
                            <span>{ticket.resolutionNote}</span>
                          </div>
                        )}
                      </Panel>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title={
                      modFilter === "pending"
                        ? "Moderation queue is clear"
                        : "No resolved tickets yet"
                    }
                    description="Any post flagged in Community or report submitted in World 09 will appear here immediately."
                  />
                )}
              </div>
            ) : null}

            {/* AUDIT & DATASET */}
            {activeTab === "audit" ? (
              <div className="empire-admin-section">
                <Panel
                  title="Local Engine v2 Backup, Export & Dataset Controls"
                  description="Export validated JSON snapshots, download CSV audit reports, restore backups, or reset to seed state."
                >
                  <div className="empire-action-row">
                    <Button
                      size="sm"
                      onClick={() =>
                        downloadTextFile(
                          `empire-backup-v2-${Date.now()}.json`,
                          exportDatabaseSnapshot(),
                          "application/json;charset=utf-8",
                        )
                      }
                      data-testid="export-json-btn"
                    >
                      {t("admin.exportJson")}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        downloadTextFile(
                          `empire-audit-logs-${Date.now()}.csv`,
                          exportAuditLogsCsv(db),
                          "text/csv;charset=utf-8",
                        )
                      }
                      data-testid="export-audit-csv-btn"
                    >
                      {t("admin.exportAuditCsv")}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowSnapshot((prev) => !prev)}
                    >
                      {showSnapshot ? "Hide JSON Snapshot" : "Inspect JSON Snapshot"}
                    </Button>
                    <Button size="sm" variant="destructive" onClick={resetDemoDatabase}>
                      {t("admin.resetDb")}
                    </Button>
                  </div>

                  <div className="empire-import-box">
                    <Label htmlFor="admin-import-json">{t("admin.importJson")}</Label>
                    {importError ? (
                      <Alert variant="destructive" title="Snapshot Validation Failed">
                        {importError}
                      </Alert>
                    ) : null}
                    <Textarea
                      id="admin-import-json"
                      rows={3}
                      value={importDraft}
                      onChange={(e) => setImportDraft(e.target.value)}
                      placeholder='Paste exported "moonwitness.empire.snapshot" JSON here to restore...'
                      data-testid="admin-import-json-input"
                    />
                    <div className="empire-action-row">
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={handleImportSnapshot}
                        data-testid="admin-import-json-btn"
                      >
                        Validate &amp; Restore Snapshot
                      </Button>
                    </div>
                  </div>

                  {showSnapshot ? (
                    <pre className="empire-json-snapshot">
                      {JSON.stringify(
                        {
                          version: db.version,
                          locale: db.preferences.locale,
                          counts: stats,
                          activeUser: activeUser?.email ?? null,
                        },
                        null,
                        2,
                      )}
                    </pre>
                  ) : null}
                </Panel>

                <Table density="compact">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Actor</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Target</TableHead>
                      <TableHead>Detail</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {db.auditLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="empire-tabular">
                          {new Date(log.createdAt).toLocaleString()}
                        </TableCell>
                        <TableCell>{log.actorName}</TableCell>
                        <TableCell>
                          <Badge size="sm" variant="cyan">
                            {log.action}
                          </Badge>
                        </TableCell>
                        <TableCell>{log.target}</TableCell>
                        <TableCell>{log.detail}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : null}
          </main>
        </div>
      )}
    </div>
  );
}
