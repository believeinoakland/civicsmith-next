// Two readings of one Legistar address compared by row key: what moved, by kind, and nothing graded.
import type { Change, Comparison, LegistarJoined, LegistarReading } from "../contract.ts";
import { change, diff, type Moved, ordered } from "./shared.ts";

// The facts whose change is a recorded outcome, and those that are a name, by row kind.
const OUTCOME: Readonly<Record<string, readonly string[]>> = { vote: ["value"], event_item: ["passed"] };
const NAMES: Readonly<Record<string, readonly string[]>> = { body: ["name"], person: ["name"] };

// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:e7asd4 — How a follow's reads are taken and handed on
export function legistar(
  before: LegistarReading | LegistarJoined,
  after: LegistarReading | LegistarJoined,
): Comparison {
  const a = Array.isArray(before?.rows) ? before.rows : [];
  const b = Array.isArray(after?.rows) ? after.rows : [];
  if (!a.length || !b.length) return { ok: false, code: "reading_empty" };
  if (before.endpoint !== after.endpoint || before.client !== after.client)
    return { ok: false, code: "readings_differ" };
  const d = diff(a, b);
  const changes: Change[] = [];
  for (const r of d.gone) changes.push(change("delisted", r.key, null, r.label, null));
  for (const r of d.appeared)
    changes.push(change(r.kind === "event" ? "scheduled" : "item_added", r.key, null, null, r.label));
  for (const alt of d.altered) {
    const r = alt.now;
    const f = new Map<string, Moved>(alt.moved.map((m) => [m.fact, m]));
    const take = (k: string): Moved | undefined => {
      const m = f.get(k);
      f.delete(k);
      return m;
    };
    if (r.kind === "event") {
      const st = f.get("status");
      if (st && st.now === "cancelled") {
        f.delete("status");
        changes.push(change("cancelled", r.key, "status", st.was, st.now));
      }
      const dt = take("date");
      const tm = take("time");
      if (dt || tm)
        changes.push(
          change(
            "rescheduled",
            r.key,
            "date",
            { date: alt.was.facts.date ?? null, time: alt.was.facts.time ?? null },
            { date: r.facts.date ?? null, time: r.facts.time ?? null },
          ),
        );
      for (const kind of ["agenda", "minutes"] as const) {
        const field = `${kind}_last_published`;
        const m = f.get(field);
        // A publication time that is gone is not a publication: it stays an ordinary moved fact.
        if (!m || m.now === null) continue;
        f.delete(field);
        changes.push(change(`${kind}_published`, r.key, field, m.was, m.now));
      }
    }
    for (const k of OUTCOME[r.kind] ?? []) {
      const m = take(k);
      if (m) changes.push(change("outcome_changed", r.key, k, m.was, m.now));
    }
    for (const k of NAMES[r.kind] ?? []) {
      const m = take(k);
      if (m) changes.push(change("renamed", r.key, k, m.was, m.now));
    }
    for (const m of f.values()) changes.push(change("item_changed", r.key, m.fact, m.was, m.now));
  }
  const keysAfter = new Set(b.map((r) => r.key));
  const moved = new Set(d.altered.map((x) => x.now.key));
  const unchanged = a.filter((r) => keysAfter.has(r.key) && !moved.has(r.key)).length;
  return { ok: true, changes: ordered(changes), unchanged, rows: b.length };
}
