import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "@moonwitness/ui/components/toast";
import {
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
  exportEmpireSnapshot,
  flagContentForModeration,
  getActiveUser,
  getUserXpAndLevel,
  loadEmpireDb,
  loginAsRole,
  logoutUser,
  markAllNotificationsRead,
  markNotificationRead,
  registerUser,
  resetEmpireDb,
  saveCanonAnnotation,
  saveEmpireDb,
  setEmpireLocale,
  toggleBookmarkItem,
  toggleJoinWorld,
  toggleLikePost,
  toggleQuestStep,
  updateUserProfile,
  upvoteWorldItem,
  validateAndImportEmpireSnapshot,
  type CivicCaseStage,
  type EmpireAnalytics,
  type EmpireDatabase,
  type EmpireLocale,
  type EmpireNotification,
  type EmpireRole,
  type EmpireStats,
  type EmpireUser,
  type EmpireUserStatus,
  type ModerationSourceType,
  type WorldOperationalStatus,
} from "./empireDb.js";
import { translateEmpire, type EmpireTranslationKey } from "./empireI18n.js";

export interface EmpireStoreValue {
  db: EmpireDatabase;
  activeUser: EmpireUser | null;
  isAdmin: boolean;
  stats: EmpireStats;
  analytics: EmpireAnalytics;
  locale: EmpireLocale;
  setLocale: (next: EmpireLocale) => void;
  t: (key: EmpireTranslationKey) => string;
  activeUserXp: { xp: number; level: number; nextLevelXp: number; completedSteps: string[] };
  userNotifications: EmpireNotification[];
  unreadNotificationCount: number;
  authDialogOpen: boolean;
  authDialogPrompt: string | null;
  commandPaletteOpen: boolean;
  notificationsOpen: boolean;
  openAuthDialog: (prompt?: string) => void;
  closeAuthDialog: () => void;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  openNotifications: () => void;
  closeNotifications: () => void;
  markNotificationAsRead: (id: string) => void;
  markAllUserNotificationsRead: () => void;
  signIn: (email: string, password: string) => { ok: boolean; error?: string };
  signInDemoRole: (role: EmpireRole) => { ok: boolean; error?: string };
  signUp: (input: {
    name: string;
    email: string;
    password: string;
  }) => { ok: boolean; error?: string };
  signOut: () => void;
  toggleWorldMembership: (worldId: string) => void;
  toggleItemBookmark: (itemId: string) => void;
  publishWorldItem: (payload: {
    worldId: string;
    title: string;
    category: string;
    body: string;
  }) => { ok: boolean; error?: string };
  voteWorldItem: (itemId: string) => void;
  toggleUserQuestStep: (itemId: string, stepIndex: number) => void;
  saveUserCanonAnnotation: (itemId: string, note: string) => void;
  createKnowledgeBranch: (
    parentNodeId: string | null,
    title: string,
    body: string,
  ) => { ok: boolean; error?: string };
  moveCivicCaseStage: (
    ticketId: string,
    stage: CivicCaseStage,
  ) => { ok: boolean; error?: string };
  publishPost: (payload: {
    worldId: string;
    title: string;
    body: string;
  }) => { ok: boolean; error?: string };
  togglePostLike: (postId: string) => void;
  replyToPost: (postId: string, body: string) => { ok: boolean; error?: string };
  reportContent: (payload: {
    sourceType: ModerationSourceType;
    targetId: string;
    targetTitle: string;
    worldId: string;
    reason: string;
  }) => { ok: boolean; error?: string };
  saveProfile: (patch: { name: string; bio: string }) => {
    ok: boolean;
    error?: string;
  };
  updateUserAsAdmin: (
    targetUserId: string,
    patch: { role?: EmpireRole; status?: EmpireUserStatus },
  ) => { ok: boolean; error?: string };
  createUserAsAdmin: (input: {
    name: string;
    email: string;
    role: EmpireRole;
  }) => { ok: boolean; error?: string };
  updateWorldAsAdmin: (
    worldId: string,
    patch: {
      status?: WorldOperationalStatus;
      tagline?: string;
      summaryEn?: string;
      summaryId?: string;
    },
  ) => { ok: boolean; error?: string };
  resolveModerationAsAdmin: (
    ticketId: string,
    decision: "approved" | "removed",
    note: string,
  ) => { ok: boolean; error?: string };
  exportDatabaseSnapshot: () => string;
  importDatabaseSnapshot: (rawJson: string) => { ok: boolean; error?: string };
  resetDemoDatabase: () => void;
}

