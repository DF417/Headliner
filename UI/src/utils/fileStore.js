// Recent-files library in IndexedDB (no dependencies).
//
// Each opened file is stored with its bytes so it can be reopened from the
// dashboard after a reload. Records are keyed by name + size + lastModified,
// so opening the same file again updates it instead of adding a duplicate.
// Only the most recent HISTORY_LIMIT files are kept.

const DB_NAME = "headliner";
const DB_VERSION = 1;
const STORE = "files";
export const HISTORY_LIMIT = 6;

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

export function fileId(file) {
  return `${file.name}|${file.size}|${file.lastModified}`;
}

let persistRequested = false;

// Save (or refresh) a file in the library and mark it as just opened.
export async function importFile(file) {
  // Ask the browser not to evict our files under storage pressure (best effort)
  if (!persistRequested) {
    persistRequested = true;
    navigator.storage?.persist?.().catch(() => {});
  }

  const id = fileId(file);
  await run("readwrite", (store) =>
    store.put({
      id,
      name: file.name,
      type: file.type,
      size: file.size,
      lastModified: file.lastModified,
      blob: file,
      openedAt: Date.now(),
    })
  );
  await prune();
  return id;
}

// Recent files, newest first, without their bytes.
export async function listFiles() {
  const records = await run("readonly", (store) => store.getAll());
  return records
    .map(({ blob, ...meta }) => meta)
    .sort((a, b) => b.openedAt - a.openedAt);
}

// Load a stored file as a File and mark it as just opened. Returns null if it's gone.
export async function openStoredFile(id) {
  const record = await run("readonly", (store) => store.get(id));
  if (!record) return null;

  await run("readwrite", (store) => store.put({ ...record, openedAt: Date.now() }));

  return new File([record.blob], record.name, {
    type: record.type,
    lastModified: record.lastModified,
  });
}

export function removeFile(id) {
  return run("readwrite", (store) => store.delete(id));
}

async function prune() {
  const files = await listFiles();
  await Promise.all(files.slice(HISTORY_LIMIT).map((file) => removeFile(file.id)));
}
