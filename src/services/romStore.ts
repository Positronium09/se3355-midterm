const DB_NAME = "pokedex-play";
const STORE = "files";

export interface StoredGame {
  rom: File;
  patch: File | null;
}

function OpenDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function Run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await OpenDb();
  return new Promise((resolve, reject) => {
    const request = action(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function LoadGame(): Promise<StoredGame | null> {
  const game = await Run<StoredGame | undefined>("readonly", s =>
    s.get("game")
  );
  return game ?? null;
}

export function SaveGame(game: StoredGame): Promise<IDBValidKey> {
  return Run("readwrite", s => s.put(game, "game"));
}

export function ClearGame(): Promise<undefined> {
  return Run("readwrite", s => s.delete("game"));
}

export async function ReadRomTitle(rom: Blob): Promise<string> {
  const bytes = new Uint8Array(await rom.slice(0x134, 0x144).arrayBuffer());
  let title = "";
  for (const b of bytes) {
    if (b === 0 || b >= 0x80) break;
    title += String.fromCharCode(b);
  }
  return title.trim();
}
