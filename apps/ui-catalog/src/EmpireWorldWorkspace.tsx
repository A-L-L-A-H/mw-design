import { useMemo, useState, type FormEvent } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Label,
  Panel,
  SelectField,
  Textarea,
  Toolbar,
} from "@moonwitness/ui";
import { toast } from "@moonwitness/ui/components/toast";
import { NINE_WORLDS } from "./empireWorldsData.js";
import { serializeEmpireRoute, type EmpireAppRoute } from "./empireDb.js";
import { useEmpireStore } from "./EmpireStoreContext.js";
import { EmpireShellHeader } from "./EmpireShellHeader.js";
import { SkipLink } from "./SkipLink.js";
import { EmpireWorldStudio } from "./EmpireWorldStudios.js";

export interface EmpireWorldWorkspaceProps {
  worldId: string;
  itemId?: string;
  onNavigate: (route: EmpireAppRoute) => void;
}

export function EmpireWorldWorkspace({
  worldId,
  itemId,
  onNavigate,
}: EmpireWorldWorkspaceProps) {
  const {
    db,
    activeUser,
    locale,
    t,
    openAuthDialog,
    toggleWorldMembership,
    toggleItemBookmark,
    publishWorldItem,
    voteWorldItem,
    reportContent,
  } = useEmpireStore();

  const world =
    db.worlds.find((w) => w.id === worldId) ?? db.worlds[0];
  const worldVisual =
    NINE_WORLDS.find((w) => w.id === world.id) ?? NINE_WORLDS[0];

  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState(world.categories[0] ?? "General");
  const [newBody, setNewBody] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Civic report form specifically for World 09 (Angel With Shotgun)
  const [reportTarget, setReportTarget] = useState("");
  const [reportReason, setReportReason] = useState("");
  const [reportError, setReportError] = useState<string | null>(null);

  const isJoined = Boolean(
    activeUser && activeUser.joinedWorldIds.includes(world.id),
  );

  const allPublishedWorldItems = useMemo(
    () =>
      db.worldItems.filter(
        (item) => item.worldId === world.id && item.status === "published",
      ),
    [db.worldItems, world.id],
  );

  const items = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allPublishedWorldItems.filter((item) => {
      if (categoryFilter !== "All" && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q)
      );
    });
  }, [allPublishedWorldItems, categoryFilter, searchTerm]);

  const focusedItem = useMemo(
    () => (itemId ? allPublishedWorldItems.find((i) => i.id === itemId) ?? null : null),
    [allPublishedWorldItems, itemId],
  );

  const relatedPostsCount = useMemo(
    () =>
      db.posts.filter((p) => p.worldId === world.id && p.status !== "removed")
        .length,
    [db.posts, world.id],
  );

  function copyPermalink(route: EmpireAppRoute) {
    const hash = serializeEmpireRoute(route);
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(fullUrl);
    }
    toast.success(t("world.linkCopied"));
  }

  function handlePublish(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    const res = publishWorldItem({
      worldId: world.id,
      title: newTitle,
      category: newCategory || world.categories[0] || "General",
      body: newBody,
    });
    if (!res.ok) {
      setFormError(res.error ?? "Unable to publish entry.");
      return;
    }
    setNewTitle("");
    setNewBody("");
    setComposerOpen(false);
  }

  function handleCivicReport(event: FormEvent) {
    event.preventDefault();
    setReportError(null);
    if (reportTarget.trim().length < 3) {
      setReportError("Please provide a subject or case title (min 3 characters).");
      return;
    }
    const res = reportContent({
      sourceType: "civic-report",
      targetId: `civic-${Date.now()}`,
      targetTitle: reportTarget.trim(),
      worldId: world.id,
      reason: reportReason,
    });
    if (!res.ok) {
      setReportError(res.error ?? "Unable to submit report.");
      return;
    }
    setReportTarget("");
    setReportReason("");
  }

  return (
    <div
      className="empire-app-shell"
      data-testid="empire-world-workspace"
      data-world-id={world.id}
    >
      <SkipLink targetId="world-main">Skip to main content</SkipLink>
      <EmpireShellHeader currentView="world" onNavigate={onNavigate} />

      {/* 9-World Quick Switcher Strip */}
      <div className="empire-world-switcher" role="navigation" aria-label="Switch between 9 Worlds">
        {db.worlds.map((w) => (
          <button
            key={w.id}
            type="button"
            className="empire-world-switch-btn"
            data-active={w.id === world.id ? "true" : "false"}
            onClick={() => {
              setCategoryFilter("All");
              setSearchTerm("");
              setComposerOpen(false);
              setNewCategory(w.categories[0] ?? "General");
              onNavigate({ view: "world", worldId: w.id });
            }}
          >
            <span className="empire-world-switch-num">{w.num}</span>
            <span>{w.name}</span>
          </button>
        ))}
      </div>

      <main id="world-main" tabIndex={-1} className="empire-app-main">
        {/* World Hero Banner */}
        <section className="empire-world-banner" data-accent={world.accent}>
          <div className="empire-world-banner-media">
            {worldVisual.artSrc && (
              <img
                src={worldVisual.artSrc}
                alt={`${world.name} world artwork`}
                className="empire-world-banner-img"
              />
            )}
          </div>
          <div className="empire-world-banner-copy">
            <div className="empire-meta-line">
              <span>World {world.num}</span>
              <span aria-hidden="true">·</span>
              <span>{world.workspaceTitle}</span>
              <span aria-hidden="true">·</span>
              <span>
                {world.status === "featured"
                  ? "Featured Live"
                  : world.status === "maintenance"
                    ? "Maintenance"
                    : "Operational"}
              </span>
            </div>
            <h1 className="empire-page-title">{world.name}</h1>
            <p className="empire-page-lead">
              {locale === "id" ? world.summaryId : world.summaryEn}
            </p>
            <div className="empire-world-stats-line empire-tabular">
              <span>
                <strong>{world.memberCount.toLocaleString()}</strong> {t("world.members")}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong>{allPublishedWorldItems.length}</strong> {t("world.entries")}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong>{relatedPostsCount}</strong> {t("world.discussions")}
              </span>
            </div>
            <div className="empire-world-banner-actions">
              <Button
                size="sm"
                variant={isJoined ? "secondary" : "default"}
                onClick={() => toggleWorldMembership(world.id)}
                data-testid="world-join-btn"
              >
                {isJoined ? t("world.joined") : t("world.join")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (!activeUser) {
                    openAuthDialog(`Sign in to publish a new ${world.itemNoun} in ${world.name}.`);
                    return;
                  }
                  setComposerOpen((open) => !open);
                }}
                data-testid="world-new-item-btn"
              >
                {composerOpen ? t("world.closeComposer") : `+ ${t("world.newEntry")}`}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onNavigate({ view: "docs", sectionId: world.sectionId })}
                aria-describedby="world-open-docs-desc"
              >
                {t("world.openDocsLab")} →
              </Button>
              <p id="world-open-docs-desc" className="sr-only">
                Opens the documentation lab for this world in a new view
              </p>
            </div>
          </div>
        </section>

        {world.status === "maintenance" && (
          <Alert variant="warning" title="Scheduled Maintenance Mode">
            This world is currently marked in maintenance by Super Admin. Existing archives remain readable.
          </Alert>
        )}

        {/* Deep-Link Entry Detail View (MW5) */}
        {focusedItem && (
          <Panel
            title={focusedItem.title}
            description={`${world.num} ${world.name} · ${focusedItem.category} · ${focusedItem.authorName}`}
            className="empire-deeplink-panel"
            data-testid="world-deeplink-detail"
          >
            <div className="empire-meta-line empire-tabular">
              <span>{new Date(focusedItem.createdAt).toLocaleString()}</span>
              <span aria-hidden="true">·</span>
              <span>{focusedItem.votes} votes</span>
              {focusedItem.citationRef && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{focusedItem.citationRef}</span>
                </>
              )}
            </div>
            <p className="empire-item-body">{focusedItem.body}</p>
            <div className="empire-inline-actions">
              <Button
                size="xs"
                variant="outline"
                onClick={() => onNavigate({ view: "world", worldId: world.id })}
              >
                ← {t("world.backToFeed")}
              </Button>
              <Button
                size="xs"
                variant="secondary"
                onClick={() =>
                  copyPermalink({
                    view: "world",
                    worldId: world.id,
                    itemId: focusedItem.id,
                  })
                }
              >
                {t("world.copyLink")}
              </Button>
              <Button
                size="xs"
                variant="ghost"
                onClick={() => voteWorldItem(focusedItem.id)}
              >
                ▲ {focusedItem.votes}
              </Button>
            </div>
          </Panel>
        )}

        {/* Signature World Studio (MW6 & MW7 — unique engine per World 01–09) */}
        <EmpireWorldStudio
          world={world}
          items={allPublishedWorldItems}
          onInspectItem={(targetId) =>
            onNavigate({ view: "world", worldId: world.id, itemId: targetId })
          }
          onNavigate={onNavigate}
        />

        {/* Inline Entry Composer */}
        {composerOpen && (
          <Panel
            title={`Publish New ${world.itemNoun} in ${world.name}`}
            description="Saved immediately to Empire Local Engine v2 and visible across the workspace."
          >
            <form onSubmit={handlePublish} className="empire-composer-form">
              {formError && <Alert variant="destructive">{formError}</Alert>}
              <div className="empire-composer-grid">
                <div className="empire-field-group">
                  <Label htmlFor="wi-title">Title</Label>
                  <Input
                    id="wi-title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder={`Enter ${world.itemNoun.toLowerCase()} title...`}
                    required
                  />
                </div>
                <div className="empire-field-group">
                  <Label htmlFor="wi-category">Category</Label>
                  <SelectField
                    id="wi-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  >
                    {world.categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </SelectField>
                </div>
              </div>
              <div className="empire-field-group">
                <Label htmlFor="wi-body">Content &amp; Notes</Label>
                <Textarea
                  id="wi-body"
                  rows={3}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Write detailed archive notes, references, or creative brief..."
                  required
                />
              </div>
              <div className="empire-composer-actions">
                <Button type="submit" size="sm" data-testid="world-submit-item-btn">
                  Publish {world.itemNoun}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setComposerOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Panel>
        )}

        {/* World 09 Special Civic Protection Report Desk -> Admin Moderation Queue */}
        {world.id === "angel-with-shotgun" && (
          <Panel
            title="Submit Civic Protection Report"
            description="Reports filed in World 09 enter the Admin Moderation Queue directly for transparent review."
          >
            <form onSubmit={handleCivicReport} className="empire-composer-form">
              {reportError && <Alert variant="destructive">{reportError}</Alert>}
              <div className="empire-composer-grid">
                <div className="empire-field-group">
                  <Label htmlFor="civic-subject">Case Subject</Label>
                  <Input
                    id="civic-subject"
                    value={reportTarget}
                    onChange={(e) => setReportTarget(e.target.value)}
                    placeholder="e.g. Missing attribution on shared illustration"
                  />
                </div>
                <div className="empire-field-group">
                  <Label htmlFor="civic-reason">Protection Details</Label>
                  <Input
                    id="civic-reason"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="Explain the issue clearly (min 5 characters)..."
                  />
                </div>
              </div>
              <div className="empire-composer-actions">
                <Button type="submit" size="sm" variant="secondary" data-testid="civic-report-submit">
                  File Report to Moderation Queue
                </Button>
              </div>
            </form>
          </Panel>
        )}

        {/* Filter & Search Toolbar */}
        <Toolbar className="empire-workspace-toolbar">
          <div className="empire-filter-pills" role="group" aria-label="Filter by category" style={{ display: "inline-flex", flexWrap: "wrap", gap: "0.375rem" }}>
            {["All", ...world.categories].map((cat) => (
              <Button
                key={cat}
                type="button"
                size="xs"
                variant={categoryFilter === cat ? "default" : "outline"}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat === "All" ? t("world.allCategories") : cat}
              </Button>
            ))}
          </div>
          <div className="empire-search-box">
            <Input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("world.searchEntries")}
              aria-label={`Search ${world.name} entries`}
            />
          </div>
        </Toolbar>

        {/* Entries Grid */}
        {items.length === 0 ? (
          <EmptyState
            title={`No matching ${world.itemNoun.toLowerCase()} records`}
            description="Try clearing your search or category filter, or publish a new entry for this world."
            action={
              <Button
                size="sm"
                onClick={() => {
                  setCategoryFilter("All");
                  setSearchTerm("");
                }}
              >
                Clear Filters
              </Button>
            }
          />
        ) : (
          <div className="empire-items-grid">
            {items.map((item) => {
              const bookmarked = Boolean(
                activeUser && activeUser.bookmarkedItemIds.includes(item.id),
              );
              return (
                <Card
                  key={item.id}
                  title={item.title}
                  className="empire-item-card"
                >
                  <h4 className="empire-card-heading">{item.title}</h4>
                  <div className="empire-meta-line">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="empire-item-body">{item.body}</p>
                  <div className="empire-item-footer">
                    <div className="empire-item-actions">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => voteWorldItem(item.id)}
                      >
                        ▲ {item.votes}
                      </Button>
                      <Button
                        size="xs"
                        variant={bookmarked ? "default" : "ghost"}
                        onClick={() => toggleItemBookmark(item.id)}
                      >
                        {bookmarked ? t("world.savedBookmark") : t("world.saveBookmark")}
                      </Button>
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() =>
                          onNavigate({
                            view: "world",
                            worldId: world.id,
                            itemId: item.id,
                          })
                        }
                      >
                        {t("world.inspectDetail")}
                      </Button>
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() =>
                          copyPermalink({
                            view: "world",
                            worldId: world.id,
                            itemId: item.id,
                          })
                        }
                      >
                        {t("world.copyLink")}
                      </Button>
                    </div>
                    <Badge size="sm" variant="default">
                      {item.category}
                    </Badge>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

