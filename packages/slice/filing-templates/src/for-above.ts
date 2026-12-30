// What `slice/filings` asks: a version to begin a text or a briefing from, those offered, how the one a text began from
// stands since, and the words that go with an act expunged there.
import { expunge, joinTransaction, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { followBundle, forgetVersions } from "./bundle.ts";
import { type ActHeld, actHeld, said } from "./held.ts";
import { Library } from "./library.ts";
import { State } from "./state.ts";
import { SAID, WORDS } from "./tables.ts";
import { listed } from "./templates.ts";
import { accept, refuse } from "./values.ts";

export const versionToUse: typeof C.versionToUse = (handle, template, version, asked) => {
  const library = new Library(State.of(handle));
  const found = typeof template === "string" && typeof version === "number" ? library.version(template, version) : null;
  if (found === null) return refuse("template_unknown");
  const { named, words, held } = found.version;
  return accept({
    ...{ named, words, starterBorn: Library.starterBorn(found.version) },
    drafted: held === null ? null : (said(library.state, held.act, "words")?.drafted ?? null),
    refusedFor: library.refusedFor(found.of, found.version, asked),
  });
};

export const templatesFor: typeof C.templatesFor = (handle, asked) => {
  const library = new Library(State.of(handle));
  return library.offeredFor(asked).map(({ of, versions }) => ({
    ...listed(library, of),
    versions: versions.map((one) => ({ version: one.named.version, needsReview: library.labeled(of, one) })),
  }));
};

export const versionSince: typeof C.versionSince = (handle, of) => new Library(State.of(handle)).since(of);

// ---- removing ----

/** The slots in which an act gave words, each with whether they are held still. */
const slotsOf = (state: State, { act }: ActHeld): readonly { readonly slot: string; readonly held: boolean }[] =>
  state
    .rows(
      sql`SELECT s.slot, w.act IS NOT NULL AS held FROM ${SAID} s LEFT JOIN ${WORDS} w ON w.act = s.act AND w.slot = s.slot WHERE s.act = ${act}`,
    )
    .map((row) => ({ slot: String(row.slot), held: row.held === 1 }));

export const templateWrote: typeof C.templateWrote = (handle, act) => {
  const state = State.of(handle);
  const held = actHeld(state, act);
  const slots = held === null ? [] : slotsOf(state, held);
  if (held === null || slots.length === 0) return null;
  return { on: held.bundle, stands: slots.some((one) => one.held) };
};

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const removeTemplateWords: typeof C.removeTemplateWords = (handle, open, ctx, acts, { ground, hold }) => {
  const state = State.of(handle);
  const tx = joinTransaction(open, state.given.store);
  const held = [...new Set(acts)].flatMap((act) => actHeld(state, act) ?? []);
  const [on] = new Set(held.map(({ bundle }) => bundle));
  if (held.some(({ bundle }) => bundle !== on)) throw new TypeError("filing-templates: a removal is of one template");
  let isVersionGone = false;
  for (const one of held)
    for (const { slot } of slotsOf(state, one).filter((each) => each.held)) {
      const key = { act: one.act, slot, ...(one.bundle === null ? {} : { bundle: one.bundle }) };
      const gone = expunge(tx, WORDS, key, ground, ctx.caller, hold);
      if (!gone.ok) {
        if (gone.code === "ground_incomplete" || gone.code === "hold_in_place" || gone.code === "hold_unknown")
          return gone.code;
        throw new TypeError(`filing-templates: an expunging was refused (${gone.code})`);
      }
      isVersionGone ||= one.did === "template_written";
    }
  // A bundle holds a copy of what a version wrote, and of nothing else.
  if (isVersionGone && on !== undefined && on !== null) {
    followBundle(state, tx, ctx, on);
    forgetVersions(state, tx, ctx, on, ground, hold);
  }
  return null;
};
