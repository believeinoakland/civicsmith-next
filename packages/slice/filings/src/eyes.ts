// Who sees a text and who may act on it (the contract's head), and what a call is shown of what a member wrote. A text is
// seen as its action is, which `slice/action` alone judges; what a call sees of that, and of what it names, is
// `slice/filing-facts`' to say.

import { type Id, type JsonValue, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { proposalsTold, type Uptake } from "@civicsmith/kernel-work";
import {
  actOnAction as actOnSight,
  type Sight,
  sessionRefused,
  sightOn,
  sightOnNone,
} from "@civicsmith/slice-filing-facts";
import type * as C from "../contract.ts";
import { FILINGS_FREE_WORDS, TEXT_ID } from "./declare.ts";
import {
  fillsHeld,
  type ProposalKept,
  passagesIn,
  said,
  type TextHeld,
  textHeld,
  type VersionHeld,
  wordsGiven,
} from "./held.ts";
import { type State } from "./state.ts";
import { accept, asJson, refuse } from "./values.ts";

/** What a call sees through, made once a call for one action, or for words that are of none: its sight of them, which
 *  everything shown goes by, and what of this package's own it may read. Whether anything was kept from the call is the
 *  sight's to say, and is held there alone. */
export class Eyes {
  readonly state: State;
  readonly sight: Sight;
  readonly ctx: CallContext;
  /** `null` for words of no action. */
  readonly action: Sight["action"];
  constructor(state: State, sight: Sight) {
    this.state = state;
    this.sight = sight;
    this.ctx = sight.ctx;
    this.action = sight.action;
  }
  /** Those by which a call sees an action and its texts, or `null` where it may not, or none is held. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  static on(state: State, ctx: CallContext, action: unknown): Eyes | null {
    const sight = sightOn(state.facts, ctx, action);
    return sight === null ? null : new Eyes(state, sight);
  }
  static onNone(state: State, ctx: CallContext): Eyes {
    return new Eyes(state, sightOnNone(state.facts, ctx));
  }
  /** Whether anything asked for was kept from the call. */
  get withheld(): boolean {
    return this.sight.withheld;
  }
  set withheld(is: boolean) {
    this.sight.withheld = is;
  }
  takesPart(): boolean {
    return this.sight.takesPart();
  }
  tells(what: string): boolean {
    return this.sight.tells(what);
  }
  sees(thing: Id<string>): boolean {
    return this.sight.sees(thing);
  }
  went(thing: Id<string>): ReturnType<Sight["went"]> {
    return this.sight.went(thing);
  }

  /** What an act gave in a slot, as this call is shown it, or `null` where it gave nothing there. */
  written(act: C.FilingsActId, slot: string): C.Written | null {
    const held = said(this.state, act, slot);
    if (held === null) return null;
    const { words, drafted } = held;
    if (words === null) return { act, words, gone: "expunged", drafted };
    return this.tells(act) ? { act, words: null, gone: "source", drafted } : { act, words, gone: null, drafted };
  }
  /** The words of a version of a text, which are kept whole from a call that a passage in them would tell of a source. */
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  writtenIn(of: VersionHeld): C.Written {
    const written = this.written(of.act, "words");
    if (written === null) throw new TypeError("filings: a version that gave no words");
    if (written.words === null) return written;
    if (!this.tellsPassages(of)) return { ...written, words: wordsGiven(this.state, of) };
    return { ...written, words: null, gone: "source" };
  }
  /** Whether a passage that fills a blank of a version would tell the call of a source. */
  tellsPassages(of: VersionHeld): boolean {
    return fillsHeld(this.state, of).some(
      (one) => one.value !== null && passagesIn(one).some((document) => this.tells(document)),
    );
  }
}

/** Whether a call may be told of a proposal, by the project in whose run the assistant made it: why it proposes may tell of
 *  that project. Nothing says to any other call that one is there. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const isToldOf = ({ sight }: CallContext, { project }: Pick<ProposalKept, "project">): boolean =>
  project === null || sight.projects === "all" || sight.projects.includes(project);

/** How each proposal here is handed to `proposalsTold`, as one of which no word is a member's: a sentence pointed out holds
 *  an approval back until a member resolves it, and is resolved for everybody, so whoever may see the text is told that it
 *  is. Nobody takes a proposal up here or sets it aside. */
const UNTOLD: Uptake<JsonValue> = { uptake: "own_words", content: null };
/** What tells what each proposal says, by its keys, of one answer to a call: `null` where that isn't told of it, or it was
 *  expunged; and why a machine proposed a sentence only where the call may see all that its run had read, and else a text
 *  of nothing, as where it gave none. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function sayingTo(state: State, ctx: CallContext): (one: ProposalKept) => C.FilingsProposal | null {
  const told = proposalsTold(state.given.work, ctx, FILINGS_FREE_WORDS);
  return (one) => {
    if (one.says === null || !isToldOf(ctx, one)) return null;
    const says = told(one, { proposal: asJson(one.says) }, UNTOLD);
    return says === null ? null : (says.proposal as unknown as C.FilingsProposal);
  };
}

const ANY_WHY = { proposal: { sentences: [{ why: "any" }] } };
/** What tells whether a call is told why a proposal points a sentence out, or, of one whose words went, would be. Of any
 *  other, whether the machine gave no reason or it is kept from the call is told by nothing. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function whyTold(state: State, ctx: CallContext): (one: ProposalKept) => boolean {
  const [saying, told] = [sayingTo(state, ctx), proposalsTold(state.given.work, ctx, FILINGS_FREE_WORDS)];
  return (one) =>
    one.says === null
      ? isToldOf(ctx, one) && told(one, ANY_WHY) === ANY_WHY
      : (saying(one)?.sentences ?? []).some(({ why }) => why !== "");
}

/** A text as a call reaches it: the only way to one, so that a text of an action it may not see is not there for it. */
export type TextSeen = { readonly text: TextHeld; readonly eyes: Eyes };
export function textSeen(state: State, ctx: CallContext, id: unknown): TextSeen | null {
  const parsed = parseId(TEXT_ID, id);
  const text = parsed.ok ? textHeld(state, parsed.value) : null;
  const eyes = text === null ? null : Eyes.on(state, ctx, text.action);
  return text === null || eyes === null ? null : { text, eyes };
}

/** The eyes of a member who may act on an action's texts, or why they may not, what they can't see being refused as
 *  `unknown` before anything else is said of it. An act asks it before it judges and once more as it writes. */
export function actOnAction<K extends string>(state: State, ctx: CallContext, action: unknown, unknown: K) {
  const sight = actOnSight(state.facts, ctx, action, unknown);
  return sight.ok ? accept(new Eyes(state, sight.value)) : sight;
}
/** The same of a text. */
export function actOnText(state: State, ctx: CallContext, id: unknown) {
  const session = sessionRefused(ctx);
  if (session !== null) return refuse(session);
  const seen = textSeen(state, ctx, id);
  if (seen === null) return refuse("text_unknown");
  const eyes = actOnAction(state, ctx, seen.text.action, "text_unknown");
  return eyes.ok ? accept({ text: seen.text, eyes: eyes.value } satisfies TextSeen) : eyes;
}