const EmpireStoreContext = createContext<EmpireStoreValue | null>(null);

function getBrowserStorage() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function EmpireStoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<EmpireDatabase>(() =>
    loadEmpireDb(getBrowserStorage()),
  );
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authDialogPrompt, setAuthDialogPrompt] = useState<string | null>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const commitDb = useCallback(
    (updater: EmpireDatabase | ((prev: EmpireDatabase) => EmpireDatabase)) => {
      setDb((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        saveEmpireDb(next, getBrowserStorage());
        return next;
      });
    },
    [],
  );

  useEffect(() => {
    saveEmpireDb(db, getBrowserStorage());
  }, [db]);

  // Global Cmd+K / Ctrl+K shortcut for Empire Command Palette
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        if (document.querySelector(".catalog-shell")) return;
        event.preventDefault();
        setCommandPaletteOpen((open) => !open);
      }
      if (event.altKey && event.key.toLowerCase() === "t") {
        event.preventDefault();
        setNotificationsOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeUser = useMemo(() => getActiveUser(db), [db]);
  const isAdmin = useMemo(() => canAccessAdmin(activeUser), [activeUser]);
  const stats = useMemo(() => computeEmpireStats(db), [db]);
  const analytics = useMemo(() => computeEmpireAnalytics(db), [db]);
  const locale: EmpireLocale = db.preferences?.locale === "id" ? "id" : "en";

  const setLocale = useCallback(
    (next: EmpireLocale) => {
      commitDb((prev) => setEmpireLocale(prev, next));
    },
    [commitDb],
  );

  const t = useCallback(
    (key: EmpireTranslationKey) => translateEmpire(locale, key),
    [locale],
  );

  const activeUserXp = useMemo(
    () =>
      activeUser
        ? getUserXpAndLevel(db, activeUser.id)
        : { xp: 0, level: 1, nextLevelXp: 100, completedSteps: [] },
    [activeUser, db],
  );

  const userNotifications = useMemo(() => {
    if (!activeUser) return [];
    return db.notifications.filter((n) => n.userId === activeUser.id);
  }, [activeUser, db.notifications]);

  const unreadNotificationCount = useMemo(
    () => userNotifications.filter((n) => !n.read).length,
    [userNotifications],
  );

  const openAuthDialog = useCallback((prompt?: string) => {
    setAuthDialogPrompt(prompt ?? null);
    setAuthDialogOpen(true);
  }, []);

  const closeAuthDialog = useCallback(() => {
    setAuthDialogOpen(false);
    setAuthDialogPrompt(null);
  }, []);

  const openCommandPalette = useCallback(() => setCommandPaletteOpen(true), []);
  const closeCommandPalette = useCallback(() => setCommandPaletteOpen(false), []);
  const openNotifications = useCallback(() => setNotificationsOpen(true), []);
  const closeNotifications = useCallback(() => setNotificationsOpen(false), []);

  const markNotificationAsRead = useCallback(
    (id: string) => {
      commitDb((prev) => markNotificationRead(prev, id));
    },
    [commitDb],
  );

  const markAllUserNotificationsRead = useCallback(() => {
    if (!activeUser) return;
    commitDb((prev) => markAllNotificationsRead(prev, activeUser.id));
    toast.success(
      locale === "id" ? "Semua notifikasi ditandai sudah dibaca." : "All notifications marked read.",
    );
  }, [activeUser, commitDb, locale]);

  const signIn = useCallback(
    (email: string, password: string) => {
      const res = authenticateUser(db, email, password);
      if (!res.ok) return { ok: false, error: res.error };
      commitDb(res.db);
      setAuthDialogOpen(false);
      setAuthDialogPrompt(null);
      toast.success(`Signed in as ${res.user.name} (${res.user.role})`);
      return { ok: true };
    },
    [commitDb, db],
  );

  const signInDemoRole = useCallback(
    (role: EmpireRole) => {
      const res = loginAsRole(db, role);
      if (!res.ok) return { ok: false, error: res.error };
      commitDb(res.db);
      setAuthDialogOpen(false);
      setAuthDialogPrompt(null);
      toast.success(`Active session: ${res.user.name} (${res.user.role})`);
      return { ok: true };
    },
    [commitDb, db],
  );

  const signUp = useCallback(
    (input: { name: string; email: string; password: string }) => {
      const res = registerUser(db, input);
      if (!res.ok) return { ok: false, error: res.error };
      commitDb(res.db);
      setAuthDialogOpen(false);
      setAuthDialogPrompt(null);
      toast.success(`Welcome to the Empire, ${res.user.name}!`);
      return { ok: true };
    },
    [commitDb, db],
  );

  const signOut = useCallback(() => {
    commitDb((prev) => logoutUser(prev));
    toast.success("Signed out of Empire SSO session.");
  }, [commitDb]);

  const toggleWorldMembership = useCallback(
    (worldId: string) => {
      if (!activeUser) {
        openAuthDialog("Sign in to join or leave a World.");
        return;
      }
      const wasJoined = activeUser.joinedWorldIds.includes(worldId);
      commitDb((prev) => toggleJoinWorld(prev, activeUser.id, worldId));
      toast.success(wasJoined ? "Left world membership." : "Joined world membership!");
    },
    [activeUser, commitDb, openAuthDialog],
  );

  const toggleItemBookmark = useCallback(
    (itemId: string) => {
      if (!activeUser) {
        openAuthDialog("Sign in to save bookmarks to your profile.");
        return;
      }
      const exists = activeUser.bookmarkedItemIds.includes(itemId);
      commitDb((prev) => toggleBookmarkItem(prev, activeUser.id, itemId));
      toast.success(exists ? "Removed from bookmarks." : "Saved to your bookmarks.");
    },
    [activeUser, commitDb, openAuthDialog],
  );

  const publishWorldItem = useCallback(
    (payload: { worldId: string; title: string; category: string; body: string }) => {
      if (!activeUser) {
        openAuthDialog("Sign in to publish entries in this World.");
        return { ok: false, error: "Sign in required." };
      }
      const res = addWorldItem(db, activeUser.id, payload);
      if (!res.ok) return { ok: false, error: res.error };
      commitDb(res.db);
      toast.success(`Published "${res.item.title}".`);
      return { ok: true };
    },
    [activeUser, commitDb, db, openAuthDialog],
  );

  const voteWorldItem = useCallback(
    (itemId: string) => {
      commitDb((prev) => upvoteWorldItem(prev, itemId));
    },
    [commitDb],
  );

  const toggleUserQuestStep = useCallback(
    (itemId: string, stepIndex: number) => {
      if (!activeUser) {
        openAuthDialog("Sign in to track quest progress and earn Citizen XP.");
        return;
      }
      const key = `${itemId}:${stepIndex}`;
      const had = (db.userProgress.completedQuestStepsByUserId[activeUser.id] ?? []).includes(key);
      commitDb((prev) => toggleQuestStep(prev, activeUser.id, itemId, stepIndex));
      toast.success(had ? "Milestone unchecked (-25 XP)." : "Milestone completed (+25 XP)!");
    },
    [activeUser, commitDb, db.userProgress.completedQuestStepsByUserId, openAuthDialog],
  );

  const saveUserCanonAnnotation = useCallback(
    (itemId: string, note: string) => {
      if (!activeUser) {
        openAuthDialog("Sign in to save personal Canon study annotations.");
        return;
      }
      commitDb((prev) => saveCanonAnnotation(prev, activeUser.id, itemId, note));
      toast.success("Study annotation saved.");
    },
    [activeUser, commitDb, openAuthDialog],
  );

  const createKnowledgeBranch = useCallback(
    (parentNodeId: string | null, title: string, body: string) => {
      if (!activeUser) {
        openAuthDialog("Sign in to add a branch to the Sidra Knowledge Tree.");
        return { ok: false, error: "Sign in required." };
      }
      const res = addKnowledgeBranch(db, activeUser.id, parentNodeId, title, body);
      if (!res.ok) return { ok: false, error: res.error };
      commitDb(res.db);
      toast.success(`Added branch "${res.item.title}" to Sidra.`);
      return { ok: true };
    },
    [activeUser, commitDb, db, openAuthDialog],
  );

  const moveCivicCaseStage = useCallback(
    (ticketId: string, stage: CivicCaseStage) => {
      if (!activeUser) {
        openAuthDialog("Sign in as Super Admin to move Civic Protection cases.");
        return { ok: false, error: "Sign in required." };
      }
      const res = advanceCivicCaseStage(db, activeUser.id, ticketId, stage);
      if (!res.ok) {
        toast.error(res.error);
        return { ok: false, error: res.error };
      }
      commitDb(res.db);
      toast.success(`Case moved to ${stage}.`);
      return { ok: true };
    },
    [activeUser, commitDb, db, openAuthDialog],
  );

  const publishPost = useCallback(
    (payload: { worldId: string; title: string; body: string }) => {
      if (!activeUser) {
        openAuthDialog("Sign in to publish in the Community feed.");
        return { ok: false, error: "Sign in required." };
      }
      const res = createCommunityPost(db, activeUser.id, payload);
      if (!res.ok) return { ok: false, error: res.error };
      commitDb(res.db);
      toast.success("Community post published.");
      return { ok: true };
    },
    [activeUser, commitDb, db, openAuthDialog],
  );

  const togglePostLike = useCallback(
    (postId: string) => {
      if (!activeUser) {
        openAuthDialog("Sign in to support posts.");
        return;
      }
      commitDb((prev) => toggleLikePost(prev, activeUser.id, postId));
    },
    [activeUser, commitDb, openAuthDialog],
  );

  const replyToPost = useCallback(
    (postId: string, body: string) => {
      if (!activeUser) {
        openAuthDialog("Sign in to post a reply.");
        return { ok: false, error: "Sign in required." };
      }
      const res = addCommentToPost(db, activeUser.id, postId, body);
      if (!res.ok) return { ok: false, error: res.error };
      commitDb(res.db);
      toast.success("Reply added.");
      return { ok: true };
    },
    [activeUser, commitDb, db, openAuthDialog],
  );

  const reportContent = useCallback(
    (payload: {
      sourceType: ModerationSourceType;
      targetId: string;
      targetTitle: string;
      worldId: string;
      reason: string;
    }) => {
      if (!activeUser) {
        openAuthDialog("Sign in to submit a report to the Moderation Queue.");
        return { ok: false, error: "Sign in required." };
      }
      const res = flagContentForModeration(db, activeUser.id, payload);
      if (!res.ok) return { ok: false, error: res.error };
      commitDb(res.db);
      toast.success("Report sent to the Admin Moderation Queue.");
      return { ok: true };
    },
    [activeUser, commitDb, db, openAuthDialog],
  );

  const saveProfile = useCallback(
    (patch: { name: string; bio: string }) => {
      if (!activeUser) {
        openAuthDialog("Sign in to edit your profile.");
        return { ok: false, error: "Sign in required." };
      }
      const res = updateUserProfile(db, activeUser.id, patch);
      if (!res.ok) return { ok: false, error: res.error };
      commitDb(res.db);
      toast.success("Profile updated.");
      return { ok: true };
    },
    [activeUser, commitDb, db, openAuthDialog],
  );

  const updateUserAsAdmin = useCallback(
    (targetUserId: string, patch: { role?: EmpireRole; status?: EmpireUserStatus }) => {
      if (!activeUser) return { ok: false, error: "Sign in required." };
      const res = adminUpdateUser(db, activeUser.id, targetUserId, patch);
      if (!res.ok) {
        toast.error(res.error);
        return { ok: false, error: res.error };
      }
      commitDb(res.db);
      toast.success("User account updated.");
      return { ok: true };
    },
    [activeUser, commitDb, db],
  );

  const createUserAsAdmin = useCallback(
    (input: { name: string; email: string; role: EmpireRole }) => {
      if (!activeUser) return { ok: false, error: "Sign in required." };
      const res = adminCreateUser(db, activeUser.id, input);
      if (!res.ok) return { ok: false, error: res.error };
      commitDb(res.db);
      toast.success(`Created demo user ${res.user.name}.`);
      return { ok: true };
    },
    [activeUser, commitDb, db],
  );

  const updateWorldAsAdmin = useCallback(
    (
      worldId: string,
      patch: {
        status?: WorldOperationalStatus;
        tagline?: string;
        summaryEn?: string;
        summaryId?: string;
      },
    ) => {
      if (!activeUser) return { ok: false, error: "Sign in required." };
      const res = adminUpdateWorld(db, activeUser.id, worldId, patch);
      if (!res.ok) {
        toast.error(res.error);
        return { ok: false, error: res.error };
      }
      commitDb(res.db);
      toast.success("World configuration saved and synced.");
      return { ok: true };
    },
    [activeUser, commitDb, db],
  );

  const resolveModerationAsAdmin = useCallback(
    (ticketId: string, decision: "approved" | "removed", note: string) => {
      if (!activeUser) return { ok: false, error: "Sign in required." };
      const res = adminResolveModeration(db, activeUser.id, ticketId, decision, note);
      if (!res.ok) {
        toast.error(res.error);
        return { ok: false, error: res.error };
      }
      commitDb(res.db);
      toast.success(
        decision === "approved"
          ? "Ticket approved & content kept live."
          : "Ticket resolved & content removed.",
      );
      return { ok: true };
    },
    [activeUser, commitDb, db],
  );

  const exportDatabaseSnapshot = useCallback(() => exportEmpireSnapshot(db), [db]);

  const importDatabaseSnapshot = useCallback(
    (rawJson: string) => {
      const res = validateAndImportEmpireSnapshot(rawJson);
      if (!res.ok) {
        toast.error(res.error);
        return { ok: false, error: res.error };
      }
      commitDb(res.db);
      toast.success("Validated Empire snapshot imported successfully.");
      return { ok: true };
    },
    [commitDb],
  );

  const resetDemoDatabase = useCallback(() => {
    const fresh = resetEmpireDb(getBrowserStorage());
    setDb(fresh);
    toast.success("Demo database reset to pristine seed state.");
  }, []);

  const value = useMemo<EmpireStoreValue>(
    () => ({
      db,
      activeUser,
      isAdmin,
      stats,
      analytics,
      locale,
      setLocale,
      t,
      activeUserXp,
      userNotifications,
      unreadNotificationCount,
      authDialogOpen,
      authDialogPrompt,
      commandPaletteOpen,
      notificationsOpen,
      openAuthDialog,
      closeAuthDialog,
      openCommandPalette,
      closeCommandPalette,
      openNotifications,
      closeNotifications,
      markNotificationAsRead,
      markAllUserNotificationsRead,
      signIn,
      signInDemoRole,
      signUp,
      signOut,
      toggleWorldMembership,
      toggleItemBookmark,
      publishWorldItem,
      voteWorldItem,
      toggleUserQuestStep,
      saveUserCanonAnnotation,
      createKnowledgeBranch,
      moveCivicCaseStage,
      publishPost,
      togglePostLike,
      replyToPost,
      reportContent,
      saveProfile,
      updateUserAsAdmin,
      createUserAsAdmin,
      updateWorldAsAdmin,
      resolveModerationAsAdmin,
      exportDatabaseSnapshot,
      importDatabaseSnapshot,
      resetDemoDatabase,
    }),
    [
      db,
      activeUser,
      isAdmin,
      stats,
      analytics,
      locale,
      setLocale,
      t,
      activeUserXp,
      userNotifications,
      unreadNotificationCount,
      authDialogOpen,
      authDialogPrompt,
      commandPaletteOpen,
      notificationsOpen,
      openAuthDialog,
      closeAuthDialog,
      openCommandPalette,
      closeCommandPalette,
      openNotifications,
      closeNotifications,
      markNotificationAsRead,
      markAllUserNotificationsRead,
      signIn,
      signInDemoRole,
      signUp,
      signOut,
      toggleWorldMembership,
      toggleItemBookmark,
      publishWorldItem,
      voteWorldItem,
      toggleUserQuestStep,
      saveUserCanonAnnotation,
      createKnowledgeBranch,
      moveCivicCaseStage,
      publishPost,
      togglePostLike,
      replyToPost,
      reportContent,
      saveProfile,
      updateUserAsAdmin,
      createUserAsAdmin,
      updateWorldAsAdmin,
      resolveModerationAsAdmin,
      exportDatabaseSnapshot,
      importDatabaseSnapshot,
      resetDemoDatabase,
    ],
  );

  return (
    <EmpireStoreContext.Provider value={value}>
      {children}
    </EmpireStoreContext.Provider>
  );
}

export function useEmpireStore(): EmpireStoreValue {
  const ctx = useContext(EmpireStoreContext);
  if (!ctx) {
    throw new Error("useEmpireStore must be used inside <EmpireStoreProvider>");
  }
  return ctx;
}
