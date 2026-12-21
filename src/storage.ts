import { CachedVideoData, DEFAULT_SETTINGS, SubFlowSettings } from "./types";

const SETTINGS_KEY = "subflow_settings_v2";
const IDB_NAME = "subflow_cache_db";
const IDB_STORE = "videos";

function hasChromeStorage(): boolean {
  return typeof chrome !== "undefined" && Boolean(chrome.storage && chrome.storage.local);
}

export async function getSettings(): Promise<SubFlowSettings> {
  const normalize = (saved: Partial<SubFlowSettings>): SubFlowSettings => {
    const merged: SubFlowSettings = { ...DEFAULT_SETTINGS, ...saved };
    // Migrate legacy `obsidianVault` value (where users often typed a subfolder name) to `obsidianFolder`
    if (merged.obsidianVault && !merged.obsidianFolder) {
      merged.obsidianFolder = merged.obsidianVault;
    }
    merged.obsidianVault = "";
    return merged;
  };

  if (hasChromeStorage()) {
    return new Promise((resolve) => {
      chrome.storage.local.get([SETTINGS_KEY], (res) => {
        resolve(normalize(res[SETTINGS_KEY] || {}));
      });
    });
  }
  try {
    const raw = localStorage.getItem(SETTINGS_KEY) || "";
    if (raw) {
      return normalize(JSON.parse(raw));
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(partial: Partial<SubFlowSettings>): Promise<SubFlowSettings> {
  const current = await getSettings();
  const merged: SubFlowSettings = {
    ...current,
    ...partial,
    llmBaseUrl: (partial.llmBaseUrl ?? current.llmBaseUrl).trim().replace(/\/+$/, ""),
    asrBaseUrl: (partial.asrBaseUrl ?? current.asrBaseUrl).trim().replace(/\/+$/, ""),
  };

  if (hasChromeStorage()) {
    await new Promise<void>((resolve) => {
      chrome.storage.local.set({ [SETTINGS_KEY]: merged }, () => resolve());
    });
    return merged;
  }

  localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
  return merged;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: "video_id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getCachedVideo(videoId: string): Promise<CachedVideoData | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(videoId);
      req.onsuccess = () => resolve((req.result as CachedVideoData) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveCachedVideo(data: CachedVideoData): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(data);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore IndexedDB quota errors
  }
}

export async function deleteCachedVideo(videoId: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(videoId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}
