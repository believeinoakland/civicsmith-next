// What the ops that prepare, approve and review write, kept by the package's own way to keep it (`src/write.ts`): what a
// test then removes goes by the op, and what is left is read from the rows.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type { ActionId } from "@civicsmith/slice-action";
import { actionOf } from "@civicsmith/slice-action-keeping";
import { stampRendering } from "@civicsmith/slice-public-read";
import { value, type Who, type World } from "@civicsmith/world";
import type { FilingsActId, OutgoingFile, TextId } from "../../contract.ts";
import { fillsHeld, said, versionsHeld, wordsFilled } from "../../src/held.ts";
import { State } from "../../src/state.ts";
import { asJson, fingerprintOf, utf8 } from "../../src/values.ts";
import { type BlankKept, keepApproval, keepVersion, type MarkKept, makeText } from "../../src/write.ts";
import { actionsOf, filingsOf, words } from "./world.ts";

export const stateOf = (w: World): State => State.of(filingsOf(w));
/** Runs a member's writing here in a transaction of its own. */
export async function writing<T>(
  w: World,
  who: Who,
  work: (state: State, tx: Transaction, ctx: CallContext) => T,
): Promise<T> {
  const ctx = await w.as(who);
  const state = stateOf(w);
  return value(state.transact(ctx, (tx) => ({ ok: true as const, value: work(state, tx, ctx) })));
}

type Says = {
  readonly fills?: readonly BlankKept[];
  readonly marks?: readonly MarkKept[];
  /** Whether the template it took its words from was a starter's. */
  readonly starterBorn?: boolean;
};
const version = (text: string, { fills = [], marks = [], starterBorn = false }: Says) => ({
  ...{ words: words(text), language: "en", namesBallot: false, answerBy: null, template: null },
  ...{ starterBorn, basis: "{}", fills, marks },
});
/** A text for an action, with its first version. */
export async function prepared(
  w: World,
  action: ActionId,
  text: string,
  says: Says = {},
  who: Who = "ann",
): Promise<TextId> {
  const { project } = value(actionOf(actionsOf(w), await w.as(who), action));
  return writing(w, who, (state, tx, ctx) => {
    const made = makeText(state, tx, ctx, { action, project, purpose: { for: "action" } });
    keepVersion(state, tx, ctx, made, version(text, says));
    return made;
  });
}
export const revised = (w: World, outgoing: TextId, text: string, says: Says = {}) =>
  writing(w, "ann", (state, tx, ctx) => keepVersion(state, tx, ctx, outgoing, version(text, says)));

/** Has a member approve the latest version, its file printing what a test says besides its words. */
export function approved(
  w: World,
  text: TextId,
  { lines = [], exhibits = [] }: Partial<Pick<OutgoingFile, "lines" | "exhibits">> = {},
  stake: { readonly says: string; readonly since: Instant } | null = null,
  who: Who = "ann",
): Promise<FilingsActId> {
  return writing(w, who, (state, tx, ctx) => {
    const latest = versionsHeld(state, text).at(-1);
    if (latest === undefined) throw new TypeError("a text with no version");
    const words = wordsFilled(state, latest) ?? "";
    const printed = { lines, exhibits, statements: [] };
    const made: OutgoingFile = { format: "civicsmith-outgoing/1", words, language: "en", ...printed };
    const file = canonicalJson(asJson(made));
    // As `approveText` stamps it for a member who is credited as the team, in a project that declares no bar.
    const stamp = stampRendering(state.given.publicRead, {
      ...{ bytes: utf8(file), date: state.instant(), author: { level: "team" }, bar: null, matterStake: stake },
    });
    const of = {
      text,
      version: latest.version,
      file,
      stamp,
      fingerprint: fingerprintOf(words),
      basis: "{}",
      stays: [],
      named: "{}",
      nobody: [],
    };
    return keepApproval(state, tx, ctx, of);
  });
}

/** What a version holds now: its act, its words as filled, and each blank with its value. */
export function versionOf(w: World, text: TextId, number: number) {
  const state = stateOf(w);
  const held = versionsHeld(state, text).find((one) => one.version === number);
  if (held === undefined) throw new TypeError("no such version");
  const blanks = Object.fromEntries(fillsHeld(state, held).map(({ blank, value: filled }) => [blank, filled]));
  return { act: held.act, words: wordsFilled(state, held), blanks };
}
/** What an act gave in a slot: `undefined` where it gave nothing, `null` once it is expunged. */
export const slotOf = (w: World, act: FilingsActId, slot: string): string | null | undefined =>
  said(stateOf(w), act, slot)?.words;
