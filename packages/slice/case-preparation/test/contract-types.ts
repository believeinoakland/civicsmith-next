// What the contract's types must refuse, and that what this package gives fits the slots it fills. The compiler is the
// test: a line below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { ForeignCode, Op } from "@civicsmith/kernel-ops";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { HowTheyKnow } from "@civicsmith/slice-case-facts";
import type { RecordCheck } from "@civicsmith/slice-case-judging";
import type { OwedFile } from "@civicsmith/slice-publication";
import type { Composed, Missing } from "@civicsmith/slice-review-copies";
import type {
  askForCredits,
  CaseChecked,
  CaseFault,
  CaseNotice,
  CaseWant,
  CHECK_VOIDS,
  CreditChosen,
  CreditShown,
  creditAsked,
  DeterminationsForCases,
  ExpungedPlace,
  HeldState,
  heldFindings,
  LateDisclosureCode,
  lastLook,
  MadeReady,
  NotHeld,
  OutwardActsReader,
  PreparedByAnother,
  PreparedCase,
  preparedFor,
  readOwedFile,
  recheck,
  UNREAD_AS,
  VoidCause,
  WANTED_AS,
} from "../contract.ts";

declare const fault: CaseFault;
declare const wantedAs: typeof WANTED_AS;
declare const unreadAs: typeof UNREAD_AS;
declare const voids: typeof CHECK_VOIDS;
declare const want: CaseWant;
declare const place: Omit<CaseFault, "check" | "told" | "name" | "hour">;

/** Whether two types are the same one. */
type Same<A, B> = [A, B] extends [B, A] ? true : false;
/** What an op takes, and what it answers. */
type Takes<O> = O extends Op<infer Input, infer _Answer, infer _Refusal, infer _Class> ? Input : never;
type Answers<O> = O extends Op<infer _Input, infer Answer, infer _Refusal, infer _Class> ? Answer : never;
/** The codes a function of the handle refuses by. */
type Refuses<F extends (...args: never[]) => unknown> =
  Awaited<ReturnType<F>> extends infer Result ? (Result extends { readonly code: infer Code } ? Code : never) : never;
declare const prepared: PreparedCase;
declare const acts: NonNullable<ReturnType<OutwardActsReader>>;

/** Every fault and everything wanted is one of the things a review copy lists as missing. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const missing: Composed["missing"][number] = fault;
const wantedCheck: Missing["check"] = want.want === "readable" ? unreadAs[want.part] : wantedAs[want.want];
export const wanted: Composed["missing"][number] = { ...place, hour: null, check: wantedCheck, told: want.told };

/** Every check a second judging could refuse voids a held case by some cause, but the three judged as of its writing. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const voidsBy: Readonly<Record<RecordCheck, readonly VoidCause[]>> = voids;
export const asOfItsWriting: Same<
  { [Check in RecordCheck]: (typeof CHECK_VOIDS)[Check] extends readonly [] ? Check : never }[RecordCheck],
  "searched_misstated" | "machine_drafts_misstated" | "framing_carried"
> = true;

/** That a withdrawal waits is told, and never at which document. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const whereItWaits: Extract<CaseFault, { readonly check: "withdrawal_waiting" }>["material"] = null;
/** What tells the hour is said by what is to be done of it. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// @ts-expect-error `hour` says which
export const someHour: Extract<CaseFault, { readonly check: "hour_told" }>["hour"] = null;

/** Nobody is told, by a field or a count, that a contribution's author left the team. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const shownOfACredit: Same<keyof CreditShown, "for" | "mine" | "chosen" | "last" | "asked"> = true;
export const answeredOfAsking: Same<keyof Answers<typeof askForCredits>, "asked" | "withheld"> = true;
/** A member asked is given no project, and gives none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const askNames: Same<keyof Takes<typeof creditAsked>, "ask"> = true;
/** A credit's words are removed by the contribution, so that no name can be tried. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const removedBy: Same<keyof Extract<ExpungedPlace, { readonly at: "credit" }>, "at" | "draft" | "for"> = true;
/** Making evidence ready says that a timestamp waits, and not when nor why. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export const saidOfReadying: Same<keyof MadeReady, "document" | "lacking" | "waits"> = true;

/** A member's own matter is a thing wanted, and no notice an owner may pass over. */
// canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
export const ownMatterWanted: Extract<CaseWant["want"], "own_matter_stated"> = "own_matter_stated";
// @ts-expect-error it is no notice
export const ownMatterNoticed: CaseNotice["notice"] = "own_matter";
/** How a withheld source knows is said, or that it can't be; and it is wanted of any the case withholds. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export const howWanted: Extract<CaseWant["want"], "how_they_know"> = "how_they_know";
// @ts-expect-error neither the words nor that it is not safe
export const leftUnsaid: HowTheyKnow = {};
/** A finding made under another declared bias is said, with how that stands. */
// canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
export const biasDebt: Extract<CaseNotice, { readonly notice: "bias_debt" }>["stands"] = "open";
/** Each document's grade is shown, and whether it is co-attested. */
// canon:jnt858 — A co-attested Grade B is sufficient to publish
export const documentsShown: Pick<CaseChecked["documents"][number], "grade" | "coAttested"> = {
  grade: "B",
  coAttested: true,
};

