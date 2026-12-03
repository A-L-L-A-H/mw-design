import { describe, expect, it } from "vitest";
import {
  EMPIRE_DB_STORAGE_KEY,
  EMPIRE_DB_VERSION,
  LEGACY_EMPIRE_DB_STORAGE_KEY,
  addCommentToPost,
  addKnowledgeBranch,
  addWorldItem,
  adminCreateUser,
  adminResolveModeration,
  adminUpdateUser,
  adminUpdateWorld,
  advanceCivicCaseStage,
  authenticateUser,
  canAccessAdmin,
  computeEmpireAnalytics,
  computeEmpireStats,
  createCommunityPost,
  createSeedDatabase,
  exportAuditLogsCsv,
  exportEmpireSnapshot,
  exportWorldMetricsCsv,
  flagContentForModeration,
  getActiveUser,
  getUserXpAndLevel,
  loadEmpireDb,
  loginAsRole,
  logoutUser,
  markAllNotificationsRead,
  markNotificationRead,
  migrateEmpireDbV1ToV2,
  parseEmpireHash,
  registerUser,
  resetEmpireDb,
  sanitizeSafeUrl,
  saveCanonAnnotation,
  saveEmpireDb,
  searchAcrossEmpire,
  serializeEmpireRoute,
  setEmpireLocale,
  toggleBookmarkItem,
  toggleJoinWorld,
  toggleQuestStep,
  updateUserProfile,
  upvoteWorldItem,
  validateAndImportEmpireSnapshot,
  type StorageLike,
} from "./empireDb";
import { EMPIRE_TRANSLATIONS, translateEmpire } from "./empireI18n";

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, val) => {
      map.set(key, val);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe("empireDb", () => {
  it("seed database populates all 9 Worlds, 36 world entries, 6 users, 12 posts, and moderation queue", () => {
    const db = createSeedDatabase();
    expect(db.version).toBe(EMPIRE_DB_VERSION);
    expect(db.worlds.length).toBe(9);
    expect(db.users.length).toBe(6);
    expect(db.worldItems.length).toBe(36);
    expect(db.posts.length).toBe(12);
    expect(db.comments.length).toBeGreaterThanOrEqual(10);
    expect(db.moderationQueue.length).toBe(4);
    expect(db.notifications.length).toBeGreaterThanOrEqual(3);

    for (const world of db.worlds) {
      const items = db.worldItems.filter((item) => item.worldId === world.id);
      expect(items.length).toBe(4);
    }

    const stats = computeEmpireStats(db);
    expect(stats.totalUsers).toBe(6);
    expect(stats.liveWorlds).toBe(9);
    expect(stats.pendingModeration).toBe(2);
  });

  it("SSO login, role switch, registration, logout, and RBAC guards enforce access boundaries", () => {
    const seed = createSeedDatabase();
    expect(getActiveUser(seed)).toBeNull();
    expect(canAccessAdmin(getActiveUser(seed))).toBe(false);

    const badLogin = authenticateUser(seed, "admin@a-l-l-a-h.com", "wrong");
    expect(badLogin.ok).toBe(false);

    const adminLogin = authenticateUser(seed, "admin@a-l-l-a-h.com", "empire123");
    expect(adminLogin.ok).toBe(true);
    if (!adminLogin.ok) return;
    expect(canAccessAdmin(getActiveUser(adminLogin.db))).toBe(true);

    const memberLogin = loginAsRole(adminLogin.db, "member");
    expect(memberLogin.ok).toBe(true);
    if (!memberLogin.ok) return;
    expect(canAccessAdmin(getActiveUser(memberLogin.db))).toBe(false);

    const reg = registerUser(memberLogin.db, {
      name: "Bilal Witness",
      email: "bilal@example.com",
      password: "password123",
    });
    expect(reg.ok).toBe(true);
    if (!reg.ok) return;
    expect(getActiveUser(reg.db)?.email).toBe("bilal@example.com");
    expect(reg.db.users.length).toBe(7);

    const loggedOut = logoutUser(reg.db);
    expect(getActiveUser(loggedOut)).toBeNull();
  });

  it("world workspace mutations (join, bookmark, add item, upvote) persist via localStorage", () => {
    const storage = createMemoryStorage();
    const initial = loadEmpireDb(storage);
    const login = loginAsRole(initial, "creator");
    expect(login.ok).toBe(true);
    if (!login.ok) return;

    let db = toggleJoinWorld(login.db, login.user.id, "arsy");
    expect(getActiveUser(db)?.joinedWorldIds).toContain("arsy");

    db = toggleBookmarkItem(db, login.user.id, "wi-ar-1");
    expect(getActiveUser(db)?.bookmarkedItemIds).toContain("wi-ar-1");

    const added = addWorldItem(db, login.user.id, {
      worldId: "arsy",
      title: "Live Relay Check #09",
      category: "Relay",
      body: "Verified clean relay signal from Southeast Asia node.",
    });
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    db = upvoteWorldItem(added.db, added.item.id);
    const updatedItem = db.worldItems.find((i) => i.id === added.item.id);
    expect(updatedItem?.votes).toBe(2);

    saveEmpireDb(db, storage);
    expect(storage.getItem(EMPIRE_DB_STORAGE_KEY)).toBeTruthy();

    const reloaded = loadEmpireDb(storage);
    expect(reloaded.activeUserId).toBe(login.user.id);
    expect(
      reloaded.worldItems.some((i) => i.title === "Live Relay Check #09"),
    ).toBe(true);

    const reset = resetEmpireDb(storage);
    expect(reset.activeUserId).toBeNull();
    expect(reset.worldItems.length).toBe(36);
  });

  it("ISS-0027: a stored database with ten worlds reloads without being wiped", () => {
    const storage = createMemoryStorage();
    const seed = createSeedDatabase();
    const tenthWorld = {
      id: "tenth-world",
      num: "10",
      name: "TENTH WORLD",
      accent: "violet" as const,
      status: "live" as const,
      tagline: "Custom world persisted beyond the seed set",
      summaryEn: "A tenth world added to the Empire database.",
      summaryId: "Dunia kesepuluh yang ditambahkan ke basis data Empire.",
      workspaceTitle: "Tenth World Workspace",
      itemNoun: "Entry",
      categories: ["Custom"],
      memberCount: 12,
      sectionId: "foundations",
      sectionLabel: "Foundations",
    };
    saveEmpireDb({ ...seed, worlds: [...seed.worlds, tenthWorld] }, storage);

    const reloaded = loadEmpireDb(storage);
    expect(reloaded.worlds.length).toBe(10);
    expect(reloaded.worlds[9].id).toBe("tenth-world");
    expect(reloaded.worlds[9].name).toBe("TENTH WORLD");
    expect(reloaded.worlds[9].accent).toBe("violet");

    // Export/import must round-trip the same ten worlds instead of rejecting
    // the snapshot with the old "exactly 9" guard.
    const snapshot = exportEmpireSnapshot(reloaded);
    const imported = validateAndImportEmpireSnapshot(snapshot);
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    expect(imported.db.worlds.length).toBe(10);
    expect(imported.db.worlds[9].id).toBe("tenth-world");
  });

  it("ISS-0027: malformed world records are repaired instead of discarding the database", () => {
    const storage = createMemoryStorage();
    const raw = JSON.parse(JSON.stringify(createSeedDatabase())) as {
      worlds: Array<Record<string, unknown>>;
    };
    raw.worlds[0].accent = "chartreuse";
    raw.worlds[0].memberCount = "many";
    raw.worlds[0].categories = "not-an-array";
    raw.worlds[0].name = "";
    raw.worlds.push({ id: "custom-world" });
    raw.worlds.push({ name: "entry without an id" });
    storage.setItem(EMPIRE_DB_STORAGE_KEY, JSON.stringify(raw));

    const reloaded = loadEmpireDb(storage);
    expect(reloaded.worlds.length).toBe(10);
    expect(reloaded.worlds.some((w) => w.name === "entry without an id")).toBe(false);

    const moonwitness = reloaded.worlds[0];
    expect(moonwitness.id).toBe("moonwitness");
    expect(moonwitness.name).toBe("MOONWITNESS");
    expect(moonwitness.accent).toBe("yellow");
    expect(moonwitness.memberCount).toBe(1420);
    expect(moonwitness.categories.length).toBe(4);

    const custom = reloaded.worlds.find((w) => w.id === "custom-world");
    expect(custom).toBeDefined();
    expect(custom?.num).toBe("10");
    expect(custom?.accent).toBe("yellow");
    expect(custom?.status).toBe("live");
    expect(custom?.sectionId).toBe("foundations");
    expect(custom?.memberCount).toBe(0);
  });

  it("Community post, comment, profile edit, and flag-to-Admin moderation sync end-to-end", () => {
    const loginMember = loginAsRole(createSeedDatabase(), "member");
    expect(loginMember.ok).toBe(true);
    if (!loginMember.ok) return;

    const created = createCommunityPost(loginMember.db, loginMember.user.id, {
      worldId: "sidra",
      title: "New Study Note on Optics",
      body: "Sharing structured notes from the Sidra astronomy branch.",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const replied = addCommentToPost(
      created.db,
      loginMember.user.id,
      created.post.id,
      "Following up with diagram references.",
    );
    expect(replied.ok).toBe(true);
    if (!replied.ok) return;

    const profileUpdated = updateUserProfile(replied.db, loginMember.user.id, {
      name: "Tariq Al-Sidra",
      bio: "Updated bio from Community profile.",
    });
    expect(profileUpdated.ok).toBe(true);
    if (!profileUpdated.ok) return;
    expect(
      profileUpdated.db.posts.find((p) => p.id === created.post.id)?.authorName,
    ).toBe("Tariq Al-Sidra");

    const flagged = flagContentForModeration(profileUpdated.db, loginMember.user.id, {
      sourceType: "post",
      targetId: created.post.id,
      targetTitle: created.post.title,
      worldId: "sidra",
      reason: "Testing moderation pipeline resolution",
    });
    expect(flagged.ok).toBe(true);
    if (!flagged.ok) return;
    expect(
      flagged.db.posts.find((p) => p.id === created.post.id)?.status,
    ).toBe("flagged");

    const forbidden = adminResolveModeration(
      flagged.db,
      loginMember.user.id,
      flagged.ticket.id,
      "removed",
      "Should fail",
    );
    expect(forbidden.ok).toBe(false);

    const resolved = adminResolveModeration(
      flagged.db,
      "usr-admin",
      flagged.ticket.id,
      "removed",
      "Removed during QA check.",
    );
    expect(resolved.ok).toBe(true);
    if (!resolved.ok) return;
    expect(
      resolved.db.posts.find((p) => p.id === created.post.id)?.status,
    ).toBe("removed");
    expect(resolved.db.auditLogs[0]?.action).toBe("MODERATION_REMOVED");

    const worldEdit = adminUpdateWorld(resolved.db, "usr-admin", "sidra", {
      status: "maintenance",
      tagline: "Upgrading Tree of Knowledge index",
    });
    expect(worldEdit.ok).toBe(true);
    if (!worldEdit.ok) return;
    expect(
      worldEdit.db.worlds.find((w) => w.id === "sidra")?.status,
    ).toBe("maintenance");

    const userEdit = adminUpdateUser(worldEdit.db, "usr-admin", "usr-zayd", {
      role: "creator",
    });
    expect(userEdit.ok).toBe(true);
    if (!userEdit.ok) return;
    expect(
      userEdit.db.users.find((u) => u.id === "usr-zayd")?.role,
    ).toBe("creator");

    const createdByAdmin = adminCreateUser(userEdit.db, "usr-admin", {
      name: "Farah Curator",
      email: "farah@a-l-l-a-h.com",
      role: "creator",
    });
    expect(createdByAdmin.ok).toBe(true);
  });

  it("single-door hash router parses and serializes all 5 top-level views plus MW5 deep-links deterministically", () => {
    expect(parseEmpireHash("")).toEqual({ view: "docs", sectionId: "foundations" });
    expect(parseEmpireHash("#portal")).toEqual({ view: "portal" });
    expect(parseEmpireHash("#world/sidra")).toEqual({
      view: "world",
      worldId: "sidra",
    });
    expect(parseEmpireHash("#world/moonwitness/item/wi-mw-1")).toEqual({
      view: "world",
      worldId: "moonwitness",
      itemId: "wi-mw-1",
    });
    expect(parseEmpireHash("#community/profile")).toEqual({
      view: "community",
      tab: "profile",
    });
    expect(parseEmpireHash("#community/post/post-1")).toEqual({
      view: "community",
      tab: "feed",
      postId: "post-1",
    });
    expect(parseEmpireHash("#admin/moderation")).toEqual({
      view: "admin",
      tab: "moderation",
    });
    expect(parseEmpireHash("#admin/analytics")).toEqual({
      view: "admin",
      tab: "analytics",
    });
    expect(parseEmpireHash("#sdk-quickstart")).toEqual({
      view: "docs",
      sectionId: "sdk-quickstart",
    });

    expect(serializeEmpireRoute({ view: "portal" })).toBe("");
    expect(
      serializeEmpireRoute({ view: "world", worldId: "rocksoul-dx", itemId: "wi-rs-1" }),
    ).toBe("#world/rocksoul-dx/item/wi-rs-1");
    expect(
      serializeEmpireRoute({ view: "community", tab: "discussions", postId: "post-1" }),
    ).toBe("#community/post/post-1");
    expect(serializeEmpireRoute({ view: "admin", tab: "analytics" })).toBe(
      "#admin/analytics",
    );
  });

  it("MW5 Local Engine v1 -> v2 migration preserves custom records while enriching v2 metadata and notifications", () => {
    const storage = createMemoryStorage();
    const baseV2 = createSeedDatabase();
    const fakeV1 = {
      version: 1,
      activeUserId: "usr-creator",
      users: baseV2.users,
      worlds: baseV2.worlds,
      worldItems: [
        ...baseV2.worldItems,
        {
          id: "wi-custom-v1",
          worldId: "sidra",
          title: "Legacy V1 Research Note",
          category: "Legacy",
          body: "Created before v2 upgrade.",
          authorId: "usr-creator",
          authorName: "Amina Arsy",
          createdAt: "2026-01-01",
          votes: 7,
          status: "published" as const,
        },
      ],
      posts: baseV2.posts,
      comments: baseV2.comments,
      moderationQueue: baseV2.moderationQueue,
      auditLogs: baseV2.auditLogs,
    };

    storage.setItem(LEGACY_EMPIRE_DB_STORAGE_KEY, JSON.stringify(fakeV1));
    const migrated = loadEmpireDb(storage);
    expect(migrated.version).toBe(2);
    expect(migrated.activeUserId).toBe("usr-creator");
    expect(
      migrated.worldItems.some((item) => item.id === "wi-custom-v1"),
    ).toBe(true);
    expect(migrated.notifications.length).toBeGreaterThanOrEqual(1);
    expect(migrated.preferences.locale).toBe("en");
    expect(storage.getItem(EMPIRE_DB_STORAGE_KEY)).toBeTruthy();

    const directMig = migrateEmpireDbV1ToV2(fakeV1);
    expect(directMig.version).toBe(2);
  });

  it("MW5 global searchAcrossEmpire indexes Worlds, World Items, Posts, Citizens, and DOCS", () => {
    const db = createSeedDatabase();
    const docs = [
      { id: "sdk-quickstart", label: "SDK Quickstart", title: "MoonWitness UI SDK Quickstart" },
      { id: "foundations", label: "Foundations", title: "Color & Typography Foundations" },
    ];

    const broad = searchAcrossEmpire(db, "", docs, 4);
    expect(broad.some((h) => h.group === "worlds")).toBe(true);
    expect(broad.some((h) => h.group === "docs")).toBe(true);

    const sidraHits = searchAcrossEmpire(db, "Sidra", docs, 5);
    expect(
      sidraHits.some((h) => h.group === "worlds" && h.route.view === "world"),
    ).toBe(true);
    expect(sidraHits.some((h) => h.group === "items")).toBe(true);

    const sdkHits = searchAcrossEmpire(db, "Quickstart", docs, 5);
    expect(
      sdkHits.some(
        (h) =>
          h.group === "docs" &&
          h.route.view === "docs" &&
          h.route.sectionId === "sdk-quickstart",
      ),
    ).toBe(true);
  });

  it("MW5/MW6/MW7 interactive studios: notifications, XP quest steps, Canon notes, Sidra branches, and Civic Protection stage sync", () => {
    let db = createSeedDatabase();
    const localeUpdated = setEmpireLocale(db, "id");
    expect(localeUpdated.preferences.locale).toBe("id");
    db = localeUpdated;

    const firstNotif = db.notifications.find((n) => !n.read);
    expect(firstNotif).toBeTruthy();
    if (firstNotif) {
      db = markNotificationRead(db, firstNotif.id);
      expect(db.notifications.find((n) => n.id === firstNotif.id)?.read).toBe(
        true,
      );
    }
    db = markAllNotificationsRead(db, "usr-admin");
    expect(
      db.notifications.filter((n) => n.userId === "usr-admin" && !n.read)
        .length,
    ).toBe(0);

    const beforeXp = getUserXpAndLevel(db, "usr-zayd").xp;
    db = toggleQuestStep(db, "usr-zayd", "wi-rs-1", 0);
    const afterXp = getUserXpAndLevel(db, "usr-zayd").xp;
    expect(afterXp).toBe(beforeXp + 25);

    db = saveCanonAnnotation(db, "usr-zayd", "wi-sc-1", "Key takeaway on light and verification.");
    expect(
      db.userProgress.canonAnnotationsByUserId["usr-zayd"]?.["wi-sc-1"],
    ).toBe("Key takeaway on light and verification.");

    const branchRes = addKnowledgeBranch(
      db,
      "usr-creator",
      "wi-sd-1",
      "Islamic Optics & Camera Obscura",
      "Connecting Ibn al-Haytham experimental method to Sidra light tree.",
    );
    expect(branchRes.ok).toBe(true);
    if (!branchRes.ok) return;
    expect(branchRes.item.parentNodeId).toBe("wi-sd-1");
    db = branchRes.db;

    const pendingTicket = db.moderationQueue.find((t) => t.status === "pending");
    expect(pendingTicket).toBeTruthy();
    if (!pendingTicket) return;
    const civicRes = advanceCivicCaseStage(db, "usr-admin", pendingTicket.id, "investigating");
    expect(civicRes.ok).toBe(true);
    if (!civicRes.ok) return;
    expect(
      civicRes.db.moderationQueue.find((t) => t.id === pendingTicket.id)
        ?.caseStage,
    ).toBe("investigating");
  });

  it("MW10 analytics, JSON backup/restore validation, CSV formula neutralization, URL sanitization, and EN/ID i18n parity", () => {
    const db = createSeedDatabase();
    const analytics = computeEmpireAnalytics(db);
    expect(analytics.worlds.length).toBe(9);
    expect(analytics.roles.length).toBe(3);
    expect(
      analytics.moderation.resolutionRatePercent >= 0 &&
        analytics.moderation.resolutionRatePercent <= 100,
    ).toBe(true);
    expect(analytics.topCitizens.length).toBeGreaterThanOrEqual(1);

    const snapshotJson = exportEmpireSnapshot(db);
    const restored = validateAndImportEmpireSnapshot(snapshotJson);
    expect(restored.ok).toBe(true);
    if (restored.ok) {
      expect(restored.db.worlds.length).toBe(9);
      expect(restored.db.version).toBe(2);
    }

    const badJson = validateAndImportEmpireSnapshot('{"broken":true}');
    expect(badJson.ok).toBe(false);

    const dbWithFormulaLog = {
      ...db,
      auditLogs: [
        {
          id: "log-formula",
          actorId: "usr-admin",
          actorName: '=HYPERLINK("http://evil")',
          action: "TEST_ACTION",
          target: "Test Target",
          detail: "+SUM(A1:A2)",
          createdAt: "2026-01-01",
        },
        ...db.auditLogs,
      ],
    };
    const csv = exportAuditLogsCsv(dbWithFormulaLog);
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).toContain("'+SUM(A1:A2)");

    const metricsCsv = exportWorldMetricsCsv(db);
    expect(metricsCsv.toLowerCase()).toContain("moonwitness");

    expect(sanitizeSafeUrl("https://a-l-l-a-h.com/docs")).toBe(
      "https://a-l-l-a-h.com/docs",
    );
    expect(sanitizeSafeUrl("javascript:alert(1)")).toBeNull();
    expect(
      sanitizeSafeUrl("data:text/html,<script>alert(1)</script>"),
    ).toBeNull();

    const enKeys = Object.keys(EMPIRE_TRANSLATIONS.en).sort();
    const idKeys = Object.keys(EMPIRE_TRANSLATIONS.id).sort();
    expect(enKeys).toEqual(idKeys);
    expect(translateEmpire("en", "nav.portal")).not.toBe("");
    expect(translateEmpire("id", "nav.portal")).not.toBe("");
  });
});
