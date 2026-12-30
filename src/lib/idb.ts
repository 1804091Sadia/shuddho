// Tiny promise wrapper around IndexedDB: one database, several key-value stores.
// Falls back to an in-memory map when IndexedDB is unavailable (private mode, old WebViews).

type Mem = Map<string, unknown>;

export class KV<T> {
  private db: Promise<IDBDatabase | null>;
  private mem: Mem = new Map();
  private store: string;

  constructor(dbName: string, store: string, stores: string[], version = 1) {
    this.store = store;
    this.db = new Promise((resolve) => {
      try {
        const req = indexedDB.open(dbName, version);
        req.onupgradeneeded = () => {
          for (const s of stores) if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  private async tx<R>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<R>): Promise<R | undefined> {
    const db = await this.db;
    if (!db) return undefined;
    return new Promise((resolve, reject) => {
      const t = db.transaction(this.store, mode);
      const req = fn(t.objectStore(this.store));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async get(key: string): Promise<T | undefined> {
    const db = await this.db;
    if (!db) return this.mem.get(key) as T | undefined;
    return (await this.tx('readonly', (s) => s.get(key))) as T | undefined;
  }

  async set(key: string, value: T): Promise<void> {
    const db = await this.db;
    if (!db) {
      this.mem.set(key, value);
      return;
    }
    await this.tx('readwrite', (s) => s.put(value, key));
  }

  async del(key: string): Promise<void> {
    const db = await this.db;
    if (!db) {
      this.mem.delete(key);
      return;
    }
    await this.tx('readwrite', (s) => s.delete(key));
  }

  async all(): Promise<T[]> {
    const db = await this.db;
    if (!db) return [...this.mem.values()] as T[];
    return ((await this.tx('readonly', (s) => s.getAll())) ?? []) as T[];
  }

  async clear(): Promise<void> {
    const db = await this.db;
    if (!db) {
      this.mem.clear();
      return;
    }
    await this.tx('readwrite', (s) => s.clear());
  }
}
