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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Toolbar,
} from "@moonwitness/ui";
import { toast } from "@moonwitness/ui/components/toast";
import { serializeEmpireRoute, type EmpireAppRoute } from "./empireDb.js";
import { useEmpireStore } from "./EmpireStoreContext.js";
import { EmpireShellHeader } from "./EmpireShellHeader.js";
import { SkipLink } from "./SkipLink.js";
import { EmpireAiAssistPanel } from "./EmpireAiAssistPanel.js";

export interface EmpireCommunityAppProps {
  initialTab?: "feed" | "discussions" | "profile";
  postId?: string;
  onNavigate: (route: EmpireAppRoute) => void;
}

export function EmpireCommunityApp({
  initialTab = "feed",
  postId,
  onNavigate,
}: EmpireCommunityAppProps) {
  const {
    db,
    activeUser,
    activeUserXp,
    t,
    openAuthDialog,
    publishPost,
    togglePostLike,
    replyToPost,
    reportContent,
    toggleWorldMembership,
    saveProfile,
  } = useEmpireStore();

  const [tab, setTab] = useState<string>(initialTab);
  const [worldFilter, setWorldFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "popular" | "discussed">("newest");
  const [showAiComposer, setShowAiComposer] = useState(false);

  // Composer state
  const [postWorldId, setPostWorldId] = useState<string>("moonwitness");
  const [postTitle, setPostTitle] = useState("");
  const [postBody, setPostBody] = useState("");
  const [postError, setPostError] = useState<string | null>(null);

  // Thread expansion & replies
  const [expandedPostId, setExpandedPostId] = useState<string | null>(postId ?? "post-1");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Report inline flow
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");

  // Profile editor state
  const [profileName, setProfileName] = useState(activeUser?.name ?? "");
  const [profileBio, setProfileBio] = useState(activeUser?.bio ?? "");
  const [profileError, setProfileError] = useState<string | null>(null);

  const worldMap = useMemo(
    () => new Map(db.worlds.map((w) => [w.id, w])),
    [db.worlds],
  );

  const visiblePosts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = db.posts.filter((post) => {
      if (post.status === "removed") return false;
      if (worldFilter !== "all" && post.worldId !== worldFilter) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.body.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q)
      );
    });

    if (sortBy === "popular") {
      return [...list].sort((a, b) => b.likedByIds.length - a.likedByIds.length);
    }
    if (sortBy === "discussed") {
      return [...list].sort((a, b) => {
        const aCount = db.comments.filter((c) => c.postId === a.id).length;
        const bCount = db.comments.filter((c) => c.postId === b.id).length;
        return bCount - aCount;
      });
    }
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [db.posts, db.comments, worldFilter, searchTerm, sortBy]);

  function handlePublishPost(event: FormEvent) {
    event.preventDefault();
    setPostError(null);
    const res = publishPost({
      worldId: postWorldId,
      title: postTitle,
      body: postBody,
    });
    if (!res.ok) {
      setPostError(res.error ?? "Unable to publish post.");
      return;
    }
    setPostTitle("");
    setPostBody("");
  }

  function handleReply(postId: string, event: FormEvent) {
    event.preventDefault();
    const draft = replyDrafts[postId] ?? "";
    const res = replyToPost(postId, draft);
    if (res.ok) {
      setReplyDrafts((prev) => ({ ...prev, [postId]: "" }));
    }
  }

  function handleReportSubmit(
    post: (typeof db.posts)[number],
    event: FormEvent,
  ) {
    event.preventDefault();
    const res = reportContent({
      sourceType: "post",
      targetId: post.id,
      targetTitle: post.title,
      worldId: post.worldId,
      reason: reportReason,
    });
    if (res.ok) {
      setReportingPostId(null);
      setReportReason("");
    }
  }

  function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    setProfileError(null);
    const res = saveProfile({ name: profileName, bio: profileBio });
    if (!res.ok) {
      setProfileError(res.error ?? "Unable to update profile.");
    }
  }

  const userPosts = useMemo(
    () =>
      activeUser
        ? db.posts.filter(
            (p) => p.authorId === activeUser.id && p.status !== "removed",
          )
        : [],
    [db.posts, activeUser],
  );

  const bookmarkedItems = useMemo(
    () =>
      activeUser
        ? db.worldItems.filter((item) =>
            activeUser.bookmarkedItemIds.includes(item.id),
          )
        : [],
    [db.worldItems, activeUser],
  );

  function renderPostCard(post: (typeof db.posts)[number]) {
    const world = worldMap.get(post.worldId);
    const postComments = db.comments.filter((c) => c.postId === post.id);
    const isLiked = Boolean(
      activeUser && post.likedByIds.includes(activeUser.id),
    );
    const isExpanded = expandedPostId === post.id;

    return (
      <Card key={post.id} className="empire-post-card" data-testid={`community-post-${post.id}`}>
        <div className="empire-meta-row">
          <button
            type="button"
            className="empire-inline-world-link"
            onClick={() => onNavigate({ view: "world", worldId: post.worldId })}
          >
            {world ? `${world.num} ${world.name}` : post.worldId}
          </button>
          <span aria-hidden="true">·</span>
          <span>{post.authorName}</span>
          <span aria-hidden="true">·</span>
          <span>{post.authorRole}</span>
          <span aria-hidden="true">·</span>
          <span className="empire-tabular">
            {new Date(post.createdAt).toLocaleDateString()}
          </span>
          {post.status === "flagged" ? (
            <>
              <span aria-hidden="true">·</span>
              <Badge size="sm" variant="warning">
                Under Review
              </Badge>
            </>
          ) : null}
        </div>

        <h3 className="empire-card-heading">{post.title}</h3>
        <p className="empire-card-copy">{post.body}</p>

        <div className="empire-card-actions">
          <Button
            size="xs"
            variant={isLiked ? "magenta" : "outline"}
            onClick={() => togglePostLike(post.id)}
          >
            Support ({post.likedByIds.length})
          </Button>
          <Button
            size="xs"
            variant="outline"
            onClick={() =>
              setExpandedPostId(isExpanded ? null : post.id)
            }
          >
            {isExpanded
              ? `Hide Replies (${postComments.length})`
              : `Replies (${postComments.length})`}
          </Button>
          <Button
            size="xs"
            variant="ghost"
            onClick={() => {
              const hash = serializeEmpireRoute({
                view: "community",
                tab: "feed",
                postId: post.id,
              });
              const full = `${window.location.origin}${window.location.pathname}${hash}`;
              if (navigator.clipboard?.writeText) {
                void navigator.clipboard.writeText(full);
              }
              toast.success(t("world.linkCopied"));
            }}
          >
            {t("community.copyPermalink")}
          </Button>
          <Button
            size="xs"
            variant="ghost"
            onClick={() => {
              if (!activeUser) {
                openAuthDialog("Sign in to report a post to the Moderation Queue.");
                return;
              }
              setReportingPostId(reportingPostId === post.id ? null : post.id);
              setReportReason("");
            }}
          >
            Report
          </Button>
        </div>

        {reportingPostId === post.id ? (
          <form
            className="empire-inline-report"
            onSubmit={(e) => handleReportSubmit(post, e)}
          >
            <Input
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Explain why this post needs moderator review..."
              aria-label="Moderation report reason"
              required
            />
            <Button size="xs" variant="destructive" type="submit">
              Submit Report
            </Button>
            <Button
              size="xs"
              variant="outline"
              type="button"
              onClick={() => setReportingPostId(null)}
            >
              Cancel
            </Button>
          </form>
        ) : null}

        {isExpanded ? (
          <div className="empire-thread-box">
            {postComments.length > 0 ? (
              <div className="empire-comment-list">
                {postComments.map((comment) => (
                  <div key={comment.id} className="empire-comment-item">
                    <div className="empire-meta-row">
                      <strong>{comment.authorName}</strong>
                      <span aria-hidden="true">·</span>
                      <span>{comment.authorRole}</span>
                      <span aria-hidden="true">·</span>
                      <span className="empire-tabular">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="empire-comment-body">{comment.body}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empire-muted-note">No replies yet. Start the conversation below.</p>
            )}

            <form
              className="empire-reply-form"
              onSubmit={(e) => handleReply(post.id, e)}
            >
              <Input
                value={replyDrafts[post.id] ?? ""}
                onChange={(e) =>
                  setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                }
                placeholder={
                  activeUser
                    ? `Reply as ${activeUser.name}...`
                    : "Sign in to write a reply..."
                }
                aria-label="Write a reply"
              />
              <Button size="sm" type="submit">
                Reply
              </Button>
            </form>
          </div>
        ) : null}
      </Card>
    );
  }

  return (
    <div className="empire-app-page" data-testid="empire-community-app">
      <SkipLink targetId="community-main">Skip to main content</SkipLink>
      <EmpireShellHeader currentView="community" onNavigate={onNavigate} />

      <main id="community-main" tabIndex={-1} className="empire-app-container">
        <div className="empire-page-head">
          <div>
            <div className="empire-meta-row">
              <span>A-L-L-A-H.COM</span>
              <span aria-hidden="true">·</span>
              <span>SINGLE SIGN-ON COMMUNITY</span>
            </div>
            <h1 className="empire-page-title">Empire Community</h1>
            <p className="empire-page-lead">
              Discuss across all Nine Worlds, share drafts, bookmark knowledge, and manage your citizen profile.
            </p>
          </div>
          {!activeUser ? (
            <Button onClick={() => openAuthDialog("Sign in to join discussions and publish posts.")}>
              Sign In to Participate
            </Button>
          ) : null}
        </div>

        <Tabs
          value={tab}
          onValueChange={(next) => {
            setTab(next);
            if (next === "profile" && activeUser) {
              setProfileName(activeUser.name);
              setProfileBio(activeUser.bio);
            }
          }}
        >
          <TabsList>
            <TabsTrigger value="feed">Feed ({visiblePosts.length})</TabsTrigger>
            <TabsTrigger value="discussions">Discussions</TabsTrigger>
            <TabsTrigger value="profile">Profile &amp; Worlds</TabsTrigger>
          </TabsList>

          {/* FEED TAB */}
          <TabsContent value="feed">
            <div className="empire-community-grid">
              <div className="empire-community-main">
                {/* New Post Composer */}
                <Panel
                  title="Create Community Post"
                  description={
                    activeUser
                      ? `Posting as ${activeUser.name} (${activeUser.role})`
                      : "Sign in with any demo role to publish directly into the feed."
                  }
                >
                  {postError ? (
                    <Alert variant="destructive" title="Validation error">
                      {postError}
                    </Alert>
                  ) : null}
                  <form className="empire-composer-form" onSubmit={handlePublishPost} noValidate>
                    <div className="empire-composer-grid">
                      <div className="empire-form-field">
                        <Label htmlFor="comm-post-title">Post Title</Label>
                        <Input
                          id="comm-post-title"
                          value={postTitle}
                          onChange={(e) => setPostTitle(e.target.value)}
                          placeholder="Share a question, update, or showcase..."
                          required
                        />
                      </div>
                      <div className="empire-form-field">
                        <Label htmlFor="comm-post-world">World Channel</Label>
                        <SelectField
                          id="comm-post-world"
                          value={postWorldId}
                          onChange={(e) => setPostWorldId(e.target.value)}
                        >
                          {db.worlds.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.num} {w.name}
                            </option>
                          ))}
                        </SelectField>
                      </div>
                    </div>
                    <div className="empire-form-field">
                      <Label htmlFor="comm-post-body">Message</Label>
                      <Textarea
                        id="comm-post-body"
                        value={postBody}
                        onChange={(e) => setPostBody(e.target.value)}
                        placeholder="Write your thoughts clearly..."
                        required
                      />
                    </div>
                    <div className="empire-action-row">
                      <Button type="submit" data-testid="community-post-submit">
                        Publish Post
                      </Button>
                    </div>
                  </form>
                </Panel>

                {/* Filter Toolbar */}
                <Toolbar
                  filters={
                    <div className="empire-filter-bar" role="group" aria-label="Filter feed by world">
                      <button
                        type="button"
                        className="empire-filter-btn"
                        data-active={worldFilter === "all" ? "true" : "false"}
                        onClick={() => setWorldFilter("all")}
                      >
                        All Worlds
                      </button>
                      {db.worlds.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          className="empire-filter-btn"
                          data-active={worldFilter === w.id ? "true" : "false"}
                          onClick={() => setWorldFilter(w.id)}
                        >
                          {w.num} {w.name}
                        </button>
                      ))}
                    </div>
                  }
                  actions={
                    <Input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search posts..."
                      aria-label="Search community posts"
                      className="empire-toolbar-search"
                    />
                  }
                />

                {visiblePosts.length > 0 ? (
                  <div className="empire-post-stack">
                    {visiblePosts.map((post) => renderPostCard(post))}
                  </div>
                ) : (
                  <EmptyState
                    title="No posts match this filter"
                    description="Clear your filter or publish the first post for this World."
                    action={
                      <Button
                        onClick={() => {
                          setWorldFilter("all");
                          setSearchTerm("");
                        }}
                      >
                        Show All Posts
                      </Button>
                    }
                  />
                )}
              </div>

              <aside className="empire-community-rail">
                <Panel title="Active Worlds Directory">
                  <div className="empire-rail-worlds">
                    {db.worlds.map((w) => {
                      const joined = Boolean(
                        activeUser && activeUser.joinedWorldIds.includes(w.id),
                      );
                      return (
                        <div key={w.id} className="empire-rail-world-row">
                          <button
                            type="button"
                            className="empire-rail-world-link"
                            onClick={() =>
                              onNavigate({ view: "world", worldId: w.id })
                            }
                          >
                            <span className="empire-tabular">{w.num}</span>
                            <span>{w.name}</span>
                          </button>
                          <Button
                            size="xs"
                            variant={joined ? "outline" : "ghost"}
                            onClick={() => toggleWorldMembership(w.id)}
                          >
                            {joined ? "Joined" : "Join"}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </Panel>
              </aside>
            </div>
          </TabsContent>

          {/* DISCUSSIONS TAB */}
          <TabsContent value="discussions">
            <Toolbar
              filters={
                <div className="empire-filter-bar" role="group" aria-label="Sort discussions">
                  {(
                    [
                      ["newest", "Newest"],
                      ["popular", "Most Supported"],
                      ["discussed", "Most Replies"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className="empire-filter-btn"
                      data-active={sortBy === id ? "true" : "false"}
                      onClick={() => setSortBy(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              }
              actions={
                <Input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search threads..."
                  aria-label="Search discussion threads"
                  className="empire-toolbar-search"
                />
              }
            />
            <div className="empire-post-stack">
              {visiblePosts.map((post) => renderPostCard(post))}
            </div>
          </TabsContent>

          {/* PROFILE & WORLDS TAB */}
          <TabsContent value="profile">
            {!activeUser ? (
              <EmptyState
                title="Sign in to view your Empire profile"
                description="Your memberships, authored posts, and bookmarks across all 9 Worlds sync automatically once signed in."
                action={
                  <Button onClick={() => openAuthDialog("Sign in to manage your profile.")}>
                    Open Sign In
                  </Button>
                }
              />
            ) : (
              <div className="empire-profile-layout">
                <Panel
                  title={activeUser.name}
                  description={`${activeUser.handle} · ${activeUser.email} · Role: ${activeUser.role} · Level ${activeUserXp.level} (${activeUserXp.xp} XP)`}
                >
                  <div className="empire-xp-banner">
                    <span className="empire-meta-line empire-tabular">
                      Citizen Progress: Level {activeUserXp.level} · {activeUserXp.xp} XP ·{" "}
                      {activeUserXp.completedSteps.length} quest milestones completed
                    </span>
                    <div className="empire-xp-bar" aria-label="Citizen XP progress">
                      <div
                        className="empire-xp-bar-fill"
                        style={{ width: `${Math.min(100, activeUserXp.xp % 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="empire-inline-actions">
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => setShowAiComposer((v) => !v)}
                    >
                      {t("community.aiDraft")}
                    </Button>
                  </div>
                  {showAiComposer && (
                    <EmpireAiAssistPanel
                      mode="compose"
                      worldName="Empire Community"
                      draftTitle={profileName}
                      draftBody={profileBio}
                      onInsertText={(text) => setProfileBio(text.slice(0, 260))}
                    />
                  )}
                  {profileError ? (
                    <Alert variant="destructive" title="Profile update failed">
                      {profileError}
                    </Alert>
                  ) : null}
                  <form className="empire-composer-form" onSubmit={handleSaveProfile} noValidate>
                    <div className="empire-form-field">
                      <Label htmlFor="prof-name">Display Name</Label>
                      <Input
                        id="prof-name"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="empire-form-field">
                      <Label htmlFor="prof-bio">Bio</Label>
                      <Textarea
                        id="prof-bio"
                        value={profileBio}
                        onChange={(e) => setProfileBio(e.target.value)}
                      />
                    </div>
                    <div className="empire-action-row">
                      <Button type="submit">Save Profile</Button>
                    </div>
                  </form>
                </Panel>

                <Panel
                  title={`World Memberships (${activeUser.joinedWorldIds.length}/9)`}
                  description="Toggle which Worlds you belong to across the Empire."
                >
                  <div className="empire-membership-grid">
                    {db.worlds.map((w) => {
                      const joined = activeUser.joinedWorldIds.includes(w.id);
                      return (
                        <div key={w.id} className="empire-membership-row">
                          <div>
                            <strong>
                              {w.num} {w.name}
                            </strong>
                            <p className="empire-muted-note">{w.tagline}</p>
                          </div>
                          <div className="empire-action-row">
                            <Button
                              size="xs"
                              variant={joined ? "default" : "outline"}
                              onClick={() => toggleWorldMembership(w.id)}
                            >
                              {joined ? "Joined" : "Join"}
                            </Button>
                            <Button
                              size="xs"
                              variant="ghost"
                              onClick={() =>
                                onNavigate({ view: "world", worldId: w.id })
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

                <Panel
                  title={`Saved Bookmarks (${bookmarkedItems.length})`}
                  description="Entries bookmarked from any of the Nine Worlds."
                >
                  {bookmarkedItems.length > 0 ? (
                    <div className="empire-post-stack">
                      {bookmarkedItems.map((item) => (
                        <div key={item.id} className="empire-bookmark-row">
                          <div>
                            <strong>{item.title}</strong>
                            <div className="empire-meta-row">
                              <span>{worldMap.get(item.worldId)?.name ?? item.worldId}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.category}</span>
                            </div>
                          </div>
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() =>
                              onNavigate({ view: "world", worldId: item.worldId })
                            }
                          >
                            Visit World
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="empire-muted-note">
                      No bookmarks saved yet. Open any World and bookmark entries to collect them here.
                    </p>
                  )}
                </Panel>

                <Panel
                  title={`Your Posts (${userPosts.length})`}
                  description="Community posts published under your account."
                >
                  {userPosts.length > 0 ? (
                    <div className="empire-post-stack">
                      {userPosts.map((post) => (
                        <div key={post.id} className="empire-bookmark-row">
                          <div>
                            <strong>{post.title}</strong>
                            <div className="empire-meta-row empire-tabular">
                              <span>{worldMap.get(post.worldId)?.name ?? post.worldId}</span>
                              <span aria-hidden="true">·</span>
                              <span>{post.likedByIds.length} supports</span>
                            </div>
                          </div>
                          <Badge size="sm" variant={post.status === "flagged" ? "warning" : "cyan"}>
                            {post.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="empire-muted-note">
                      You have not published any community posts yet.
                    </p>
                  )}
                </Panel>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
