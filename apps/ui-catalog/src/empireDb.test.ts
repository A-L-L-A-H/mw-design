import test from "node:test";
import assert from "node:assert/strict";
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

test("seed database populates all 9 Worlds, 36 world entries, 6 users, 12 posts, and moderation queue", () => {
  const db = createSeedDatabase();
  assert.equal(db.version, EMPIRE_DB_VERSION);
  assert.equal(db.worlds.length, 9);
  assert.equal(db.users.length, 6);
  assert.equal(db.worldItems.length, 36);
  assert.equal(db.posts.length, 12);
  assert.ok(db.comments.length >= 10);
  assert.equal(db.moderationQueue.length, 4);
  assert.ok(db.notifications.length >= 3);

  for (const world of db.worlds) {
    const items = db.worldItems.filter((item) => item.worldId === world.id);
    assert.equal(items.length, 4, `Expected 4 seeded items for world ${world.id}`);
  }

  const stats = computeEmpireStats(db);
  assert.equal(stats.totalUsers, 6);
  assert.equal(stats.liveWorlds, 9);
  assert.equal(stats.pendingModeration, 2);
});

test("SSO login, role switch, registration, logout, and RBAC guards enforce access boundaries", () => {
  const seed = createSeedDatabase();
  assert.equal(getActiveUser(seed), null);
  assert.equal(canAccessAdmin(getActiveUser(seed)), false);

  const badLogin = authenticateUser(seed, "admin@a-l-l-a-h.com", "wrong");
  assert.equal(badLogin.ok, false);

  const adminLogin = authenticateUser(seed, "admin@a-l-l-a-h.com", "empire123");
  assert.equal(adminLogin.ok, true);
  if (!adminLogin.ok) return;
  assert.equal(canAccessAdmin(getActiveUser(adminLogin.db)), true);

  const memberLogin = loginAsRole(adminLogin.db, "member");
  assert.equal(memberLogin.ok, true);
  if (!memberLogin.ok) return;
  assert.equal(canAccessAdmin(getActiveUser(memberLogin.db)), false);

  const reg = registerUser(memberLogin.db, {
    name: "Bilal Witness",
    email: "bilal@example.com",
    password: "password123",
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;
  assert.equal(getActiveUser(reg.db)?.email, "bilal@example.com");
  assert.equal(reg.db.users.length, 7);

  const loggedOut = logoutUser(reg.db);
  assert.equal(getActiveUser(loggedOut), null);
});

test("world workspace mutations (join, bookmark, add item, upvote) persist via localStorage", () => {
  const storage = createMemoryStorage();
  const initial = loadEmpireDb(storage);
  const login = loginAsRole(initial, "creator");
  assert.equal(login.ok, true);
  if (!login.ok) return;

  let db = toggleJoinWorld(login.db, login.user.id, "arsy");
  assert.ok(getActiveUser(db)?.joinedWorldIds.includes("arsy"));

  db = toggleBookmarkItem(db, login.user.id, "wi-ar-1");
  assert.ok(getActiveUser(db)?.bookmarkedItemIds.includes("wi-ar-1"));

  const added = addWorldItem(db, login.user.id, {
    worldId: "arsy",
    title: "Live Relay Check #09",
    category: "Relay",
    body: "Verified clean relay signal from Southeast Asia node.",
  });
  assert.equal(added.ok, true);
  if (!added.ok) return;
  db = upvoteWorldItem(added.db, added.item.id);
  const updatedItem = db.worldItems.find((i) => i.id === added.item.id);
  assert.equal(updatedItem?.votes, 2);

  saveEmpireDb(db, storage);
  assert.ok(storage.getItem(EMPIRE_DB_STORAGE_KEY));

  const reloaded = loadEmpireDb(storage);
  assert.equal(reloaded.activeUserId, login.user.id);
  assert.ok(reloaded.worldItems.some((i) => i.title === "Live Relay Check #09"));

  const reset = resetEmpireDb(storage);
  assert.equal(reset.activeUserId, null);
  assert.equal(reset.worldItems.length, 36);
});

test("Community post, comment, profile edit, and flag-to-Admin moderation sync end-to-end", () => {
  const loginMember = loginAsRole(createSeedDatabase(), "member");
  assert.equal(loginMember.ok, true);
  if (!loginMember.ok) return;

  const created = createCommunityPost(loginMember.db, loginMember.user.id, {
    worldId: "sidra",
    title: "New Study Note on Optics",
    body: "Sharing structured notes from the Sidra astronomy branch.",
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const replied = addCommentToPost(
    created.db,
    loginMember.user.id,
    created.post.id,
    "Following up with diagram references.",
  );
  assert.equal(replied.ok, true);
  if (!replied.ok) return;

  const profileUpdated = updateUserProfile(replied.db, loginMember.user.id, {
    name: "Tariq Al-Sidra",
    bio: "Updated bio from Community profile.",
  });
  assert.equal(profileUpdated.ok, true);
  if (!profileUpdated.ok) return;
  assert.equal(
    profileUpdated.db.posts.find((p) => p.id === created.post.id)?.authorName,
    "Tariq Al-Sidra",
  );

  const flagged = flagContentForModeration(profileUpdated.db, loginMember.user.id, {
    sourceType: "post",
    targetId: created.post.id,
    targetTitle: created.post.title,
    worldId: "sidra",
    reason: "Testing moderation pipeline resolution",
  });
  assert.equal(flagged.ok, true);
  if (!flagged.ok) return;
  assert.equal(
    flagged.db.posts.find((p) => p.id === created.post.id)?.status,
    "flagged",
  );

  const forbidden = adminResolveModeration(
    flagged.db,
    loginMember.user.id,
    flagged.ticket.id,
    "removed",
    "Should fail",
  );
  assert.equal(forbidden.ok, false);

  const resolved = adminResolveModeration(
    flagged.db,
    "usr-admin",
    flagged.ticket.id,
    "removed",
    "Removed during QA check.",
  );
  assert.equal(resolved.ok, true);
  if (!resolved.ok) return;
  assert.equal(
    resolved.db.posts.find((p) => p.id === created.post.id)?.status,
    "removed",
  );
  assert.equal(resolved.db.auditLogs[0]?.action, "MODERATION_REMOVED");

  const worldEdit = adminUpdateWorld(resolved.db, "usr-admin", "sidra", {
    status: "maintenance",
    tagline: "Upgrading Tree of Knowledge index",
  });
  assert.equal(worldEdit.ok, true);
  if (!worldEdit.ok) return;
  assert.equal(
    worldEdit.db.worlds.find((w) => w.id === "sidra")?.status,
    "maintenance",
  );

  const userEdit = adminUpdateUser(worldEdit.db, "usr-admin", "usr-zayd", {
    role: "creator",
  });
  assert.equal(userEdit.ok, true);
  if (!userEdit.ok) return;
  assert.equal(
    userEdit.db.users.find((u) => u.id === "usr-zayd")?.role,
    "creator",
  );

  const createdByAdmin = adminCreateUser(userEdit.db, "usr-admin", {
    name: "Farah Curator",
    email: "farah@a-l-l-a-h.com",
    role: "creator",
  });
  assert.equal(createdByAdmin.ok, true);
});

test("single-door hash router parses and serializes all 5 top-level views plus MW5 deep-links deterministically", () => {
  assert.deepEqual(parseEmpireHash(""), { view: "portal" });
  assert.deepEqual(parseEmpireHash("#world/sidra"), {
    view: "world",
    worldId: "sidra",
  });
  assert.deepEqual(parseEmpireHash("#world/moonwitness/item/wi-mw-1"), {
    view: "world",
    worldId: "moonwitness",
    itemId: "wi-mw-1",
  });
  assert.deepEqual(parseEmpireHash("#community/profile"), {
    view: "community",
    tab: "profile",
  });
  assert.deepEqual(parseEmpireHash("#community/post/post-1"), {
    view: "community",
    tab: "feed",
    postId: "post-1",
  });
  assert.deepEqual(parseEmpireHash("#admin/moderation"), {
    view: "admin",
    tab: "moderation",
  });
  assert.deepEqual(parseEmpireHash("#admin/analytics"), {
    view: "admin",
    tab: "analytics",
  });
  assert.deepEqual(parseEmpireHash("#sdk-quickstart"), {
    view: "docs",
    sectionId: "sdk-quickstart",
  });

  assert.equal(serializeEmpireRoute({ view: "portal" }), "");
  assert.equal(
    serializeEmpireRoute({ view: "world", worldId: "rocksoul-dx", itemId: "wi-rs-1" }),
    "#world/rocksoul-dx/item/wi-rs-1",
  );
  assert.equal(
    serializeEmpireRoute({ view: "community", tab: "discussions", postId: "post-1" }),
    "#community/post/post-1",
  );
  assert.equal(
    serializeEmpireRoute({ view: "admin", tab: "analytics" }),
    "#admin/analytics",
  );
});

test("MW5 Local Engine v1 -> v2 migration preserves custom records while enriching v2 metadata and notifications", () => {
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
        worldId: "sidra" as const,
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
  assert.equal(migrated.version, 2);
  assert.equal(migrated.activeUserId, "usr-creator");
  assert.ok(migrated.worldItems.some((item) => item.id === "wi-custom-v1"));
  assert.ok(migrated.notifications.length >= 1);
  assert.equal(migrated.preferences.locale, "en");
  assert.ok(storage.getItem(EMPIRE_DB_STORAGE_KEY));

  const directMig = migrateEmpireDbV1ToV2(fakeV1);
  assert.equal(directMig.version, 2);
});

test("MW5 global searchAcrossEmpire indexes Worlds, World Items, Posts, Citizens, and DOCS", () => {
  const db = createSeedDatabase();
  const docs = [
    { id: "sdk-quickstart", label: "SDK Quickstart", title: "MoonWitness UI SDK Quickstart" },
    { id: "foundations", label: "Foundations", title: "Color & Typography Foundations" },
  ];

  const broad = searchAcrossEmpire(db, "", docs, 4);
  assert.ok(broad.some((h) => h.group === "worlds"));
  assert.ok(broad.some((h) => h.group === "docs"));

  const sidraHits = searchAcrossEmpire(db, "Sidra", docs, 5);
  assert.ok(sidraHits.some((h) => h.group === "worlds" && h.route.view === "world"));
  assert.ok(sidraHits.some((h) => h.group === "items"));

  const sdkHits = searchAcrossEmpire(db, "Quickstart", docs, 5);
  assert.ok(
    sdkHits.some(
      (h) => h.group === "docs" && h.route.view === "docs" && h.route.sectionId === "sdk-quickstart",
    ),
  );
});

test("MW5/MW6/MW7 interactive studios: notifications, XP quest steps, Canon notes, Sidra branches, and Civic Protection stage sync", () => {
  let db = createSeedDatabase();
  const localeUpdated = setEmpireLocale(db, "id");
  assert.equal(localeUpdated.preferences.locale, "id");
  db = localeUpdated;

  const firstNotif = db.notifications.find((n) => !n.read);
  assert.ok(firstNotif);
  if (firstNotif) {
    db = markNotificationRead(db, firstNotif.id);
    assert.equal(db.notifications.find((n) => n.id === firstNotif.id)?.read, true);
  }
  db = markAllNotificationsRead(db, "usr-admin");
  assert.equal(
    db.notifications.filter((n) => n.userId === "usr-admin" && !n.read).length,
    0,
  );

  // World 05 RockSoul DX XP & Quest Step toggle (+25 XP per step)
  const beforeXp = getUserXpAndLevel(db, "usr-zayd").xp;
  db = toggleQuestStep(db, "usr-zayd", "wi-rs-1", 0);
  const afterXp = getUserXpAndLevel(db, "usr-zayd").xp;
  assert.equal(afterXp, beforeXp + 25);

  // World 07 Sin Can Canon personal annotation
  db = saveCanonAnnotation(db, "usr-zayd", "wi-sc-1", "Key takeaway on light and verification.");
  assert.equal(
    db.userProgress.canonAnnotationsByUserId["usr-zayd"]?.["wi-sc-1"],
    "Key takeaway on light and verification.",
  );

  // World 04 Sidra Knowledge Tree branch
  const branchRes = addKnowledgeBranch(
    db,
    "usr-creator",
    "wi-sd-1",
    "Islamic Optics & Camera Obscura",
    "Connecting Ibn al-Haytham experimental method to Sidra light tree.",
  );
  assert.equal(branchRes.ok, true);
  if (!branchRes.ok) return;
  assert.equal(branchRes.item.parentNodeId, "wi-sd-1");
  db = branchRes.db;

  // World 09 Angel With Shotgun Civic Protection stage advance (synced with Moderation Queue)
  const pendingTicket = db.moderationQueue.find((t) => t.status === "pending");
  assert.ok(pendingTicket);
  if (!pendingTicket) return;
  const civicRes = advanceCivicCaseStage(db, "usr-admin", pendingTicket.id, "investigating");
  assert.equal(civicRes.ok, true);
  if (!civicRes.ok) return;
  assert.equal(
    civicRes.db.moderationQueue.find((t) => t.id === pendingTicket.id)?.caseStage,
    "investigating",
  );
});

test("MW10 analytics, JSON backup/restore validation, CSV formula neutralization, URL sanitization, and EN/ID i18n parity", () => {
  const db = createSeedDatabase();
  const analytics = computeEmpireAnalytics(db);
  assert.equal(analytics.worlds.length, 9);
  assert.equal(analytics.roles.length, 3);
  assert.ok(
    analytics.moderation.resolutionRatePercent >= 0 &&
      analytics.moderation.resolutionRatePercent <= 100,
  );
  assert.ok(analytics.topCitizens.length >= 1);

  // JSON export & restore round-trip
  const snapshotJson = exportEmpireSnapshot(db);
  const restored = validateAndImportEmpireSnapshot(snapshotJson);
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.db.worlds.length, 9);
    assert.equal(restored.db.version, 2);
  }

  // Malformed JSON rejection
  const badJson = validateAndImportEmpireSnapshot('{"broken":true}');
  assert.equal(badJson.ok, false);

  // CSV formula neutralization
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
  assert.ok(csv.includes("'=HYPERLINK"));
  assert.ok(csv.includes("'+SUM(A1:A2)"));

  const metricsCsv = exportWorldMetricsCsv(db);
  assert.ok(metricsCsv.toLowerCase().includes("moonwitness"));

  // Safe URL sanitizer
  assert.equal(sanitizeSafeUrl("https://a-l-l-a-h.com/docs"), "https://a-l-l-a-h.com/docs");
  assert.equal(sanitizeSafeUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeSafeUrl("data:text/html,<script>alert(1)</script>"), null);

  // Bilingual EN/ID 100% key parity
  const enKeys = Object.keys(EMPIRE_TRANSLATIONS.en).sort();
  const idKeys = Object.keys(EMPIRE_TRANSLATIONS.id).sort();
  assert.deepEqual(enKeys, idKeys);
  assert.notEqual(translateEmpire("en", "nav.portal"), "");
  assert.notEqual(translateEmpire("id", "nav.portal"), "");
});
