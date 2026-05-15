import type { LogEntry } from "./types";

const DB_NAME = "revelio";
const STORE_NAME = "logs";
const DB_VERSION = 1;

const openDatabase = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const runTransaction = async <T>(
  mode: IDBTransactionMode,
  action: (
    store: IDBObjectStore,
    setResult: (value: T) => void,
    reject: (reason?: unknown) => void,
  ) => void,
): Promise<T> => {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    let result!: T;

    transaction.onabort = () => reject(transaction.error);
    transaction.onerror = () => reject(transaction.error);
    transaction.oncomplete = () => {
      database.close();
      resolve(result);
    };

    action(
      store,
      (value) => {
        result = value;
      },
      reject,
    );
  });
};

export const listLogs = async (): Promise<LogEntry[]> =>
  runTransaction("readonly", (store, resolve, reject) => {
    const request = store.getAll();

    request.onsuccess = () => {
      const logs = (request.result as LogEntry[]).sort(
        (left, right) =>
          new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime(),
      );
      resolve(logs);
    };

    request.onerror = () => reject(request.error);
  });

export const upsertLog = async (entry: LogEntry): Promise<void> =>
  runTransaction("readwrite", (store, resolve, reject) => {
    const request = store.put(entry);
    request.onsuccess = () => resolve(undefined);
    request.onerror = () => reject(request.error);
  });

export const deleteLog = async (id: string): Promise<void> =>
  runTransaction("readwrite", (store, resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve(undefined);
    request.onerror = () => reject(request.error);
  });

export const replaceAllLogs = async (entries: LogEntry[]): Promise<void> =>
  runTransaction("readwrite", (store, resolve, reject) => {
    const clearRequest = store.clear();

    clearRequest.onerror = () => reject(clearRequest.error);
    clearRequest.onsuccess = () => {
      entries.forEach((entry) => store.put(entry));
      resolve(undefined);
    };
  });
