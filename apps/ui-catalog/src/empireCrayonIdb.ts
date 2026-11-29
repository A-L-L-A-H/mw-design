export interface SavedCrayonPoster {
  id: string;
  title: string;
  dataUrl: string;
  stickerCount: number;
  createdAt: string;
}

const DB_NAME = "mw-empire-crayon-studio";
const STORE_NAME = "posters";
const DB_VERSION = 1;

let memoryFallback: SavedCrayonPoster[] = [];

function openCrayonDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function listCrayonPosters(): Promise<SavedCrayonPoster[]> {
  const db = await openCrayonDb();
  if (!db) return [...memoryFallback];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result)
          ? (req.result as SavedCrayonPoster[])
          : [];
        rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        resolve(rows);
      };
      req.onerror = () => resolve([...memoryFallback]);
    } catch {
      resolve([...memoryFallback]);
    }
  });
}

export async function saveCrayonPoster(
  poster: SavedCrayonPoster,
): Promise<SavedCrayonPoster[]> {
  memoryFallback = [
    poster,
    ...memoryFallback.filter((item) => item.id !== poster.id),
  ].slice(0, 12);
  const db = await openCrayonDb();
  if (!db) return [...memoryFallback];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(poster);
      tx.oncomplete = async () => resolve(await listCrayonPosters());
      tx.onerror = () => resolve([...memoryFallback]);
    } catch {
      resolve([...memoryFallback]);
    }
  });
}

export async function deleteCrayonPoster(
  id: string,
): Promise<SavedCrayonPoster[]> {
  memoryFallback = memoryFallback.filter((item) => item.id !== id);
  const db = await openCrayonDb();
  if (!db) return [...memoryFallback];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = async () => resolve(await listCrayonPosters());
      tx.onerror = () => resolve([...memoryFallback]);
    } catch {
      resolve([...memoryFallback]);
    }
  });
}
