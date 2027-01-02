// The texts members wrote in what this package keeps: which each act has, how they are listed, and how they are removed
// for good, in every version of the project's document. A text is on the project's own work and on nothing that could
// be withheld alone, but for a member's look at the flag on the work, which is on what it settled: that alone is left out
// for what it is on, and goes by the id of something purged.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import { askHoldOf, type ExpungeGround, type HoldAnswer, type HoldAsking } from "@civicsmith/kernel-store";
import { type ActId, flagLookPurged, flagLookSeen, type WordsNamed } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import type { Body, Held } from "./acts.ts";
import {
  actsOn,
  allActs,
  bundleOf,
  heldAt,
  type Indexed,
  lastOn,
  orAbsent,
  rewriteAct,
  writeAct,
} from "./documents.ts";
import { actingIn, type Eyes } from "./eyes.ts";
import type { PartPage } from "./joined.ts";
import { lifeSaidNow } from "./life.ts";
import { pageOf } from "./pages.ts";
import type { State } from "./state.ts";
import { accept, must, refuse, type Text } from "./values.ts";

type On = Extract<C.WordsKept["on"], "objective" | "condition" | "life" | "watch" | "flag">;
type TextOn = { readonly on: On; readonly text: Text };
const on = (what: On, ...texts: readonly (Text | null)[]): readonly TextOn[] =>
  texts.flatMap((text) => (text === null ? [] : [{ on: what, text }]));
/** The texts of an act. The reason of an expunging is none: it stays with the tombstone. */
export function textsOf(body: Body): readonly TextOn[] {
  switch (body.did) {
    case "objective_stated":
      return on("objective", body.statement, body.why);
    case "condition_set":
      return on("condition", body.why);
    case "closed":
    case "reopened":
    case "begun_from_another":
      return on("life", body.why);
    case "watched":
      return on("watch", body.why);
    case "flag_looked_at":
      return on("flag", body.note);
    case "expunged":
      return [];
  }
}
const gone = <T extends Text | null>(text: T): T => (text === null ? text : { ...text, words: null });
/** An act with its texts gone, and all else of it as it was. */
function wordless(body: Body): Body {
  switch (body.did) {
    case "objective_stated":
      return { ...body, statement: gone(body.statement), why: gone(body.why) };
    case "condition_set":
    case "closed":
    case "reopened":
    case "watched":
    case "begun_from_another":
      return { ...body, why: gone<Text | null>(body.why) } as Body;
    case "flag_looked_at":
      return { ...body, note: gone(body.note) };
    case "expunged":
      return body;
  }
}

/** Whether a call may be told that a member looked at the flag on the work, as it may of what the look settled. */
function lookSeen({ state, ctx, project }: Pick<Eyes, "state" | "ctx" | "project">, one: Indexed) {
  const bundle = must(orAbsent(bundleOf(state, project)), "the project's bundle");
  const { events } = heldAt<"flag_looked_at">(state, project, one).body;
  return flagLookSeen(state.given.stances, ctx, project, bundle, events);
}

// ---- the list ----

/** The act whose words say why the work is watched, or why it no longer is: the last by which a member said so. One that
 *  another act wrote, to fit the watches anew, takes no words' place; one by which a closing ended them ends the words. */
function watchReason(state: State, project: Id<string>): number | null {
  for (const one of actsOn(state, project, "watch").toReversed()) {
    if (heldAt<"watched">(state, project, one).body.why !== null) return one.n;
    if (one.word === "off") return null;
  }
  return null;
}
/** The acts whose words still stand, by their places. The last word on the objective and on the condition does; of a
 *  life, what `lifeSaid` says; a look, and where a project was begun from, are replaced by nothing. */
function standing(state: State, project: Id<string>): (one: Indexed) => boolean {
  const last = (["objective", "condition"] as const).map((on) => lastOn(state, project, on)?.n);
  const places = new Set([...last, watchReason(state, project), ...lifeSaidNow(state, project)]);
  return ({ did, n }) => did === "flag_looked_at" || did === "begun_from_another" || places.has(n);
}

/** This package's part of `wordsKept`, newest first. */
export function workWords(eyes: Eyes, after: string | null, limit: number): PartPage<C.WordsKept> {
  const { state, project } = eyes;
  const acts = allActs(state, project).filter((one) => one.did !== "flag_looked_at" || lookSeen(eyes, one) === "seen");
  const stands = standing(state, project);
  const texts = acts.flatMap((one) =>
    // At most two texts an act, each with a place of its own, what it says before why.
    textsOf(heldAt(state, project, one).body).map((text, i) => ({ ...text, one, n: 2 * one.n + 1 - i })),
  );
  const page = pageOf(eyes.anew(), texts, { after, limit }, ({ on: what, text, one }): C.WordsKept => {
    const { act, by, at } = one;
    return { on: what, written: eyes.written(act, text), by, at, stands: stands(one) };
  });
  // The position is one that this gave, or `null`; one that it never gave has nothing after it.
  return page.ok ? page.value : { items: [], next: null, withheld: false, sourceWithheld: false };
}

