// The making of a copy's parts, at the alarm: every member's context first, since that waits; then what each of them may
// see, asked of every owner in one turn; then the pages, sealed one after another. What was stopped is begun again from
// what is held, and nothing of it was given out.
import type { PartLock } from "@civicsmith/found-part-locks";
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, type CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, type Randomness, sql } from "@civicsmith/kernel-store";
import { boundTo, drawInto, headOf, lineOf, PAGE_BYTES, PartWriter, pagesFor, sizeOf } from "./form.ts";
import { forgetParts, partsToForget } from "./opening.ts";
import { expungedSoFar } from "./owners.ts";
import type { State } from "./state.ts";
import { type Copy, copiesTaken, copyHeld, made, makingBegun, pageMade, stands } from "./states.ts";
import { staysOut } from "./staying-out.ts";
import { CHOICE } from "./tables.ts";
import { defect, must } from "./values.ts";

type Member = { readonly member: Actor; readonly ctx: CallContext };

const isSameList = (one: readonly Actor[], other: readonly Actor[]): boolean =>
  one.length === other.length && one.every((member, at) => member === other[at]);

/** The context of every member active now, each as while they are away; the list is asked again in the turn in which it is
 *  used, for somebody may have left or come meanwhile. */
async function everyMember(state: State): Promise<readonly Member[]> {
  const { ops, away, activeMembers } = state.given;
  for (;;) {
    const members = activeMembers();
    const admitted = await Promise.all(members.map((member) => admitPackageCaller(ops, away(member))));
    if (!isSameList(members, activeMembers())) continue;
    return members.flatMap((member, at) => {
      const one = admitted[at];
      return one === undefined ? [] : [{ member, ctx: must(one, "a member's context") }];
    });
  }
}

/** A number below another, each as likely. */
function drawBelow(randomness: Randomness, below: number): number {
  const drawn = new Uint32Array(1);
  const fair = 2 ** 32 - (2 ** 32 % below);
  for (;;) {
    randomness.fill(new Uint8Array(drawn.buffer));
    const [one = 0] = drawn;
    if (one < fair) return one % below;
  }
}
function shuffled<T>(randomness: Randomness, list: readonly T[]): readonly T[] {
  const mixed = [...list];
  for (let at = mixed.length - 1; at > 0; at -= 1) {
    const other = drawBelow(randomness, at + 1);
    [mixed[at], mixed[other]] = [mixed[other] as T, mixed[at] as T];
  }
  return mixed;
}

/** One part to be sealed: the lock its member chose with the lines for them, or neither, for a member who chose none. */
type Part = { readonly lock: PartLock; readonly lines: readonly string[] } | null;

type Read = {
  readonly parts: readonly Part[];
  readonly pages: number;
  readonly expunged: string;
  readonly stayedOut: readonly string[];
};

/** One row as one member sees it: which row it is, and its line. */
type SeenRow = { readonly id: string; readonly line: string };

