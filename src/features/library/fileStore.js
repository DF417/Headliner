// File library in IndexedDB (no dependencies).
//
// Every imported file is stored with its bytes so it can be reopened after a
// reload. Records are keyed by name + size + lastModified, so importing the
// same file again updates it instead of adding a duplicate.
//
// Record: { id, name, type, size, lastModified, blob, addedAt, openedAt }
//   openedAt is null until the file is opened (or after it's removed from
//   the recent list); the dashboard's recent cards are the newest openedAt.

const DB_NAME = "headliner";
const DB_VERSION = 1;
const STORE = "files";
export const HISTORY_LIMIT = 6; // recent cards shown on the dashboard

let dbPromise;

function openDb() {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).catch((error) => {
    dbPromise = undefined; // allow a retry later
    throw error;
  });
  return dbPromise;
}

// Run one request in its own transaction and resolve once it's committed.
async function run(mode, makeRequest) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = makeRequest(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

// Read-modify-write one record in a single transaction.
// `change(existing)` returns the new record, or nothing to leave it alone.
async function update(id, change) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    let result;
    const get = store.get(id);
    get.onsuccess = () => {
      result = change(get.result);
      if (result) store.put(result);
    };
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export function fileId(file) {
  return `${file.name}|${file.size}|${file.lastModified}`;
}

let persistRequested = false;

// Add (or refresh) a file in the library. With { open: true } it's also
// marked as just opened, so it shows in the recent cards.
export async function importFile(file, { open = false } = {}) {
  // Ask the browser not to evict our files under storage pressure (best effort)
  if (!persistRequested) {
    persistRequested = true;
    navigator.storage?.persist?.().catch(() => {});
  }

  const now = Date.now();
  const id = fileId(file);
  await update(id, (existing) => ({
    addedAt: existing?.addedAt ?? existing?.openedAt ?? now,
    openedAt: open ? now : existing?.openedAt ?? null,
    id,
    name: file.name,
    type: file.type,
    size: file.size,
    lastModified: file.lastModified,
    blob: file,
  }));
  return id;
}

// Every file in the library, without its bytes, in no particular order.
export async function listFiles() {
  const records = await run("readonly", (store) => store.getAll());
  return records.map(({ blob, ...meta }) => ({ ...meta, addedAt: meta.addedAt ?? meta.openedAt }));
}

// Load a stored file as a File and mark it as just opened. Returns null if it's gone.
export async function openStoredFile(id) {
  const record = await update(id, (existing) => existing && { ...existing, openedAt: Date.now() });
  if (!record) return null;
  return new File([record.blob], record.name, {
    type: record.type,
    lastModified: record.lastModified,
  });
}

// Take a file off the recent cards but keep it in the library.
export function forgetOpened(id) {
  return update(id, (existing) => existing && { ...existing, openedAt: null });
}

// Delete a file from the library entirely.
export function removeFile(id) {
  return run("readwrite", (store) => store.delete(id));
}