/** Only who prepared a case signs it, and nothing goes out for one that is not held. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const anothers: readonly [
  Extract<Refuses<typeof preparedFor>, PreparedByAnother>,
  Extract<Refuses<typeof recheck>, PreparedByAnother>,
  Extract<Refuses<typeof lastLook>, PreparedByAnother>,
  Extract<Refuses<typeof readOwedFile>, NotHeld>,
] = ["prepared_by_another", "prepared_by_another", "prepared_by_another", "not_held"];
/** A held case that could not be read is said. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const untold: ReturnType<typeof heldFindings>["untold"] = true;

/** The actions and the risk class are the document's own. */
export const stated: Pick<CaseDocument, "actions" | "risk"> = { actions: acts.acts, risk: acts.risk };

/** What determinations give is in the document's own form, as their outcomes are. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
declare const determined: NonNullable<ReturnType<DeterminationsForCases["read"]>>;
export const concluded: Pick<CaseDocument, "determinations" | "outcomes"> = determined;

/** A signature is over the text of one document, which goes with it. */
export const text: string = prepared.text;
export const document: CaseDocument = prepared.document;

/** What the published record says it is owed is what evidence is asked for by. */
export const owed: (file: OwedFile) => Parameters<typeof readOwedFile>[3] = (file) => file;

/** A late disclosure's code is a code of this package's, and no other package's by accident. */
// @ts-expect-error a plain code is branded where it crosses
export const late: ForeignCode = "calculation_differs" satisfies LateDisclosureCode;

/** By name is by handle: the act takes the level, and no name with it. */
// canon:31kwke — Attribution level
export const byHandle: CreditChosen = { level: "name" };
// @ts-expect-error no name is typed
export const typedName: CreditChosen = { level: "name", name: "A. Member" };
/** A level kept from the last published edition is told from one chosen for this one, by that edition's number. */
// canon:9xr2xx — Choose how I am named for my observation in a case
export const kept: NonNullable<CreditShown["chosen"]>["kept"] = 2;
/** One whose member has not been asked again is wanted, and never of the publisher's own, which is never kept. */
export const askedAgain: Extract<CaseWant, { want: "credit_asked" }>["for"] = { attested: prepared.project };
// @ts-expect-error the publisher's own level is never kept
export const askedOfPublisher: Extract<CaseWant, { want: "credit_asked" }>["for"] = "publishing";
export const inForce: Same<keyof NonNullable<CreditShown["chosen"]>, "level" | "name" | "at" | "kept"> = true;

/** What could not be told is never held, and gives no cause. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// @ts-expect-error a void check says why
export const unexplained: HeldState = { is: "void" };

/** The publisher's own acknowledgment is asked with how the thing stood. */
// @ts-expect-error `shown` is required
export const blind: CaseWant = {
  told: "owners",
  want: "self_attested_acknowledged",
  document: prepared.project,
  lacking: [],
  askedAgain: null,
};

/** What waits for a held case to be published is told, by the determination or by the act that carried an outcome. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
declare const waiting: NonNullable<ReturnType<DeterminationsForCases["read"]>>["waiting"][number];
export const waits: CaseNotice = { notice: "waits_for_publication", what: waiting };
