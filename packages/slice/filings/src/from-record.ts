// What the record gives a text, as this package takes it: with whose words each passage is, which only the letters sent can
// tell (`as-sent.ts`), and each passage as it is kept. What fills a blank is `blanks.ts`'s to say. A briefing with its
// blanks too.
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import type { ActionId } from "@civicsmith/slice-action";
import { versionToUse } from "@civicsmith/slice-filing-templates";
import type * as C from "../contract.ts";
import { whoseWords } from "./as-sent.ts";
import {
  blanksBriefed,
  blankTold,
  claimsRead,
  type PassageGiven,
  blanksGiven as recordBlanks,
  passagesGiven as recordPassages,
} from "./blanks.ts";
import { bareWords } from "./cutting.ts";
import { Eyes } from "./eyes.ts";
import type { BlankGiven, ClaimsRead, WhoseWords } from "./given.ts";
import { actionWhole } from "./rests.ts";
import { State } from "./state.ts";
import { accept, asJson, bareOf, refuse } from "./values.ts";
import type { BlankKept } from "./write.ts";

/** Whose words a passage is, for what fills the blanks. */
export const whoseIn =
  (state: State): WhoseWords =>
  (document, words) => {
    const found = whoseWords(state, document, words);
    return typeof found === "string" ? found : found.map(({ of, bare }) => ({ of, words: bare }));
  };
/** The words of a passage bare. A stretch of a letter sent comes bare already, and is left as it is, since composing it
 *  anew could make other letters of it than the letter's stretch was told by. */
const baredOnce = (words: string): string =>
  [...words].every((point) => bareOf(point) === point) ? words : bareWords(words);

/** What the record gives each blank of a text now, a value with its passages as they are kept. */
export function blanksGiven(
  eyes: Eyes,
  claims: ClaimsRead,
): readonly (BlankKept | Extract<BlankGiven, { readonly value: null }>)[] {
  return recordBlanks(eyes.sight, claims, whoseIn(eyes.state)).map((one) => {
    if (one.value === null) return one;
    const { passages, ...its } = one;
    if (passages === undefined) return its;
    return { ...its, passages: passages.map(({ of, words }) => ({ of, bare: baredOnce(words) })) };
  });
}
/** The passages of documents that the record gives a text now, for `act`. */
export const passagesGiven = (eyes: Eyes): readonly PassageGiven[] => recordPassages(eyes.sight, whoseIn(eyes.state));
/** How those read to a call, given back with what a member states in their place, so that none is written back whose
 *  document went meanwhile. */
// canon:343836 — A write over a stale base is never silently applied
export const givenSeen = (eyes: Eyes): C.GivenSeen =>
  sha256(
    `${eyes.state.secret()}\n${canonicalJson(asJson(["given", eyes.action?.action ?? null, passagesGiven(eyes)]))}`,
  ) as string as C.GivenSeen;

// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
export const briefingOf: typeof C.briefingOf = async (handle, ctx, template, version, action: ActionId | null) => {
  const state = State.of(handle);
  // Judged first, so that nothing is waited for, for a template that there isn't; and again after, as it then stands.
  if (!versionToUse(state.given.templates, template, version, { use: "brief", kind: null }).ok)
    return refuse("template_unknown");
  const eyes = action === null ? null : Eyes.on(state, ctx, action);
  const claims: ClaimsRead = eyes === null ? new Map() : await claimsRead(eyes.sight);
  const kind = eyes === null || action === null ? null : actionWhole(state, action).kind;
  const on = eyes?.sight ?? (action === null ? "not_recorded" : "withheld");
  const blanks = blanksBriefed(state, on, claims, whoseIn(state));
  const found = versionToUse(state.given.templates, template, version, { use: "brief", kind });
  if (!found.ok) return found;
  return accept({
    refusedFor: found.value.refusedFor,
    words: found.value.words,
    blanks: blanks.map(blankTold),
  });
};