/** What every member may see at this instant, awaiting nothing. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:m3nb22 — A count is a disclosure
function readAll(state: State, { copy }: Copy, members: readonly Member[]): Read {
  const chosen = new Map(
    state
      .rows(sql`SELECT member, lock FROM ${CHOICE} WHERE copy = ${copy}`)
      .map(({ member, lock }) => [String(member), String(lock) as PartLock]),
  );
  // Each line is kept once, however many members see it alike.
  const once = new Map<string, string>();
  const largest = new Map<string, number>();
  /** The lines in which some part holds each row. */
  const locked = new Map<string, Set<string>>();
  const parts: Part[] = [];
  const unlocked: { readonly member: string; readonly rows: readonly SeenRow[] }[] = [];
  for (const { member, ctx } of members) {
    const lock = chosen.get(member);
    const lines: string[] = [];
    const rows: SeenRow[] = [];
    for (const { owner, seen } of state.owners)
      for (const row of seen(ctx)) {
        const line = lineOf(owner, row);
        const id = JSON.stringify([owner, row.table, row.key]);
        const held = once.get(line) ?? line;
        if (!once.has(line)) {
          once.set(line, line);
          largest.set(id, Math.max(largest.get(id) ?? 0, sizeOf(line)));
        }
        if (lock === undefined) {
          rows.push({ id, line: held });
          continue;
        }
        lines.push(held);
        locked.set(id, (locked.get(id) ?? new Set()).add(held));
      }
    if (lock === undefined) {
      parts.push(null);
      unlocked.push({ member, rows });
    } else parts.push({ lock, lines: [headOf(copy, member, lines.length), ...lines] });
  }
  const isOut = new Map<string, boolean>();
  const out = ({ id, line }: SeenRow): boolean => {
    const known = isOut.get(line) ?? staysOut(line, locked.get(id) ?? new Set());
    isOut.set(line, known);
    return known;
  };
  // The first line is as long as the longest any member's would be, with as many rows as there are.
  const head = Math.max(0, ...members.map(({ member }) => sizeOf(headOf(copy, member, largest.size))));
  return {
    parts,
    pages: pagesFor([...largest.values()].reduce((sum, bytes) => sum + bytes, head)),
    expunged: expungedSoFar(state),
    stayedOut: unlocked.filter(({ rows }) => rows.some(out)).map(({ member }) => member),
  };
}

/** Makes the parts of one copy; answers `false` where it was let go of, or something was expunged, meanwhile. */
async function makeParts(state: State, copy: Copy): Promise<boolean> {
  const { locks: sealing, randomness } = state.given;
  state.write((tx) => makingBegun(tx, copy));
  const members = await everyMember(state);
  const { parts, pages, expunged, stayedOut } = readAll(state, copy, members);
  const locks: PartLock[] = [];
  for (const [at, part] of shuffled(randomness, parts).entries()) {
    const lock = part?.lock ?? (await sealing.drawn());
    locks.push(lock);
    const writer = new PartWriter(part?.lines ?? []);
    for (let page = 0; page < pages; page += 1) {
      // Chance fills every page alike, and what a part holds is written over it.
      const held = writer.into(drawInto(randomness, new Uint8Array(PAGE_BYTES)));
      const sealed = await sealing.seal(lock, boundTo(copy.copy, copy.making + 1, at, page), held);
      if (!state.write((tx) => pageMade(state, tx, copy, { part: at, page }, sealed))) return false;
    }
    if (!writer.isDone()) throw defect("a part holds more than it was measured for");
  }
  // What was read may hold what was expunged since: it is read anew, and nobody was given any of it.
  if (expungedSoFar(state) !== expunged) return false;
  state.write((tx) => made(state, tx, copy, { pages, locks, expunged, stayedOut }, state.instant()));
  return true;
}

/** When a copy's parts are to be made, or `null` where they stand. */
const dueAt = (copy: Copy, now: Instant): Instant | null => {
  if (copy.state === "asked") return copy.until;
  return stands(copy) ? null : now;
};

/** The earliest instant at which something is to be made or forgotten. */
const next = (state: State, now: Instant): Instant | null => {
  if (state.waking > 0 || partsToForget(state).length > 0) return now;
  const due = copiesTaken(state).flatMap((copy) => dueAt(copy, now) ?? []);
  return due.reduce<Instant | null>(
    (first, one) => (first === null || compareInstants(one, first) < 0 ? one : first),
    null,
  );
};

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const makingConsumer = (state: State): ConsumerSpec => ({
  name: "source-parts-make",
  // After every package whose rows it locks has done what fell to it at this firing.
  phase: must(parsePhase(9), "the phase"),
  wake: (now) => next(state, now),
  due: (now) => next(state, now),
  holdsItself: false,
  async run() {
    let ended = partsToForget(state).length > 0;
    await forgetParts(state);
    for (const { copy } of copiesTaken(state)) {
      const held = copyHeld(state, copy);
      const now = state.instant();
      const due = held === null || held.state === "done" ? null : dueAt(held, now);
      // An alarm may fire a little early, and until the instant given members still choose.
      if (held === null || due === null || compareInstants(due, now) > 0) continue;
      await makeParts(state, held);
      ended = true;
    }
    return { endedRows: ended };
  },
});
