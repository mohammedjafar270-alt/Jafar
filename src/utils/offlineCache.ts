import { ChatMessage, DailyHighlightPost, HighlightReaction } from '../types';

const DB_NAME = 'bestie_bestu_offline_cache';
const DB_VERSION = 1;

const STORE_HIGHLIGHTS = 'highlights';
const STORE_REACTIONS = 'highlightReactions';
const STORE_MESSAGES = 'messages';
const STORE_META = 'meta';

export type CacheStoreKey = 'highlights' | 'highlightReactions' | 'messages';

function openCacheDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }

  return new Promise(resolve => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_HIGHLIGHTS)) {
          db.createObjectStore(STORE_HIGHLIGHTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_REACTIONS)) {
          db.createObjectStore(STORE_REACTIONS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_MESSAGES)) {
          db.createObjectStore(STORE_MESSAGES, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, { keyPath: 'key' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readAllFromStore<T>(storeName: string): Promise<T[] | null> {
  const db = await openCacheDB();
  if (!db) return null;

  return new Promise(resolve => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();

      req.onsuccess = () => {
        const result = req.result as T[];
        resolve(Array.isArray(result) && result.length > 0 ? result : null);
      };
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

async function replaceStoreContents<T>(
  storeName: string,
  metaKey: CacheStoreKey,
  items: T[]
): Promise<void> {
  const db = await openCacheDB();
  if (!db) return;

  return new Promise(resolve => {
    try {
      const tx = db.transaction([storeName, STORE_META], 'readwrite');
      const store = tx.objectStore(storeName);
      const metaStore = tx.objectStore(STORE_META);

      store.clear();
      items.forEach(item => {
        store.put(item);
      });
      metaStore.put({ key: metaKey, updatedAt: Date.now(), count: items.length });

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

async function upsertRecord<T>(
  storeName: string,
  metaKey: CacheStoreKey,
  item: T
): Promise<void> {
  const db = await openCacheDB();
  if (!db) return;

  return new Promise(resolve => {
    try {
      const tx = db.transaction([storeName, STORE_META], 'readwrite');
      tx.objectStore(storeName).put(item);
      tx.objectStore(STORE_META).put({ key: metaKey, updatedAt: Date.now() });

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

async function deleteRecord(
  storeName: string,
  metaKey: CacheStoreKey,
  id: string
): Promise<void> {
  const db = await openCacheDB();
  if (!db) return;

  return new Promise(resolve => {
    try {
      const tx = db.transaction([storeName, STORE_META], 'readwrite');
      tx.objectStore(storeName).delete(id);
      tx.objectStore(STORE_META).put({ key: metaKey, updatedAt: Date.now() });

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function getCachedHighlights(): Promise<DailyHighlightPost[] | null> {
  const items = await readAllFromStore<DailyHighlightPost>(STORE_HIGHLIGHTS);
  if (!items) return null;
  return [...items].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function cacheHighlights(items: DailyHighlightPost[]): Promise<void> {
  return replaceStoreContents(STORE_HIGHLIGHTS, 'highlights', items);
}

export function upsertCachedHighlight(item: DailyHighlightPost): Promise<void> {
  return upsertRecord(STORE_HIGHLIGHTS, 'highlights', item);
}

export async function getCachedHighlightReactions(): Promise<HighlightReaction[] | null> {
  return readAllFromStore<HighlightReaction>(STORE_REACTIONS);
}

export function cacheHighlightReactions(items: HighlightReaction[]): Promise<void> {
  return replaceStoreContents(STORE_REACTIONS, 'highlightReactions', items);
}

export function upsertCachedHighlightReaction(item: HighlightReaction): Promise<void> {
  return upsertRecord(STORE_REACTIONS, 'highlightReactions', item);
}

export function deleteCachedHighlightReaction(id: string): Promise<void> {
  return deleteRecord(STORE_REACTIONS, 'highlightReactions', id);
}

export async function getCachedMessages(): Promise<ChatMessage[] | null> {
  const items = await readAllFromStore<ChatMessage>(STORE_MESSAGES);
  if (!items) return null;
  return [...items]
    .map(m => ({ ...m, reactions: Array.isArray(m.reactions) ? m.reactions : [] }))
    .sort((a, b) => (a.id > b.id ? 1 : -1));
}

export function cacheMessages(items: ChatMessage[]): Promise<void> {
  return replaceStoreContents(STORE_MESSAGES, 'messages', items);
}

export function upsertCachedMessage(item: ChatMessage): Promise<void> {
  return upsertRecord(STORE_MESSAGES, 'messages', item);
}

export async function getCacheMetadata(): Promise<Record<string, number>> {
  const db = await openCacheDB();
  if (!db) return {};

  return new Promise(resolve => {
    try {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).getAll();
      req.onsuccess = () => {
        const rows = (req.result || []) as { key: string; updatedAt?: number }[];
        const map: Record<string, number> = {};
        rows.forEach(r => {
          if (r.key && typeof r.updatedAt === 'number') {
            map[r.key] = r.updatedAt;
          }
        });
        resolve(map);
      };
      req.onerror = () => resolve({});
      tx.oncomplete = () => db.close();
    } catch {
      db.close();
      resolve({});
    }
  });
}
