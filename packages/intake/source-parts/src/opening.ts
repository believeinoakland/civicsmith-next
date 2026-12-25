// A member's own part of a copy put back, opened with what their browser made of their passphrase; and what takes its
// place once it is open.
import type { Id } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { boundTo, drawInto, heldIn, type Opened, PartReader } from "./form.ts";
import { isPutBack, openedBy } from "./put-back.ts";
import type { RunOf } from "./runs.ts";
import type { State } from "./state.ts";
import { pageForgotten, partForgotten, partOpened, partUnread } from "./states.ts";
import { PART_PAGE } from "./tables.ts";
import { accept, refuse } from "./values.ts";

const sealedAt = (state: State, copy: string, part: number, page: number): Uint8Array | null =>
  (state.row(
    sql`SELECT sealed FROM ${PART_PAGE} WHERE copy = ${copy} AND part = ${part} AND page = ${page} AND state = 'closed'`,
  )?.sealed as Uint8Array | undefined) ?? null;

/** Sets the alarm for whatever an owner's own consumers owe since rows came back: this package can ask no other's
 *  consumers when they wake, so its own says now, and a firing runs every consumer that is due. The owners' rows alone
 *  say what is owed, so nothing of it is kept here. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
async function wakeOwners(state: State): Promise<void> {
  state.waking += 1;
  try {
    await arm(state.given.scheduler);
  } finally {
    state.waking -= 1;
  }
}

/** What a part holds, or `null` where the opener doesn't open it. */
async function openWith(
  state: State,
  copy: Id<string>,
  { part, making, pages }: { readonly part: number; readonly making: number; readonly pages: number },
  opener: string,
): Promise<Opened | null> {
  const reader = new PartReader();
  for (let page = 0; page < pages; page += 1) {
    const sealed = sealedAt(state, copy, part, page);
    if (sealed === null) return null;
    const opened = await state.given.locks.open(opener, boundTo(copy, making, part, page), sealed);
    if (opened === null) return null;
    if (!reader.take(opened)) break;
  }
  return reader.opened(copy);
}

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const openMyPartRun: RunOf<typeof C.openMyPart> = async (state, ctx, { copy, opener }) => {
  if (!state.isSession(ctx)) return refuse("not_a_session");
  const of = copy as Id<string>;
  const lock = await state.given.locks.matches(opener);
  if (lock === null || !isPutBack(state, copy)) return refuse("part_not_opened");
  // The pages of a part that is open are gone, so no opener can be tried on them again.
  const before = openedBy(state, copy, ctx.caller);
  if (before !== null) return accept({ copy: of, opened: before, unread: 0 });
  const under = state.rows(
    sql`SELECT part, making, pages FROM ${PART_PAGE} WHERE copy = ${copy} AND lock = ${lock} AND page = 0 AND state = 'closed' ORDER BY part`,
  );
  for (const row of under) {
    const part = Number(row.part);
    const held = await openWith(state, of, { part, making: Number(row.making), pages: Number(row.pages) }, opener);
    // A part sealed for another member is theirs, whoever holds its opener.
    if (held === null || held.member !== ctx.caller) continue;
    // Another call of the member's may have opened it while this one read it.
    const meanwhile = openedBy(state, copy, ctx.caller);
    if (meanwhile !== null) return accept({ copy: of, opened: meanwhile, unread: 0 });
    if (!state.isSession(ctx)) return refuse("not_a_session");
    const opened = state.instant();
    let { unread } = held;
    try {
      for (const { owner, putBack } of state.owners) unread += putBack(held.rows.get(owner) ?? [], opened);
      const known = new Set<string>(state.owners.map(({ owner }) => owner));
      for (const [owner, rows] of held.rows) if (!known.has(owner)) unread += rows.length;
      // What nobody here can read is only in the part, so it is let go once a later release has read it all.
      state.write((tx) =>
        unread === 0 ? partOpened(tx, copy, part, ctx.caller, opened) : partUnread(tx, copy, ctx.caller, unread),
      );
    } finally {
      // Each owner's rows are back for good once it is done, though a later one throws.
      await wakeOwners(state);
    }
    return accept({ copy: of, opened: unread === 0 ? opened : null, unread });
  }
  // Another call of the member's may have opened it before this one had read every page, which are no longer closed then.
  const meanwhile = openedBy(state, copy, ctx.caller);
  return meanwhile === null ? refuse("part_not_opened") : accept({ copy: of, opened: meanwhile, unread: 0 });
};

/** The parts whose rows are back and whose pages still stand. */
export const partsToForget = (state: State) =>
  state.rows(
    sql`SELECT copy, part, making, pages FROM ${PART_PAGE} WHERE state = 'opened' AND page = 0 ORDER BY copy, part`,
  );

/** Puts chance in the place of each opened part, page by page. One that is stopped is begun again from its first page. */
export async function forgetParts(state: State): Promise<void> {
  const { locks, randomness } = state.given;
  for (const row of partsToForget(state)) {
    const { copy, part, making } = { copy: String(row.copy), part: Number(row.part), making: Number(row.making) };
    const lock = await locks.drawn();
    for (let page = 0; page < Number(row.pages); page += 1) {
      // As long as the page it replaces, whatever length pages had where the copy was made.
      const { bytes } = state.row(
        sql`SELECT length(sealed) AS bytes FROM ${PART_PAGE} WHERE copy = ${copy} AND part = ${part} AND page = ${page}`,
      ) ?? { bytes: 0 };
      const chance = drawInto(randomness, new Uint8Array(heldIn(Number(bytes))));
      const sealed = await locks.seal(lock, boundTo(copy, making, part, page), chance);
      state.write((tx) => pageForgotten(tx, copy, part, page, sealed));
    }
    state.write((tx) => partForgotten(tx, copy, part, lock));
  }
}
