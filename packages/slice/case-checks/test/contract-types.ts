// What the contract's types must refuse, and that what this package gives fits the slots it fills. The compiler is the
// test: a line below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { Id } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { HowTheyKnow } from "@civicsmith/slice-case-facts";
import type { RecordCheck } from "@civicsmith/slice-case-judging";
import type { Composed, Missing } from "@civicsmith/slice-review-copies";
import type {
  CaseFault,
  CaseJudged,
  CaseNotice,
  CaseWant,
  CHECK_VOIDS,
  DeterminationsForCases,
  LateDisclosureCode,
  MovedCause,
  OutwardActsReader,
  UNREAD_AS,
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
declare const material: Id<string>;
declare const acts: NonNullable<ReturnType<OutwardActsReader>>;

/** Every fault and everything wanted is one of the things a review copy lists as missing. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const missing: Composed["missing"][number] = fault;
const wantedCheck: Missing["check"] = want.want === "readable" ? unreadAs[want.part] : wantedAs[want.want];
export const wanted: Composed["missing"][number] = { ...place, hour: null, check: wantedCheck, told: want.told };

/** Every check a second judging could refuse voids a held case by some cause, but the three judged as of its writing. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const voidsBy: Readonly<Record<RecordCheck, readonly MovedCause[]>> = voids;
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
export const documentsShown: Pick<CaseJudged["documents"][number], "grade" | "coAttested"> = {
  grade: "B",
  coAttested: true,
};

/** The actions and the risk class are the document's own. */
export const stated: Pick<CaseDocument, "actions" | "risk"> = {
  actions: acts.acts.map(({ act }) => act),
  risk: acts.risk,
};

/** What determinations give is in the document's own form, as their outcomes are. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
declare const determined: NonNullable<Awaited<ReturnType<DeterminationsForCases["read"]>>>;
export const concluded: Pick<CaseDocument, "determinations" | "outcomes"> = determined;

/** A late disclosure's code is a code of this package's, and no other package's by accident. */
// @ts-expect-error a plain code is branded where it crosses
export const late: ForeignCode = "calculation_differs" satisfies LateDisclosureCode;

/** One whose member has not been asked again is wanted, and never of the publisher's own, which is never kept. */
export const askedAgain: Extract<CaseWant, { want: "credit_asked" }>["for"] = { attested: material };
// @ts-expect-error the publisher's own level is never kept
export const askedOfPublisher: Extract<CaseWant, { want: "credit_asked" }>["for"] = "publishing";

/** The publisher's own acknowledgment is asked with how the thing stood. */
// @ts-expect-error `shown` is required
export const blind: CaseWant = {
  told: "owners",
  want: "self_attested_acknowledged",
  document: material,
  lacking: [],
  askedAgain: null,
};

/** What waits for a held case to be published is told, by the determination or by the act that carried an outcome. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
declare const waiting: (typeof determined)["waiting"][number];
export const waits: CaseNotice = { notice: "waits_for_publication", what: waiting };
