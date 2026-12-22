// What a page of an origin stored in the browser, read out and written back by code that runs in a blank page of that
// origin: what `localStorage` holds, and the databases of `indexedDB`, where many sites keep a sign-in.

/** One database: its stores and their rows. The rows are texts only the code below reads. */
export type Stored = {
  readonly local: readonly (readonly [string, string])[];
  readonly databases: readonly unknown[];
};

/** Turns a value a page stored into JSON and back. What has no copy, such as a key the browser will not give out, fails,
 *  and its row is left out. */
const CODING = String.raw`
  const bytes = (b) => { let s = ""; for (const x of new Uint8Array(b.buffer ?? b, b.byteOffset ?? 0, b.byteLength)) s += String.fromCharCode(x); return btoa(s); };
  const back = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
  const out = (v, on = []) => {
    if (v === null || typeof v === "string" || typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v) && !Object.is(v, -0))) return v;
    if (v === undefined) return ["u"];
    if (typeof v === "number") return ["n", Object.is(v, -0) ? "-0" : String(v)];
    if (typeof v === "bigint") return ["i", String(v)];
    if (on.includes(v)) throw new Error("a value within itself");
    const within = [...on, v];
    if (Array.isArray(v)) return ["a", v.map((x) => out(x, within))];
    if (v instanceof Date) return ["d", v.getTime()];
    if (v instanceof Map) return ["m", [...v].map(([k, x]) => [out(k, within), out(x, within)])];
    if (v instanceof Set) return ["s", [...v].map((x) => out(x, within))];
    if (v instanceof ArrayBuffer) return ["b", bytes(v)];
    if (ArrayBuffer.isView(v)) return ["v", v.constructor.name, bytes(v)];
    const proto = Object.getPrototypeOf(v);
    if (proto !== Object.prototype && proto !== null) throw new Error("no copy of it can be made");
    return ["o", Object.entries(v).map(([k, x]) => [k, out(x, within)])];
  };
  const into = (v) => {
    if (!Array.isArray(v)) return v;
    const [kind, held, more] = v;
    switch (kind) {
      case "n": return Number(held);
      case "i": return BigInt(held);
      case "a": return held.map(into);
      case "d": return new Date(held);
      case "m": return new Map(held.map(([k, x]) => [into(k), into(x)]));
      case "s": return new Set(held.map(into));
      case "b": return back(held);
      case "v": return new globalThis[held](back(more));
      case "o": return Object.fromEntries(held.map(([k, x]) => [k, into(x)]));
      default: return undefined;
    }
  };
  const done = (asked) => new Promise((resolve, reject) => {
    asked.onsuccess = () => resolve(asked.result);
    asked.onerror = asked.onblocked = () => reject(asked.error);
  });
`;

/** Answers, as JSON, all that this page's origin stored. */
export const READ_STORED = `(async () => {
  ${CODING}
  const local = Object.entries(localStorage);
  const databases = [];
  for (const { name, version } of await indexedDB.databases()) {
    const db = await done(indexedDB.open(name));
    const stores = [];
    for (const store of db.objectStoreNames) {
      const at = db.transaction(store).objectStore(store);
      const [keys, values] = await Promise.all([done(at.getAllKeys()), done(at.getAll())]);
      const rows = [];
      keys.forEach((key, i) => { try { rows.push([at.keyPath === null ? out(key) : null, out(values[i])]); } catch {} });
      const indexes = [...at.indexNames].map((index) => { const { keyPath, unique, multiEntry } = at.index(index); return { index, keyPath, unique, multiEntry }; });
      stores.push({ store, keyPath: at.keyPath, auto: at.autoIncrement, indexes, rows });
    }
    db.close();
    databases.push({ name, version, stores });
  }
  return JSON.stringify({ local, databases });
})()`;

/** Writes back what `READ_STORED` answered. */
export const writeStored = (stored: Stored): string => `(async () => {
  ${CODING}
  const { local, databases } = ${JSON.stringify(stored)};
  for (const [name, value] of local) localStorage.setItem(name, value);
  for (const { name, version, stores } of databases) {
    const asked = indexedDB.open(name, version);
    asked.onupgradeneeded = () => {
      for (const { store, keyPath, auto, indexes } of stores) {
        const made = asked.result.createObjectStore(store, { keyPath, autoIncrement: auto });
        for (const { index, keyPath, unique, multiEntry } of indexes) made.createIndex(index, keyPath, { unique, multiEntry });
      }
    };
    const db = await done(asked);
    if (stores.length > 0) {
      const tx = db.transaction(stores.map(({ store }) => store), "readwrite");
      const over = new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
      for (const { store, rows } of stores)
        for (const [key, value] of rows) key === null ? tx.objectStore(store).put(into(value)) : tx.objectStore(store).put(into(value), into(key));
      await over;
    }
    db.close();
  }
})()`;