// ---- removing ----

const hasWords = (held: Held): boolean => textsOf(held.body).some(({ text }) => text.words !== null);
/** Why a hold keeps the words, or `null` where the expunging goes on. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const keptBy = (hold: HoldAnswer, { ground }: ExpungeGround) =>
  ground !== "confidential" || hold.stands === false ? null : refuse(hold.stands ? "hold_in_place" : "hold_unknown");
/** What a hold is asked. Of words that nobody can be shown any more the member isn't asked whether they bear on a dispute,
 *  and no answer says that they stood here: they go as on a schedule. */
const asking = (bundle: Id<string>, { ground }: ExpungeGround, isShown: boolean): HoldAsking => ({
  over: { form: "bundle", bundle },
  ...(isShown ? { ground } : {}),
});

/** Whether an act is a look at the flag on the work whose words nobody can be shown since something was purged. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
function isPurgedLook(state: State, project: Id<string>, one: Indexed, purged: string): boolean {
  const bundle = bundleOf(state, project);
  if (one.did !== "flag_looked_at" || bundle === null) return false;
  const { events } = heldAt<"flag_looked_at">(state, project, one).body;
  return flagLookPurged(state.given.stances, project, bundle, events, purged as Id<string>);
}

/** Which of the words named are this package's, those gone already among them, having asked the hold of its document. */
export async function askWorkWords(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  words: WordsNamed,
  ground: ExpungeGround,
) {
  // A look of which the member may not be told answers as an act that names nothing.
  const isTold = (one: Indexed): boolean =>
    one.did !== "flag_looked_at" || lookSeen({ state, ctx, project }, one) !== "withheld";
  const acts = allActs(state, project)
    .filter((one) =>
      "acts" in words ? words.acts.includes(one.act) && isTold(one) : isPurgedLook(state, project, one, words.purged),
    )
    .map((one) => heldAt(state, project, one))
    .filter(({ body }) => textsOf(body).length > 0);
  const held = acts.filter(hasWords).map(({ act }) => act);
  const bundle = bundleOf(state, project);
  if (held.length > 0 && bundle !== null) {
    const kept = await askHoldOf(state.store(project), asking(bundle, ground, "acts" in words), (hold) =>
      keptBy(hold, ground),
    );
    if (kept !== null) return kept;
  }
  return accept({ held, gone: acts.filter((one) => !hasWords(one)).map(({ act }) => act) });
}

/** Every version of the document since an act was done, but the one that stands. Each carried the act's words. */
function versionsSince(state: State, project: Id<string>, bundle: Id<string>, since: Instant): readonly VersionKey[] {
  const isSince = (at: Instant): boolean => compareInstants(at, since) >= 0;
  const record = state.record(project);
  const live = must(readBundle(record, state.whole(), bundle), "the project's bundle").version;
  const versions: VersionKey[] = [];
  let after = 0;
  for (;;) {
    const page = must(bundleHistory(record, state.whole(), bundle, after, 200), "the history of a project's document");
    const { revisions, next } = page;
    versions.push(
      ...revisions.filter(({ version, at }) => version !== live && isSince(at)).map(({ version }) => version),
    );
    if (revisions.length === 0 || revisions.some(({ at }) => !isSince(at)) || next === after || next === 0)
      return versions;
    after = next;
  }
}

/** Removes the words of these acts in every version of the document, in one commit, and notes that it was done. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export async function expungeWorkWords(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  acts: readonly ActId[],
  ground: ExpungeGround,
  why: Text,
  isShown: boolean,
) {
  const bundle = bundleOf(state, project);
  if (acts.length === 0 || bundle === null) return accept(true);
  return askHoldOf(state.store(project), asking(bundle, ground, isShown), (hold) =>
    state.transact(ctx, project, (tx) => {
      const eyes = actingIn(state, ctx, project);
      if (!eyes.ok) return eyes;
      const kept = keptBy(hold, ground);
      if (kept !== null) return kept;
      const named = allActs(state, project).filter(({ act }) => acts.includes(act));
      const left = named.filter((one) => hasWords(heldAt(state, project, one)));
      const [oldest] = left;
      if (oldest === undefined) return accept(true);
      for (const one of left) rewriteAct(state, tx, ctx, project, one, (body) => wordless(body) as never);
      const { act } = writeAct<"expunged">(state, tx, ctx, project, {
        did: "expunged",
        ground: ground.ground,
        hold: hold.stands === false ? "clear" : hold.stands ? "in_place" : "unknown",
        acts: left.map((one) => one.act),
        why,
      });
      const versions = versionsSince(state, project, bundle, oldest.at);
      const done = expungeHistory(state.record(project), tx, ctx, { bundle, versions, ground, hold });
      if (!done.ok) {
        if (done.code === "hold_in_place" || done.code === "hold_unknown") return refuse(done.code);
        throw new TypeError(`projects: an expunging of ${act} was refused (${done.code})`);
      }
      return accept(true);
    }),
  );
}
