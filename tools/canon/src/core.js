// The canon's reads and writes, over a D1 database (or the Node stand-in in d1-node.js).
// Structural rules only: whether a change is the right change is the architecture role's judgment.
import { RELS, REASON_RELS, KINDS, STANDINGS, BUILTIN_PROPERTIES, QUESTION_KINDS, KEY_RE, newKey, newId } from "./vocab.js";

export class CanonError extends Error {
  constructor(message, details) { super(message); this.details = details; }
}

const now = () => new Date().toISOString();
const ENTRY_FIELDS = ["key", "parent", "pos", "kind", "standing", "title", "why", "body", "status"];
const all = async (db, sql, ...args) => (await db.prepare(sql).bind(...args).all()).results;
const one = (db, sql, ...args) => db.prepare(sql).bind(...args).first();

// ---------- reads ----------

export const getEntry = (db, key) =>
  one(db, `SELECT ${ENTRY_FIELDS.join(", ")} FROM entry WHERE key = ?`, key);

// The chain from an entry's parent up to its top branch, nearest first.
export async function ancestors(db, key) {
  return all(db, `
    WITH RECURSIVE up(key, parent, title, kind, depth) AS (
      SELECT e.key, e.parent, e.title, e.kind, 1 FROM entry e
        WHERE e.key = (SELECT parent FROM entry WHERE key = ?)
      UNION ALL
      SELECT e.key, e.parent, e.title, e.kind, up.depth + 1 FROM entry e JOIN up ON e.key = up.parent
        WHERE up.depth < 32)
    SELECT key, title, kind, depth FROM up ORDER BY depth`, key);
}

export async function children(db, key) {
  const where = key ? "parent = ?" : "parent IS NULL";
  return all(db, `SELECT key, kind, standing, title,
      (SELECT COUNT(*) FROM entry c WHERE c.parent = e.key AND c.status = 'current') AS children
    FROM entry e WHERE ${where} AND status = 'current' ORDER BY pos, title`, ...(key ? [key] : []));
}

// Own and inherited properties; the nearest setting wins.
export async function properties(db, key) {
  const chain = [{ key, depth: 0 }, ...(await ancestors(db, key))];
  const out = {};
  for (const a of chain) {
    for (const p of await all(db, "SELECT name, value FROM property WHERE key = ?", a.key)) {
      if (!(p.name in out)) out[p.name] = a.depth === 0 ? { value: p.value } : { value: p.value, from: a.key };
    }
  }
  return out;
}

// Entries that lie over this one: applies_to links aimed at it or at any group above it.
export async function overlays(db, key) {
  const targets = [key, ...(await ancestors(db, key)).map((a) => a.key)];
  const marks = targets.map(() => "?").join(",");
  return all(db, `SELECT l.src AS key, e.title, e.kind, l.dst AS via FROM link l JOIN entry e ON e.key = l.src
    WHERE l.rel = 'applies_to' AND l.dst IN (${marks}) AND e.status = 'current' ORDER BY e.title`, ...targets);
}

export async function show(db, key) {
  if (!KEY_RE.test(key || "")) throw new CanonError(`not a key: ${key}`);
  const e = await getEntry(db, key);
  if (!e) throw new CanonError(`no entry ${key}`);
  const up = await ancestors(db, key);
  const out = {
    ...e,
    path: up.slice().reverse().map((a) => ({ key: a.key, title: a.title })),
    properties: await properties(db, key),
    overlays: await overlays(db, key),
    links: await all(db, `SELECT l.rel, l.dst AS key, e.title FROM link l JOIN entry e ON e.key = l.dst
      WHERE l.src = ? ORDER BY l.rel, e.title`, key),
    linked_from: await all(db, `SELECT l.rel, l.src AS key, e.title FROM link l JOIN entry e ON e.key = l.src
      WHERE l.dst = ? AND l.rel != 'applies_to' ORDER BY l.rel, e.title`, key),
    assets: await all(db, "SELECT id, kind, caption, object FROM asset WHERE key = ?", key),
    open_questions: (await one(db, "SELECT COUNT(*) AS n FROM question WHERE key = ? AND state = 'open'", key)).n,
    last_change: await one(db, `SELECT c.id, c.at, c.authority, c.reason FROM history h JOIN change c ON c.id = h.change
      WHERE h.key = ? AND c.state IN ('applied', 'backed_out') ORDER BY c.seq DESC LIMIT 1`, key),
  };
  if (e.parent) {
    const g = await getEntry(db, e.parent);
    out.preamble = { key: g.key, title: g.title, why: g.why, body: g.body };
  }
  out.children = await children(db, key);
  return out;
}

// Reasons, followed upward through because, serves and meets.
export async function why(db, key, maxDepth = 4) {
  const seen = new Set([key]);
  const out = [];
  let frontier = [key];
  for (let depth = 1; depth <= maxDepth && frontier.length; depth++) {
    const next = [];
    for (const k of frontier) {
      const rows = await all(db, `SELECT l.rel, l.dst AS key, e.title, e.kind, e.why FROM link l
        JOIN entry e ON e.key = l.dst WHERE l.src = ? AND l.rel IN (${REASON_RELS.map(() => "?").join(",")})
        AND e.status = 'current'`, k, ...REASON_RELS);
      for (const r of rows) {
        if (seen.has(r.key)) continue;
        seen.add(r.key);
        out.push({ ...r, from: k, depth });
        next.push(r.key);
      }
    }
    frontier = next;
  }
  return out;
}

function ftsQuery(q) {
  const words = (q.match(/[\p{L}\p{N}]+/gu) || []).slice(0, 12);
  return words.map((w) => `"${w}"`).join(" ");
}

export async function find(db, q, limit = 20) {
  const m = ftsQuery(q || "");
  if (!m) return [];
  const rows = await all(db, `SELECT f.key, e.kind, e.standing, e.title FROM entry_fts f JOIN entry e ON e.key = f.key
    WHERE entry_fts MATCH ? AND e.status = 'current' ORDER BY bm25(entry_fts, 0, 10.0, 3.0, 1.0) LIMIT ?`, m, limit);
  for (const r of rows) r.path = (await ancestors(db, r.key)).reverse().map((a) => a.title).join(" › ");
  return rows;
}

export async function history(db, key) {
  return all(db, `SELECT c.id, c.at, c.by, c.role, c.authority, c.reason, c.source, c.state, c.ops, h.op, h.target, h.before, h.after
    FROM history h JOIN change c ON c.id = h.change WHERE h.key = ? ORDER BY c.seq, h.n`, key);
}

// One change: what it did, and for each entry whom it gave notices and whom it looked at and asked nothing. `notices` is
// null for a change that doesn't say; `owes` is what one that isn't applied says.
export async function change(db, id) {
  const c = await one(db, "SELECT id, at, by, role, authority, reason, source, state, ops, approved_at, backs_out FROM change WHERE id = ?", id);
  if (!c) throw new CanonError(`no change ${id}`);
  const { notices: kept = null, owes = null } = JSON.parse(c.ops);
  const did = await all(db, "SELECT h.op, h.target, h.key, e.title FROM history h LEFT JOIN entry e ON e.key = h.key WHERE h.change = ? ORDER BY h.n", id);
  const keys = Object.entries(kept ?? {}).flatMap(([k, n]) => [k, ...n.named.map((x) => x.package), ...n.looked_at]);
  const titled = new Map((await all(db, "SELECT key, title FROM entry WHERE key IN (SELECT value FROM json_each(?))", JSON.stringify(keys))).map((e) => [e.key, e]));
  const name = (k) => (titled.has(k) ? nameOf(titled.get(k)) : k);
  return { ...c, ops: undefined, did, owes: did.length ? undefined : owes, notices: kept && Object.entries(kept).map(([key, n]) => ({ key, title: titled.get(key)?.title ?? "",
    named: n.named.map((x) => ({ ...x, name: name(x.package) })), looked_at: n.looked_at.map((p) => ({ package: p, name: name(p) })) })) };
}

