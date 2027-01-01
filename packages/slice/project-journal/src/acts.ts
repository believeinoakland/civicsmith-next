// What each act keeps, whichever part of the package writes it. An act stands in the bundle it changed, written once and
// changed by nothing but an expunging, which leaves all of it but its words. How a selection, a
// milestone or an account stands is worked out from its acts at each reading, and kept nowhere.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { Actor, ExpungeGround } from "@civicsmith/kernel-store";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { ActId } from "@civicsmith/slice-project-stances";
import type { StepId, StepListed } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import type { Text } from "./values.ts";

/** Where a step was taken, as it was when something here came to name it: for one deleted since, which its owner tells
 *  of no more. It names every question of the step's, one that nobody here may see among them, so it is never shown. */
export type StepKept = {
  readonly step: StepId;
  readonly place: StepListed["place"];
};
/** Something a milestone waits for, as it is kept. */
export type Waited = { readonly question: QuestionId } | StepKept;

type SelectionBody = {
  readonly did: "selected";
  /** What came and what went, and nothing that was there, or not there, already. */
  readonly added: readonly C.Selected[];
  readonly removed: readonly C.Selected[];
  readonly why: Text | null;
  readonly undid: ActId | null;
};
type MilestoneBody =
  | {
      readonly did: "milestone_set";
      readonly milestone: C.MilestoneKey;
      readonly name: Text;
      readonly day: string;
      /** All it waits for from now on, what was withheld from whoever set it among it. */
      readonly waitsFor: readonly Waited[];
      /** What it waited for until now and no longer does. */
      readonly takenOff: readonly Waited[];
      readonly reason: Text | null;
    }
  | {
      readonly did: "taken_off";
      readonly milestone: C.MilestoneKey;
      /** `null` for the whole milestone. */
      readonly item: Waited | null;
      readonly reason: Text;
    };
type AccountBody =
  | {
      readonly did: "reported";
      readonly question: Id<string> | null;
      readonly text: Text;
      readonly rests: readonly Id<string>[];
      readonly corrects: C.AccountId | null;
    }
  | {
      readonly did: "interviewed";
      readonly answers: readonly { readonly to: C.InterviewQuestion; readonly answer: Text }[];
      readonly step: StepKept | null;
      readonly corrects: C.AccountId | null;
    }
  | { readonly did: "shared"; readonly text: Text }
  | {
      readonly did: "claimed";
      readonly text: Text;
      readonly from: C.AccountId | null;
      readonly about: Id<string> | null;
    }
  | { readonly did: "step_tied"; readonly step: StepKept }
  | { readonly did: "found_tied"; readonly found: C.Selected | null }
  | { readonly did: "withdrawn" };
/** An event under a flag that a look settled, by its name (`flagEventsSeen`), and what it was of; `null` where its
 *  own cascade says who may be told of it, as of an act on a question. */
export type Settled = { readonly name: string; readonly source: Id<string> | null };
/** What may be done to any bundle here. */
type AnyBody =
  | {
      readonly did: "looked";
      readonly note: Text;
      /** The events that the member was shown, which are told no more. */
      readonly settled: readonly Settled[];
    }
  | {
      readonly did: "expunged";
      readonly acts: readonly ActId[];
      readonly ground: ExpungeGround["ground"];
      readonly hold: "clear" | "in_place" | "unknown";
      /** Why, as the tombstone's own words: no text of the project's, and named by no act as one to be expunged. */
      readonly reason: string;
    };
export type ActBody = SelectionBody | MilestoneBody | AccountBody | AnyBody;
export type Did = ActBody["did"];

/** An act as it is kept: its place in the project's order, which only grows; its id; whose it is, and when. */
export type Act<B extends ActBody = ActBody> = B & {
  readonly n: number;
  readonly act: ActId;
  readonly by: Actor;
  readonly at: Instant;
};
export type ActOf<D extends Did> = Act<Extract<ActBody, { readonly did: D }>>;
export const isDid =
  <D extends Did>(...dids: readonly D[]) =>
  (act: Act): act is ActOf<D> =>
    (dids as readonly Did[]).includes(act.did);

/** The three things a bundle here may hold, by its type. */
export type Holds = "project_selection" | "project_milestones" | "project_account";
/** What an account is, by the act that kept it. */
export type AccountKind = "report" | "interview" | "shared_note" | "claim";
export const KIND_OF: Readonly<Partial<Record<Did, AccountKind>>> = Object.freeze({
  reported: "report",
  interviewed: "interview",
  shared: "shared_note",
  claimed: "claim",
});

/** What a text is on, as `journalWords` names it. */
export type TextOn = AccountKind | "selection" | "milestone" | "flag";

/** Every text an act wrote, with what it is on, in the order it was given: the one list of where words stand here. */
export function textsOf(act: Act): readonly { readonly on: TextOn; readonly text: Text }[] {
  const on = (what: TextOn, ...texts: readonly (Text | null)[]) =>
    texts.flatMap((text) => (text === null ? [] : [{ on: what, text }]));
  switch (act.did) {
    case "selected":
      return on("selection", act.why);
    case "milestone_set":
      return on("milestone", act.name, act.reason);
    case "taken_off":
      return on("milestone", act.reason);
    case "reported":
      return on("report", act.text);
    case "interviewed":
      return on("interview", ...act.answers.map(({ answer }) => answer));
    case "shared":
      return on("shared_note", act.text);
    case "claimed":
      return on("claim", act.text);
    case "looked":
      return on("flag", act.note);
    default:
      return [];
  }
}
/** An act without its words, all else of it as it was. */
export function wordless(act: Act): Act {
  const gone = (text: Text): Text => ({ ...text, words: null });
  switch (act.did) {
    case "selected":
      return act.why === null ? act : { ...act, why: gone(act.why) };
    case "milestone_set":
      return { ...act, name: gone(act.name), reason: act.reason === null ? null : gone(act.reason) };
    case "taken_off":
      return { ...act, reason: gone(act.reason) };
    case "reported":
    case "shared":
    case "claimed":
      return { ...act, text: gone(act.text) };
    case "interviewed":
      return { ...act, answers: act.answers.map(({ to, answer }) => ({ to, answer: gone(answer) })) };
    case "looked":
      return { ...act, note: gone(act.note) };
    default:
      return act;
  }
}