// The entries recorded as coming from an old id or passage (harvest map §6 item 185): every word given must
// appear in the source's document and locator, so "strength.md R40" finds R40 of that module only.
export async function fromOld(db, text, limit = 20) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) throw new CanonError("give an old id or passage, for example: strength.md R40");
  const where = words.map(() => "(s.document || ' ' || s.locator) LIKE ? ESCAPE '\\'").join(" AND ");
  const args = words.map((w) => "%" + w.replace(/[\\%_]/g, (c) => "\\" + c) + "%");
  return all(db, `SELECT s.key, e.kind, e.title, e.status, s.document, s.locator FROM source s JOIN entry e ON e.key = s.key
    WHERE ${where} ORDER BY e.status, e.title LIMIT ?`, ...args, limit);
}

export async function sources(db, key) {
  return all(db, "SELECT document, locator FROM source WHERE key = ?", key);
}

export async function questions(db, state = "open") {
  return all(db, `SELECT q.*, e.title FROM question q LEFT JOIN entry e ON e.key = q.key
    WHERE q.state = ? ORDER BY q.at`, state);
}

// A cheap stamp of what has changed, for the viewer to poll: counts only.
export async function stamp(db) {
  return one(db, `SELECT
    (SELECT COUNT(*) FROM change WHERE state IN ('applied', 'backed_out')) AS applied,
    (SELECT COUNT(*) FROM change WHERE state = 'pending') AS pending,
    (SELECT COUNT(*) FROM change) AS changes,
    (SELECT COUNT(*) FROM question WHERE state = 'open') AS open,
    (SELECT COUNT(*) FROM notice WHERE state = 'open') AS notices,
    (SELECT COUNT(*) FROM question) || '/' || (SELECT COUNT(*) FROM question WHERE state != 'open') || '/' || (SELECT COUNT(*) FROM question WHERE state = 'folded') AS questions`);
}

export async function pending(db) {
  return all(db, "SELECT id, at, by, role, reason, source, ops FROM change WHERE state = 'pending' ORDER BY seq");
}

export async function implementsOf(db, pkg) {
  return all(db, `SELECT l.dst AS key, e.kind, e.title FROM link l JOIN entry e ON e.key = l.dst
    WHERE l.src = ? AND l.rel = 'implements' AND e.status = 'current' ORDER BY e.title`, pkg);
}

// Everything the viewer needs to draw the tree, in one read.
export async function tree(db) {
  return all(db, `SELECT e.key, e.parent, e.pos, e.kind, e.standing, e.title,
      (SELECT COUNT(*) FROM question q WHERE q.key = e.key AND q.state = 'open') AS questions
    FROM entry e WHERE e.status = 'current' ORDER BY e.parent, e.pos, e.title`);
}

// ---------- planning a fold ----------

// A working view of the canon: the database plus the fold's own changes so far.
class Working {
  constructor(db) { this.db = db; this.entries = new Map(); this.props = new Map(); this.links = new Map(); this.refs = {}; }
  async entry(key) {
    if (!this.entries.has(key)) this.entries.set(key, await getEntry(this.db, key));
    return this.entries.get(key);
  }
  async current(key, what) {
    const e = await this.entry(key);
    if (!e || e.status !== "current") throw new CanonError(`${what}: no current entry ${key}`);
    return e;
  }
  async propsOf(key) {
    if (!this.props.has(key)) {
      const m = new Map();
      for (const p of await all(this.db, "SELECT name, value FROM property WHERE key = ?", key)) m.set(p.name, p.value);
      this.props.set(key, m);
    }
    return this.props.get(key);
  }
  async hasLink(src, rel, dst) {
    const k = `${src} ${rel} ${dst}`;
    if (!this.links.has(k)) this.links.set(k, !!(await one(this.db, "SELECT 1 AS x FROM link WHERE src = ? AND rel = ? AND dst = ?", src, rel, dst)));
    return this.links.get(k);
  }
  async guarded(key) {
    for (let k = key, n = 0; k && n < 64; n++) {
      if ((await this.propsOf(k)).get("guarded") === "bob") return true;
      const e = await this.entry(k);
      k = e ? e.parent : null;
    }
    return false;
  }
  async liveChildren(key) {
    const keys = new Set((await all(this.db, "SELECT key FROM entry WHERE parent = ?", key)).map((r) => r.key));
    for (const [k, e] of this.entries) if (e && e.parent === key) keys.add(k);
    const out = [];
    for (const k of keys) { const e = await this.entry(k); if (e && e.parent === key && e.status === "current") out.push(k); }
    return out;
  }
}

function resolve(w, v) {
  if (typeof v === "string" && v.startsWith("@")) {
    if (!(v.slice(1) in w.refs)) throw new CanonError(`unknown reference ${v}`);
    return w.refs[v.slice(1)];
  }
  return v;
}

async function definedProperty(w, name) {
  if (BUILTIN_PROPERTIES.includes(name)) return true;
  const row = await one(w.db, "SELECT key FROM entry WHERE kind = 'property' AND title = ? AND status = 'current'", name);
  if (row) return true;
  for (const e of w.entries.values()) if (e && e.kind === "property" && e.title === name && e.status === "current") return true;
  return false;
}

async function duplicates(w, title, distinctFrom, foldKeys) {
  const words = (title.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter((x) => x.length >= 3);
  const found = new Map();
  const consider = (key, t) => { if (!distinctFrom.has(key) && !foldKeys.has(key)) found.set(key, t); };
  if (words.length) {
    const q = words.slice(0, 8).map((x) => `title : "${x}"`).join(" AND ");
    for (const r of await all(w.db, `SELECT f.key, e.title FROM entry_fts f JOIN entry e ON e.key = f.key
        WHERE entry_fts MATCH ? AND e.status = 'current' LIMIT 10`, q)) {
      // a one-word title collides only with an identical title
      if (words.length > 1 || r.title.trim().toLowerCase() === title.trim().toLowerCase()) consider(r.key, r.title);
    }
  }
  for (const r of await all(w.db, "SELECT key, title FROM entry WHERE lower(title) = lower(?) AND status = 'current'", title)) consider(r.key, r.title);
  return [...found].map(([key, t]) => ({ key, title: t }));
}

const snap = (e) => (e ? Object.fromEntries(ENTRY_FIELDS.map((f) => [f, e[f]])) : null);

// Validates a fold against the working view and returns its mutations.
export async function plan(db, req) {
  if (!req || !Array.isArray(req.ops) || !req.ops.length) throw new CanonError("a fold needs ops");
  if (!req.reason || !String(req.reason).trim()) throw new CanonError("a fold needs a reason");
  const w = new Working(db);
  const distinct = new Set(req.distinct_from || []);
  const foldKeys = new Set();
  const muts = [];
  let guarded = false;
  const touch = async (key) => { if (await w.guarded(key)) guarded = true; };

  for (const [i, raw] of req.ops.entries()) {
    const op = raw.op;
    const at = `op ${i + 1} (${op})`;
    if (op === "add") {
      if (!KINDS.includes(raw.kind)) throw new CanonError(`${at}: unknown kind ${raw.kind}`, { kinds: KINDS });
      const standing = raw.standing || "settled";
      if (!STANDINGS.includes(standing)) throw new CanonError(`${at}: unknown standing ${standing}`);
      if (!raw.title || !String(raw.title).trim()) throw new CanonError(`${at}: an entry needs a title`);
      const parent = raw.parent ? resolve(w, raw.parent) : null;
      if (parent) { await w.current(parent, at); await touch(parent); }
      const dups = await duplicates(w, raw.title, distinct, foldKeys);
      if (dups.length) throw new CanonError(`${at}: "${raw.title}" closely matches existing entries; read them, then fold again naming each in distinct_from if the new entry is truly distinct`, { duplicates: dups });
      let key;
      do key = newKey(); while ((await w.entry(key)) !== null || foldKeys.has(key));
      const e = { key, parent, pos: raw.pos ?? 0, kind: raw.kind, standing, title: String(raw.title).trim(),
        why: raw.why || "", body: raw.body || "", status: "current" };
      w.entries.set(key, e);
      foldKeys.add(key);
      if (raw.ref) w.refs[raw.ref] = key;
      muts.push({ target: "entry", key, op, before: null, after: snap(e) });
    } else if (op === "edit") {
      const key = resolve(w, raw.key);
      const e = await w.current(key, at);
      await touch(key);
      const after = { ...e };
      for (const f of ["title", "why", "body", "kind", "standing", "pos"]) if (f in raw) after[f] = raw[f];
      if (!KINDS.includes(after.kind)) throw new CanonError(`${at}: unknown kind ${after.kind}`);
      if (!STANDINGS.includes(after.standing)) throw new CanonError(`${at}: unknown standing ${after.standing}`);
      if (!String(after.title).trim()) throw new CanonError(`${at}: an entry needs a title`);
      w.entries.set(key, after);
      muts.push({ target: "entry", key, op, before: snap(e), after: snap(after) });
    } else if (op === "move") {
      const key = resolve(w, raw.key);
      const e = await w.current(key, at);
      const parent = raw.parent ? resolve(w, raw.parent) : null;
      await touch(key);
      if (parent) {
        await w.current(parent, at);
        await touch(parent);
        for (let k = parent, n = 0; k && n < 64; n++) {
          if (k === key) throw new CanonError(`${at}: ${key} cannot move under itself`);
          k = (await w.entry(k)).parent;
        }
      }
      const after = { ...e, parent, pos: raw.pos ?? e.pos };
      w.entries.set(key, after);
      muts.push({ target: "entry", key, op, before: snap(e), after: snap(after) });
    } else if (op === "retire") {
      const key = resolve(w, raw.key);
      const e = await w.current(key, at);
      await touch(key);
      const kids = await w.liveChildren(key);
      if (kids.length) throw new CanonError(`${at}: ${key} still has current entries under it`, { children: kids });
      // A cited entry may be retired: the citations are the builders' work list, not a block (harvest map §6 item 134).
      const after = { ...e, status: "retired" };
      w.entries.set(key, after);
      muts.push({ target: "entry", key, op, before: snap(e), after: snap(after) });
    } else if (op === "link" || op === "unlink") {
      const src = resolve(w, raw.src), dst = resolve(w, raw.dst);
      if (!RELS.includes(raw.rel)) throw new CanonError(`${at}: unknown link kind ${raw.rel}`, { rels: RELS });
      await w.current(src, at);
      await touch(src);
      const row = { src, rel: raw.rel, dst };
      const exists = await w.hasLink(src, raw.rel, dst);
      if (op === "link") {
        await w.current(dst, at);
        if (src === dst) throw new CanonError(`${at}: an entry cannot link to itself`);
        if (exists) throw new CanonError(`${at}: ${src} ${raw.rel} ${dst} already exists`);
        w.links.set(`${src} ${raw.rel} ${dst}`, true);
        muts.push({ target: "link", key: src, op, before: null, after: row });
      } else {
        if (!exists) throw new CanonError(`${at}: no link ${src} ${raw.rel} ${dst}`);
        w.links.set(`${src} ${raw.rel} ${dst}`, false);
        muts.push({ target: "link", key: src, op, before: row, after: null });
      }
    } else if (op === "prop") {
      const key = resolve(w, raw.key);
      await w.current(key, at);
      await touch(key);
      if (!(await definedProperty(w, raw.name))) throw new CanonError(`${at}: property "${raw.name}" is not defined in the canon; add an entry of kind property first`);
      const m = await w.propsOf(key);
      const before = m.has(raw.name) ? { key, name: raw.name, value: m.get(raw.name) } : null;
      const value = raw.value === null || raw.value === undefined ? null : String(raw.value);
      if (value === null) m.delete(raw.name); else m.set(raw.name, value);
      if (raw.name === "guarded") guarded = true; // setting or clearing a guard is itself guarded
      muts.push({ target: "property", key, op, before, after: value === null ? null : { key, name: raw.name, value } });
    } else if (op === "source") {
      const key = resolve(w, raw.key);
      await w.current(key, at);
      if (!raw.document) throw new CanonError(`${at}: a source needs a document`);
      muts.push({ target: "source", key, op, before: null, after: { key, document: raw.document, locator: raw.locator || "" } });
    } else if (op === "unsource") {
      // Removes a source row recorded in error; the record keeps it as this change's before.
      const key = resolve(w, raw.key);
      await w.current(key, at);
      await touch(key);
      if (!raw.document) throw new CanonError(`${at}: name the document of the source row to remove`);
      const row = await one(db, "SELECT key, document, locator FROM source WHERE key = ? AND document = ? AND locator = ?", key, raw.document, raw.locator || "");
      if (!row) throw new CanonError(`${at}: ${key} has no source ${raw.document} ${raw.locator || ""}`.trim());
      muts.push({ target: "source", key, op, before: row, after: null });
    } else if (op === "asset") {
      const key = resolve(w, raw.key);
      await w.current(key, at);
      await touch(key);
      if (!raw.kind || !raw.object) throw new CanonError(`${at}: an asset needs a kind and an object`);
      muts.push({ target: "asset", key, op, before: null, after: { id: newId("a"), key, kind: raw.kind, caption: raw.caption || "", object: raw.object } });
    } else {
      throw new CanonError(`${at}: unknown op`);
    }
  }
  return { muts, guarded, refs: w.refs };
}

// ---------- committing ----------

function statementsFor(db, m) {
  const s = [];
  if (m.target === "entry") {
    const a = m.after;
    s.push(db.prepare(`INSERT OR REPLACE INTO entry (${ENTRY_FIELDS.join(", ")}) VALUES (${ENTRY_FIELDS.map(() => "?").join(", ")})`)
      .bind(...ENTRY_FIELDS.map((f) => a[f])));
    s.push(db.prepare("DELETE FROM entry_fts WHERE key = ?").bind(a.key));
    if (a.status === "current") s.push(db.prepare("INSERT INTO entry_fts (key, title, why, body) VALUES (?, ?, ?, ?)").bind(a.key, a.title, a.why, a.body));
  } else if (m.target === "property") {
    const r = m.after || m.before;
    if (m.after) s.push(db.prepare("INSERT OR REPLACE INTO property (key, name, value) VALUES (?, ?, ?)").bind(r.key, r.name, r.value));
    else s.push(db.prepare("DELETE FROM property WHERE key = ? AND name = ?").bind(r.key, r.name));
  } else if (m.target === "link") {
    const r = m.after || m.before;
    if (m.after) s.push(db.prepare("INSERT OR IGNORE INTO link (src, rel, dst) VALUES (?, ?, ?)").bind(r.src, r.rel, r.dst));
    else s.push(db.prepare("DELETE FROM link WHERE src = ? AND rel = ? AND dst = ?").bind(r.src, r.rel, r.dst));
  } else if (m.target === "source") {
    const r = m.after || m.before;
    if (m.after) s.push(db.prepare("INSERT OR IGNORE INTO source (key, document, locator) VALUES (?, ?, ?)").bind(r.key, r.document, r.locator));
    else s.push(db.prepare("DELETE FROM source WHERE key = ? AND document = ? AND locator = ?").bind(r.key, r.document, r.locator));
  } else if (m.target === "asset") {
    const r = m.after || m.before;
    if (m.after) s.push(db.prepare("INSERT OR REPLACE INTO asset (id, key, kind, caption, object) VALUES (?, ?, ?, ?, ?)").bind(r.id, r.key, r.kind, r.caption, r.object));
    else s.push(db.prepare("DELETE FROM asset WHERE id = ?").bind(r.id));
  }
  return s;
}

const appliedCount = async (db) =>
  (await one(db, "SELECT COUNT(*) AS n FROM change WHERE state IN ('applied', 'backed_out')")).n;

async function commit(db, muts, change, { approve = false, base, notices: { told, kept }, extra = [] }) {
  const ops = Object.keys(kept).length ? JSON.stringify({ ...JSON.parse(change.ops), notices: kept }) : change.ops;
  const stmts = [
    // Refuses the whole batch if another change was applied since this one was planned.
    db.prepare(`INSERT INTO guard (ok) SELECT CASE WHEN (SELECT COUNT(*) FROM change WHERE state IN ('applied', 'backed_out')) = ? THEN 1 ELSE 0 END`).bind(base),
    db.prepare("DELETE FROM guard"),
  ];
  if (approve) {
    stmts.push(db.prepare("UPDATE change SET state = 'applied', authority = 'bob', approved_at = ?, ops = ? WHERE id = ? AND state = 'pending'").bind(now(), ops, change.id));
  } else {
    stmts.push(db.prepare(`INSERT INTO change (id, at, by, role, authority, reason, source, state, ops, backs_out)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'applied', ?, ?)`).bind(change.id, now(), change.by, change.role, change.authority,
      change.reason, change.source || "", ops, change.backs_out || null));
  }
  // The notices this change raises go in with it, so a change is never applied without them.
  const at = now();
  for (const n of told) stmts.push(noticeUpsert(db, { ...n, kind: "requirement" }, change.id, at));
  muts.forEach((m, n) => {
    stmts.push(...statementsFor(db, m));
    stmts.push(db.prepare("INSERT INTO history (change, n, key, target, op, before, after) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(change.id, n, m.key, m.target, m.op, m.before ? JSON.stringify(m.before) : null, m.after ? JSON.stringify(m.after) : null));
  });
  stmts.push(...extra);
  try {
    await db.batch(stmts);
  } catch (e) {
    if (/CHECK constraint/i.test(String(e.message))) throw new CanonError("another change landed while this one was being checked; fold again", { retry: true });
    throw e;
  }
}

const checkCaller = (who) => {
  if (!who || !who.by) throw new CanonError("a change needs the session that makes it (by)");
  if (!["architect", "bob"].includes(who.role)) throw new CanonError(`the ${who.role || "unnamed"} role does not change the canon; ask a question instead`);
};

// Applies a fold, or holds it for Bob's approval when it touches a guarded branch.
export async function fold(db, req, who) {
  checkCaller(who);
  if (req.authority === "bob") throw new CanonError("no session can give a change Bob's authority; it comes only from his own approval in the viewer");
  for (let attempt = 0; attempt < 3; attempt++) {
    const base = await appliedCount(db);
    const { muts, guarded, refs } = await plan(db, req);
    const change = { id: newId("c"), by: who.by, role: who.role, authority: "delegated", reason: req.reason,
      source: req.source || "", ops: JSON.stringify({ ...req, notices: undefined }) };
    const touched = await concerned(db, muts), asked = await askedBy(db, req, muts, refs);
    await refuseUnsaid(db, req, muts, touched, asked);
    if (guarded) {
      // Bob reads each change to an existing entry on its own; each carries its own reason (note).
      const bare = req.ops.map((o, i) => ({ o, i })).filter(({ o }) => ["edit", "move", "retire", "unlink", "prop", "unsource"].includes(o.op) && !String(o.note || "").trim());
      if (bare.length) throw new CanonError(`this change waits for Bob, and he reads each change to an existing entry on its own: give op${bare.length > 1 ? "s" : ""} ${bare.map(({ o, i }) => `${i + 1} (${o.op})`).join(", ")} a "note" saying why`);
      await db.prepare(`INSERT INTO change (id, at, by, role, authority, reason, source, state, ops)
        VALUES (?, ?, ?, ?, 'delegated', ?, ?, 'pending', ?)`).bind(change.id, now(), who.by, who.role, req.reason, change.source, change.ops).run();
      return { pending: change.id, note: "this change touches a branch guarded by Bob; it waits for his approval in the viewer" };
    }
    try {
      await commit(db, muts, change, { base, notices: telling(touched, asked) });
      return { applied: change.id, keys: refs, added: muts.filter((m) => m.op === "add").map((m) => ({ key: m.key, title: m.after.title })) };
    } catch (e) {
      if (!(e instanceof CanonError && e.details?.retry) || attempt === 2) throw e;
    }
  }
}

// A session withdraws a change it proposed that still waits for Bob; the record keeps it, marked withdrawn.
export async function withdraw(db, req, who) {
  checkCaller(who);
  if (!req.reason || !String(req.reason).trim()) throw new CanonError("withdrawing needs a reason");
  const r = await db.prepare("UPDATE change SET state = 'withdrawn', approved_at = ?, source = source || ? WHERE id = ? AND state = 'pending'")
    .bind(now(), ` (withdrawn by ${who.by}: ${req.reason})`, req.id).run();
  if (!r.meta.changes) throw new CanonError(`no pending change ${req.id}`);
  return { withdrawn: req.id };
}

// Undoes an applied change as a new change; the record keeps both.
export async function backOut(db, req, who) {
  checkCaller(who);
  if (!req.reason) throw new CanonError("a back-out needs a reason");
  const c = await one(db, "SELECT * FROM change WHERE id = ?", req.change);
  if (!c) throw new CanonError(`no change ${req.change}`);
  if (c.state !== "applied") throw new CanonError(`change ${c.id} is ${c.state}, not applied`);
  const rows = await all(db, "SELECT * FROM history WHERE change = ? ORDER BY n DESC", c.id);
  const keys = [...new Set(rows.map((r) => r.key))];
  const later = await all(db, `SELECT DISTINCT ch.id FROM history h JOIN change ch ON ch.id = h.change
    WHERE ch.seq > ? AND ch.state = 'applied' AND h.key IN (${keys.map(() => "?").join(",")})`, c.seq, ...keys);
  if (later.length) throw new CanonError(`later changes touch the same entries; back them out first`, { later: later.map((r) => r.id) });
  if (c.authority === "bob" && who.role !== "bob") {
    const id = newId("c");
    await db.prepare(`INSERT INTO change (id, at, by, role, authority, reason, source, state, ops, backs_out)
      VALUES (?, ?, ?, ?, 'delegated', ?, '', 'pending', ?, ?)`).bind(id, now(), who.by, who.role, req.reason, JSON.stringify({ backout: c.id }), c.id).run();
    return { pending: id, note: "the change being undone had Bob's authority; undoing it waits for his approval" };
  }
  const muts = rows.map((r) => {
    const before = r.after ? JSON.parse(r.after) : null;
    let after = r.before ? JSON.parse(r.before) : null;
    if (r.target === "entry" && !after) after = { ...before, status: "retired" };
    return { target: r.target, key: r.key, op: `undo ${r.op}`, before, after };
  });
  const base = await appliedCount(db);
  const change = { id: newId("c"), by: who.by, role: who.role, authority: "delegated", reason: req.reason, ops: JSON.stringify({ backout: c.id }), backs_out: c.id };
  const notices = telling(await concerned(db, muts), await askedByUndoing(db, c));
  await commit(db, muts, change, { base, notices, extra: [db.prepare("UPDATE change SET state = 'backed_out' WHERE id = ?").bind(c.id)] });
  return { applied: change.id, backed_out: c.id };
}

// Bob's own acts, from the viewer.
export async function approve(db, id) {
  const c = await one(db, "SELECT * FROM change WHERE id = ?", id);
  if (c && c.state === "applied") return { applied: id, authority: c.authority, already: true };
  if (!c || c.state !== "pending") throw new CanonError(`no pending change ${id}`);
  const req = JSON.parse(c.ops);
  if (req.backout) {
    const r = await backOut(db, { change: req.backout, reason: c.reason }, { by: "bob", role: "bob" });
    await db.prepare("UPDATE change SET state = 'rejected', approved_at = ? WHERE id = ?").bind(now(), id).run();
    return { ...r, approved: id };
  }
  try {
    const base = await appliedCount(db);
    const { muts, refs } = await plan(db, req);
    const notices = telling(await concerned(db, muts), await askedBy(db, req, muts, refs));
    await commit(db, muts, c, { approve: true, base, notices });
  } catch (e) {
    // A second approval racing the first (a double click): report the first's result, not its conflict.
    const now2 = await one(db, "SELECT state, authority FROM change WHERE id = ?", id);
    if (now2 && now2.state === "applied") return { applied: id, authority: now2.authority, already: true };
    throw e;
  }
  return { applied: id, authority: "bob" };
}

export async function reject(db, id, why = "") {
  const r = await db.prepare("UPDATE change SET state = 'rejected', approved_at = ?, source = source || ? WHERE id = ? AND state = 'pending'")
    .bind(now(), why ? ` (rejected: ${why})` : "", id).run();
  if (!r.meta.changes) throw new CanonError(`no pending change ${id}`);
  return { rejected: id };
}

// ---------- questions and citations ----------

export async function ask(db, { key, kind = "question", text }, who) {
  if (!text || !String(text).trim()) throw new CanonError("a question needs text");
  if (!QUESTION_KINDS.includes(kind)) throw new CanonError(`unknown question kind ${kind}`);
  if (key && !(await getEntry(db, key))) throw new CanonError(`no entry ${key}`);
  const id = newId("q");
  await db.prepare("INSERT INTO question (id, key, kind, text, by, at) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(id, key || null, kind, text, who.by || who.role, now()).run();
  return { asked: id };
}

export async function answer(db, { id, answer: text, folded }, who) {
  if (!["architect", "bob"].includes(who.role)) throw new CanonError("questions are answered by the architecture role");
  const r = await db.prepare("UPDATE question SET state = ?, answer = ?, answered_by = ?, answered_at = ? WHERE id = ? AND state = 'open'")
    .bind(folded ? "folded" : "answered", text, who.by || who.role, now(), id).run();
  if (!r.meta.changes) throw new CanonError(`no open question ${id}`);
  return { answered: id };
}

// Marks an answered question as applied to the canon, naming the change that applied it.
export async function applied(db, { id, change }, who) {
  if (!["architect", "bob"].includes(who.role)) throw new CanonError("questions are applied by the architecture role");
  if (!change) throw new CanonError("name the change that applied the answer");
  const r = await db.prepare("UPDATE question SET state = 'folded', answer = answer || ? WHERE id = ? AND state = 'answered'")
    .bind(`\n\n(Applied by ${who.by}, change ${change}.)`, id).run();
  if (!r.meta.changes) throw new CanonError(`no answered question ${id}`);
  return { applied: id };
}

// Fills the citation and uses indexes with what CI's extraction found. With `packages`, only those packages'
// rows are replaced (item 139: incremental by package; a package sent with no rows is emptied); without, the
// whole index is replaced. Each citation names its package, title as written and declaration, if any.
// D1 refuses a batch above 32 MiB, so the command sends the whole index as parts of some packages each, and last
// `keep`, every package there is: the rows of any other are removed.
export async function syncCitations(db, cites, { uses = [], packages: pkgs = null, keep = null } = {}) {
  const stmts = [];
  if (Array.isArray(pkgs)) {
    const marks = pkgs.map(() => "?").join(",");
    if (pkgs.length) stmts.push(db.prepare(`DELETE FROM citation WHERE package IN (${marks})`).bind(...pkgs),
      db.prepare(`DELETE FROM uses WHERE package IN (${marks})`).bind(...pkgs));
    const outside = [...cites, ...uses].find((c) => !pkgs.includes(c.package));
    if (outside) throw new CanonError(`a row for ${outside.package ?? "no package"} was sent, which is not among the packages being replaced`);
  } else {
    stmts.push(db.prepare("DELETE FROM citation"), db.prepare("DELETE FROM uses"));
  }
  if (Array.isArray(keep)) for (const table of ["citation", "uses"])
    stmts.push(db.prepare(`DELETE FROM ${table} WHERE package IS NULL OR package NOT IN (SELECT value FROM json_each(?))`).bind(JSON.stringify(keep)));
  for (const c of cites) stmts.push(db.prepare("INSERT INTO citation (key, path, line, package, title, declaration) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(c.key, c.path, c.line, c.package || null, c.title ?? null, c.declaration ?? null));
  for (const u of uses) {
    if (!u.package || !u.provider || !u.item || !u.path) throw new CanonError("a use names its package, provider, item and path");
    stmts.push(db.prepare("INSERT INTO uses (package, provider, item, path, declaration) VALUES (?, ?, ?, ?, ?)")
      .bind(u.package, u.provider, u.item, u.path, u.declaration || "(import)"));
  }
  if (stmts.length) await db.batch(stmts);
  const unknown = await all(db, `SELECT DISTINCT c.key FROM citation c LEFT JOIN entry e ON e.key = c.key
    WHERE e.key IS NULL OR e.status != 'current'`);
  return { citations: cites.length, uses: uses.length, packages: pkgs ? pkgs.length : null, not_current: unknown.map((r) => r.key) };
}

// A package's citations whose title as written differs from the entry's current title (item 190; canon 2807jn),
// and those whose entry is missing or retired: the builder's next change to the package rewrites them.
export async function stale(db, pkg) {
  return all(db, `SELECT c.key, c.path, c.line, c.declaration, c.title AS written, e.title AS title, e.status
    FROM citation c LEFT JOIN entry e ON e.key = c.key
    WHERE c.package = ? AND (e.key IS NULL OR e.status != 'current' OR c.title IS NULL OR c.title != e.title)
    ORDER BY c.path, c.line`, pkg);
}

// Who uses a package's contract items: each item, the user package, and the using declaration.
export async function usesOf(db, pkg) {
  return all(db, `SELECT u.item, u.package, e.title, u.path, u.declaration FROM uses u LEFT JOIN entry e ON e.key = u.package
    WHERE u.provider = ? ORDER BY u.item, e.title, u.path, u.declaration`, pkg);
}

// The current titles of the given keys, for comparing citations on an unmerged branch (`canon stale --local`).
export async function titles(db, keys) {
  if (!keys.length) return [];
  return all(db, `SELECT key, title, status FROM entry WHERE key IN (${keys.map(() => "?").join(",")})`, ...keys);
}

// The current package entries, for the command to tell which package a file belongs to.
export async function packages(db) {
  return all(db, "SELECT key, title FROM entry WHERE kind = 'package' AND status = 'current' ORDER BY title");
}

// ---------- update notices (docs/engineering/NOTICES-DESIGN.md) ----------

// What counts as a change to an entry's substance. A title or a position raises nothing; a move does, to the
// packages that implement a group above it before or after (it may enter or leave what they implement).
const SUBSTANCE = ["body", "why", "standing", "kind", "status", "parent"];

// The packages that have code: a citation outside their CLAUDE.md, or a use of another package's contract.
// Only these get notices; a package with no code yet is read whole by the builder who writes it.
async function livePackages(db) {
  return new Set((await all(db, `SELECT DISTINCT package FROM citation WHERE package IS NOT NULL AND (declaration IS NULL OR declaration != 'package')
    UNION SELECT DISTINCT package FROM uses`)).map((r) => r.package));
}

// What a change touches that a package may have to answer, and whom: for each entry it adds, changes in substance,
// retires or restores, the packages that cite it or implement it or a group above it; for each implements link added
// or removed, under the entry it points to, its package. A Map from the entry's key to a Map from each package to the
// key it implements, or null where it only cites. Only packages with code (livePackages) are in it.
async function concerned(db, muts) {
  const live = await livePackages(db);
  const local = new Map(), out = new Map();
  for (const m of muts) if (m.target === "entry") local.set(m.key, m.after);
  const on = (subject) => out.get(subject) ?? out.set(subject, new Map()).get(subject);
  const give = (pkg, subject, through) => { if (live.has(pkg)) on(subject).set(pkg, on(subject).get(pkg) ?? through); };
  for (const m of muts) {
    const r = m.after || m.before;
    if (m.target === "link" && r.rel === "implements") { on(r.dst); give(r.src, r.dst, r.dst); }
    if (m.target !== "entry" || (m.before && !SUBSTANCE.some((f) => m.before[f] !== m.after[f]))) continue;
    on(m.key);
    if (!live.size) continue;
    const chain = [m.key];
    for (const start of new Set([m.after.parent, m.before?.parent])) {
      for (let k = start, n = 0; k && n < 64; n++) {
        chain.push(k);
        k = local.has(k) ? local.get(k).parent : (await getEntry(db, k))?.parent;
      }
    }
    const rows = await all(db, `SELECT src AS package, dst AS through FROM link WHERE rel = 'implements' AND dst IN (${chain.map(() => "?").join(",")})
      UNION SELECT package, NULL FROM citation WHERE key = ? AND package IS NOT NULL`, ...chain, m.key);
    for (const p of rows) give(p.package, m.key, p.through);
  }
  return out;
}

const nameOf = (e) => e.title.match(/^`([^`]+)`/)?.[1] ?? e.key;

// Who a fold says still owes something (its `owes`): a Map from an entry's key to { named: [{ package, asks }] }.
async function askedBy(db, { owes = {} }, muts, refs) {
  if (!owes || typeof owes !== "object" || Array.isArray(owes)) throw new CanonError('"owes" gives, for each entry\'s key, a list of { "package", "asks" }');
  const touched = new Set(muts.flatMap((m) => (m.target === "link" ? [m.key, (m.after || m.before).dst] : [m.key])));
  const pkgs = new Map();
  for (const e of [...await packages(db), ...muts.filter((m) => m.target === "entry" && m.after.kind === "package").map((m) => m.after)]) pkgs.set(e.key, e.key).set(nameOf(e), e.key);
  const out = new Map();
  for (const [key, list] of Object.entries(owes)) {
    const subject = resolve({ refs }, key), named = [];
    if (!touched.has(subject)) throw new CanonError(`owes: this fold doesn't change ${key}`);
    if (!Array.isArray(list)) throw new CanonError(`owes, ${key}: give a list of { "package", "asks" }, or [] where no package owes anything`);
    for (const one of list) {
      const pkg = pkgs.get(resolve({ refs }, one?.package)), asks = String(one?.asks ?? "").trim();
      if (!pkg) throw new CanonError(`owes, ${key}: no current package ${one?.package}`);
      if (!asks) throw new CanonError(`owes, ${key}: say in a sentence what it asks of ${one.package} ("asks")`);
      if (named.some((n) => n.package === pkg)) throw new CanonError(`owes, ${key}: ${one.package} is named twice`);
      named.push({ package: pkg, asks });
    }
    out.set(subject, { named });
  }
  return out;
}

// Who owes something once a change is undone: the packages it named, and those that had taken or closed its notice.
// An entry for which the change named nobody and said nothing, as before folds had `owes`, is left out.
async function askedByUndoing(db, c) {
  const acted = await all(db, `SELECT DISTINCT package, subject FROM notice WHERE kind = 'requirement' AND state != 'open'
    AND EXISTS (SELECT 1 FROM json_each(notice.sources) WHERE value = ?)`, c.id);
  return new Map(Object.entries(JSON.parse(c.ops).notices ?? {}).map(([subject, was]) => {
    const named = was.named.map((n) => ({ package: n.package, asks: `Change ${c.id} is undone. It had asked: ${n.asks}` }));
    for (const a of acted) if (a.subject === subject && !named.some((n) => n.package === a.package)) named.push({ package: a.package, asks: `Change ${c.id}, of which this package had a notice, is undone.` });
    return [subject, { named, looked_at: was.looked_at.filter((p) => !named.some((n) => n.package === p)) }];
  }));
}

// The notices a change raises (`told`), and what is kept of it with the change (`kept`): for each entry the packages named,
// and those it concerns that were looked at and asked nothing. Where nothing was said of an entry, all it concerns are told.
function telling(touched, asked) {
  const told = [], kept = {};
  for (const subject of new Set([...touched.keys(), ...asked.keys()])) {
    const all = [...(touched.get(subject)?.keys() ?? [])], said = asked.get(subject);
    if (!said) { told.push(...all.map((p) => ({ package: p, subject }))); continue; }
    told.push(...said.named.map((n) => ({ package: n.package, subject, detail: n.asks })));
    kept[subject] = { named: said.named, looked_at: said.looked_at ?? all.filter((p) => !said.named.some((n) => n.package === p)) };
  }
  return { told, kept };
}

// Refuses a fold that leaves out of `owes` an entry it changes, listing for each such entry the packages to look at.
const PLACES_SHOWN = 3;
async function refuseUnsaid(db, req, muts, touched, asked) {
  const unsaid = [...touched.keys()].filter((k) => !asked.has(k));
  if (!unsaid.length) return;
  const sites = await all(db, "SELECT key, package, path, line FROM citation WHERE key IN (SELECT value FROM json_each(?)) ORDER BY path, line", JSON.stringify(unsaid));
  const names = new Map((await packages(db)).map((e) => [e.key, nameOf(e)])), details = {};
  for (const key of unsaid) {
    const added = muts.findIndex((m) => m.op === "add" && m.key === key), ref = req.ops[added]?.ref;
    const entry = added < 0 ? await getEntry(db, key) : muts[added].after;
    details[`${added < 0 ? key : ref ? `@${ref}` : `op ${added + 1} (give it a ref)`} ${entry.title}`] = [...touched.get(key)].map(([pkg, through]) => {
      const at = sites.filter((s) => s.key === key && s.package === pkg);
      const cites = at.length ? [`cites it in ${at.length}: ${at.slice(0, PLACES_SHOWN).map((s) => `${s.path}:${s.line}`).join(", ")}${at.length > PLACES_SHOWN ? ", ..." : ""}`] : [];
      return `${names.get(pkg) ?? pkg} ${[...(through ? [`implements ${through === key ? "it" : through}`] : []), ...cites].join("; ")}`;
    }).sort();
  }
  throw new CanonError('nothing was applied: the fold\'s "owes" must say, for each entry it changes, who still owes something. Look at the places below, then give each entry, under its key or @ref, a list of { "package", "asks": one sentence }, or [] where no package owes anything', details);
}

// Raises a notice, or adds the source to the open notice on the same package and subject.
// Its sender is the package whose report or contract change raised it, or for a requirement the change that did;
// a further source joins the open notice without changing who raised it.
const noticeUpsert = (db, n, source, at) =>
  db.prepare(`INSERT INTO notice (id, package, kind, subject, since, sources, detail, state, at, sender)
    VALUES (?, ?, ?, ?, ?, json_array(?), ?, 'open', ?, ?)
    ON CONFLICT (package, subject) WHERE state = 'open' DO UPDATE SET
      sources = json_insert(notice.sources, '$[#]', excluded.since),
      detail = CASE WHEN excluded.detail = '' THEN notice.detail WHEN notice.detail = '' THEN excluded.detail
        ELSE notice.detail || char(10) || char(10) || excluded.detail END`)
    .bind(newId("n"), n.package, n.kind, n.subject, source, source, n.detail || "", at, n.sender ?? (n.kind === "requirement" ? source : null));

// A requirement notice's diff: the entry as it was before the first of its sources that changed it
// (or as it is, if none did), as it is now, the changes with their reasons, and the citing sites in the package.
async function withDiff(db, row) {
  const n = { ...row, sources: JSON.parse(row.sources) };
  if (n.kind !== "requirement") return n;
  // The four reads are independent, so they run together: one round trip's wait, not four.
  const marks = n.sources.map(() => "?").join(",");
  const [entry, hist, changes, sites] = await Promise.all([
    getEntry(db, n.subject),
    all(db, `SELECT change, before FROM history WHERE change IN (${marks}) AND key = ? AND target = 'entry' ORDER BY n`, ...n.sources, n.subject),
    all(db, `SELECT id, reason FROM change WHERE id IN (${marks})`, ...n.sources),
    all(db, "SELECT path, line, declaration FROM citation WHERE key = ? AND package = ? ORDER BY path, line", n.subject, n.package),
  ]);
  const after = snap(entry);
  let before = after;
  // the entry as it was before the first of the notice's sources (in their order) that changed it
  const firstBy = new Map();
  for (const h of hist) if (!firstBy.has(h.change)) firstBy.set(h.change, h);
  const first = n.sources.find((id) => firstBy.has(id));
  if (first) { const h = firstBy.get(first); before = h.before ? JSON.parse(h.before) : null; }
  const reasons = new Map(changes.map((c) => [c.id, c.reason]));
  n.diff = { before, after, changes: n.sources.map((id) => ({ id, reason: reasons.get(id) ?? "" })), sites };
  return n;
}

const tierOrder = (a, b) => String(a.tier ?? "~").localeCompare(String(b.tier ?? "~"), undefined, { numeric: true }) || String(a.title).localeCompare(String(b.title));

// A package's notices with their diffs; without a package, the packages that have notices, with counts and tier.
export async function notices(db, { package: pkg, state = "open" } = {}) {
  if (!pkg) {
    const rows = await all(db, `SELECT n.package, e.title, COUNT(*) AS notices FROM notice n LEFT JOIN entry e ON e.key = n.package
      WHERE n.state = ? GROUP BY n.package, e.title`, state);
    for (const r of rows) r.tier = (await properties(db, r.package)).tier?.value ?? null;
    return rows.sort(tierOrder);
  }
  const rows = await all(db, "SELECT * FROM notice WHERE package = ? AND state = ? ORDER BY at, id", pkg, state);
  return Promise.all(rows.map((r) => withDiff(db, r)));
}

// ---------- notices in the viewer: grouped counts, then one group's notices a page at a time ----------

// What a notice can be grouped by, and the column each groups on. created groups by day (UTC).
const NOTICE_GROUPS = { created: "substr(n.at, 1, 10)", sender: "n.sender", receiver: "n.package", kind: "n.kind", state: "n.state" };
const NOTICE_ORDER = { kind: ["requirement", "contract", "flaw"], state: ["open", "taken", "done"] };

// The filters a group or the package choice puts on the notices: package (the receiver), sender (""
// for none known), kind, state, day (YYYY-MM-DD), and involving (a package as sender or receiver).
function noticeWhere(f) {
  const where = [], args = [];
  if (f.package) { where.push("n.package = ?"); args.push(f.package); }
  if (f.sender != null) { if (f.sender === "") where.push("n.sender IS NULL"); else { where.push("n.sender = ?"); args.push(f.sender); } }
  if (f.kind) { where.push("n.kind = ?"); args.push(f.kind); }
  if (f.state) { where.push("n.state = ?"); args.push(f.state); }
  if (f.day) { where.push("substr(n.at, 1, 10) = ?"); args.push(f.day); }
  if (f.involving) { where.push("(n.package = ? OR n.sender = ?)"); args.push(f.involving, f.involving); }
  return { sql: where.length ? "WHERE " + where.join(" AND ") : "", args };
}

const tierOf = async (db, key) => (await properties(db, key)).tier?.value ?? null;

// The counts by one field, in one GROUP BY query, with each group's name: a package by its title and tier,
// a change by its id, author and reason. Also the packages that have notices (as sender or receiver), for the filter.
export async function noticeGroups(db, { by = "state", ...filters } = {}) {
  const col = NOTICE_GROUPS[by];
  if (!col) throw new CanonError(`group notices by one of ${Object.keys(NOTICE_GROUPS).join(", ")}`);
  const w = noticeWhere(filters);
  const rows = await all(db, `SELECT ${col} AS value, COUNT(*) AS count, MAX(n.at) AS latest FROM notice n ${w.sql} GROUP BY ${col}`, ...w.args);
  const memo = new Map();
  const groups = await Promise.all(rows.map(async (r) => {
    const g = { value: r.value ?? "", count: r.count, latest: r.latest, label: r.value ?? "unknown" };
    if (by === "receiver" || by === "sender") Object.assign(g, await noticeParty(db, r.value, memo));
    return g;
  }));
  const order = NOTICE_ORDER[by];
  if (order) groups.sort((a, b) => order.indexOf(a.value) - order.indexOf(b.value));
  else if (by === "created") groups.sort((a, b) => b.value.localeCompare(a.value));
  else if (by === "receiver") groups.sort((a, b) => tierOrder({ tier: a.tier, title: a.label }, { tier: b.tier, title: b.label }));
  else groups.sort((a, b) => String(b.latest).localeCompare(String(a.latest)));
  // Each package's count, as sender or receiver (a notice it both sent and receives counts once), under the
  // same filters but the package choice itself, in one grouped query.
  const pw = noticeWhere({ ...filters, involving: null });
  const pkgs = await all(db, `SELECT p AS key, COUNT(*) AS count FROM (SELECT n.package AS p, n.id FROM notice n ${pw.sql}
    UNION SELECT n.sender, n.id FROM notice n ${pw.sql}) WHERE p IS NOT NULL GROUP BY p`, ...pw.args, ...pw.args);
  const packages = (await Promise.all(pkgs.map(async ({ key, count }) => {
    const party = await noticeParty(db, key, memo);
    return party.party === "package" ? { key, title: party.label, tier: party.tier ?? null, count } : null;
  }))).filter(Boolean);
  packages.sort(tierOrder);
  return { by, total: groups.reduce((t, g) => t + g.count, 0), groups, packages };
}

// Who a sender or receiver is: a package (title, tier), a change (id, author, reason), or unknown. Given a
// memo (a Map), each party is looked up once per request, however many notices name it.
function noticeParty(db, value, memo) {
  if (!memo) return lookupParty(db, value);
  if (!memo.has(value)) memo.set(value, lookupParty(db, value));
  return memo.get(value);
}
async function lookupParty(db, value) {
  if (!value) return { label: "unknown", party: "unknown" };
  const [e, c] = await Promise.all([getEntry(db, value), one(db, "SELECT id, by, reason FROM change WHERE id = ?", value)]);
  if (e?.kind === "package") return { label: e.title, party: "package", tier: await tierOf(db, value) };
  if (c) return { label: `change ${c.id} by ${c.by}`, party: "change", by: c.by, reason: c.reason };
  return { label: value, party: "unknown" };
}

// One group's notices, newest first (or oldest first with `order: "oldest"`), a page at a time: at most `limit` (1-100), then `next`, the cursor for
// the page after, or null. Each with its diff, and its receiver and sender named.
export async function noticePage(db, { limit = 20, cursor, order, ...filters } = {}) {
  limit = Math.max(1, Math.min(100, Number(limit) || 20));
  const asc = order === "oldest";
  const w = noticeWhere(filters);
  if (cursor) {
    const [at, id] = String(cursor).split("|");
    const cmp = asc ? ">" : "<";
    w.sql += (w.sql ? " AND " : "WHERE ") + `(n.at ${cmp} ? OR (n.at = ? AND n.id ${cmp} ?))`;
    w.args.push(at, at, id || "");
  }
  const rows = await all(db, `SELECT n.* FROM notice n ${w.sql} ORDER BY n.at ${asc ? "ASC" : "DESC"}, n.id ${asc ? "ASC" : "DESC"} LIMIT ?`, ...w.args, limit + 1);
  const more = rows.length > limit;
  const page = rows.slice(0, limit);
  const memo = new Map();
  const out = await Promise.all(page.map(async (r) => {
    const [n, rec, from] = await Promise.all([withDiff(db, r), noticeParty(db, r.package, memo), noticeParty(db, r.sender, memo)]);
    n.receiver = { key: r.package, title: rec.party === "package" ? rec.label : r.package, tier: rec.tier ?? null };
    n.from = { key: r.sender, ...from };
    return n;
  }));
  const last = page[page.length - 1];
  return { notices: out, next: more ? `${last.at}|${last.id}` : null };
}

async function packageEntry(db, key) {
  const e = await getEntry(db, key || "");
  if (!e || e.kind !== "package" || e.status !== "current") throw new CanonError(`no current package entry ${key}`);
  return e;
}

// A session raises a flaw in its own package's contract, or a change to a contract item, given to the packages that use it.
export async function raiseNotice(db, { package: pkg, subject, kind, detail, packages: users }, who) {
  if (!["flaw", "contract"].includes(kind)) throw new CanonError("a session raises a flaw or a contract notice; requirement notices come from folds");
  if (!subject || !String(subject).trim()) throw new CanonError("a notice needs its subject: the contract item's name");
  if (!detail || !String(detail).trim()) throw new CanonError("a notice needs its detail: the evidence, or the item's before and after");
  await packageEntry(db, pkg);
  let targets = [pkg], text = String(detail).trim();
  if (kind === "contract") {
    if (!Array.isArray(users) || !users.length) throw new CanonError("a contract notice names the packages that use the item");
    for (const u of users) await packageEntry(db, u);
    targets = [...new Set(users)];
    text = `In the contract of ${pkg}:\n${text}`;
  }
  const at = now();
  const source = `report by ${who.by || who.role} ${at}`;
  await db.batch(targets.map((p) => noticeUpsert(db, { package: p, kind, subject: String(subject).trim(), detail: text, sender: pkg }, source, at)));
  return { raised: targets, source };
}

// D1 binds 100 values to a statement, and a change of many notices binds two more beside their ids, so the ids go in
// several statements of one batch.
const IDS_BOUND = 90;
const inParts = (ids) => Array.from({ length: Math.ceil(ids.length / IDS_BOUND) }, (_, i) => ids.slice(i * IDS_BOUND, (i + 1) * IDS_BOUND));

// A builder takes its package's open notices, all of them, and gets them with their diffs.
export async function takeNotices(db, { package: pkg }, who) {
  const open = await notices(db, { package: pkg });
  if (!open.length) return [];
  const at = now(), by = who.by || who.role;
  await db.batch(inParts(open.map((n) => n.id)).map((part) =>
    db.prepare(`UPDATE notice SET state = 'taken', taken_by = ?, taken_at = ? WHERE state = 'open' AND id IN (${part.map(() => "?").join(",")})`).bind(by, at, ...part)));
  return open.map((n) => ({ ...n, state: "taken", taken_by: by, taken_at: at }));
}

// Closes notices, naming the pull request that did the work: all of them or none.
export async function doneNotices(db, { ids, by }) {
  if (!Array.isArray(ids) || !ids.length) throw new CanonError("name the notices to close (ids)");
  if (!by || !String(by).trim()) throw new CanonError("name the pull request that closed them (by)");
  const pr = String(by).trim(), at = now();
  const stmts = inParts(ids).map((part) =>
    db.prepare(`UPDATE notice SET state = 'done', pr = ?, done_at = ? WHERE state != 'done' AND id IN (${part.map(() => "?").join(",")})`).bind(pr, at, ...part));
  const done = (await db.batch(stmts)).reduce((n, r) => n + r.meta.changes, 0);
  if (!done) throw new CanonError(`no open or taken notice among ${ids.join(", ")}`);
  return { done };
}

// ---------- after a merge (item 184; docs/engineering/NOTICES-DESIGN.md, part 2) ----------

// The notices a merge to main missed, raised by CI once it has synced the merge's citations and uses. The
// merge is never halted (item 191). `cited`: each entry a package newly cites, with its sites; for each that
// changed in substance after `departed_at` (when the branch left main), a requirement notice on the citing
// package, its sources the changes since then. Only packages with code get them, one open notice per
// package and subject; a change a notice on the same package and subject already lists is skipped, so a rerun
// raises nothing new, and so is one whose author looked at the package and asked nothing of it. Contract notices are the command's, which reads who must act (`cli/stated.mjs`).
export async function merged(db, { source, departed_at: departed, cited = [] }) {
  if (!source || !String(source).trim()) throw new CanonError("name the merge (source)");
  if (!departed || Number.isNaN(Date.parse(departed))) throw new CanonError("give the time the branch left main (departed_at)");
  const since = new Date(departed).toISOString();
  const live = await livePackages(db);
  const isPackage = async (k) => { const e = await getEntry(db, k); return e?.kind === "package" && e.status === "current"; };
  const listed = async (pkg, subject) => new Set((await all(db, "SELECT sources FROM notice WHERE package = ? AND subject = ?", pkg, subject))
    .flatMap((r) => JSON.parse(r.sources)));
  const stmts = [], out = [], at = now();
  for (const c of cited) {
    if (!live.has(c.package) || !(await isPackage(c.package))) continue;
    const rows = await all(db, `SELECT h.change, h.before, h.after FROM history h JOIN change c ON c.id = h.change
      WHERE h.key = ? AND h.target = 'entry' AND c.state IN ('applied', 'backed_out') AND COALESCE(c.approved_at, c.at) > ?
      AND NOT EXISTS (SELECT 1 FROM json_each(c.ops, '$.notices."' || h.key || '".looked_at') WHERE value = ?)
      ORDER BY c.seq, h.n`, c.key, since, c.package);
    const done = await listed(c.package, c.key);
    const changes = [...new Set(rows.filter((r) => {
      const b = r.before ? JSON.parse(r.before) : null, a = r.after ? JSON.parse(r.after) : null;
      return !b || !a || SUBSTANCE.some((f) => b[f] !== a[f]);
    }).map((r) => r.change))].filter((id) => !done.has(id));
    if (!changes.length) continue;
    const where = (c.sites || []).map((s) => `${s.path} (${s.declaration})`).join(", ");
    const detail = `Newly cited by ${source}${where ? ` at ${where}` : ""}; the entry changed after the branch left main (${since}).`;
    changes.forEach((id, i) => stmts.push(noticeUpsert(db, { package: c.package, kind: "requirement", subject: c.key, detail: i ? "" : detail }, id, at)));
    out.push({ package: c.package, kind: "requirement", subject: c.key, changes });
  }
  if (stmts.length) await db.batch(stmts);
  return { raised: out };
}
