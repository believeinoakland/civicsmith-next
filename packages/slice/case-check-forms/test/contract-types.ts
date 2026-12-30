// What the contract's types must refuse, and that what is found fits what a review copy lists. The compiler is the test: a
// line below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { Id } from "@civicsmith/kernel-grammar";
import type { HowTheyKnow } from "@civicsmith/slice-case-facts";
import type { RecordCheck, StatedCheck } from "@civicsmith/slice-case-judging";
import type { Composed, Missing } from "@civicsmith/slice-review-copies";
import type {
  CaseFault,
  CaseNotice,
  CaseWant,
  CHECK_VOIDS,
  DocumentShown,
  MovedCause,
  RuleUnstated,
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

/** Every fault and everything wanted is one of the things a review copy lists as missing. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const missing: Composed["missing"][number] = fault;
const wantedCheck: Missing["check"] = want.want === "readable" ? unreadAs[want.part] : wantedAs[want.want];
export const wanted: Composed["missing"][number] = { ...place, hour: null, check: wantedCheck, told: want.told };

/** Every check a second judging could refuse voids a held case by some cause, but the four judged as of its writing. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const voidsBy: Readonly<Record<RecordCheck | StatedCheck, readonly MovedCause[]>> = voids;
export const asOfItsWriting: Same<
  {
    [Check in RecordCheck | StatedCheck]: (typeof CHECK_VOIDS)[Check] extends readonly [] ? Check : never;
  }[RecordCheck | StatedCheck],
  "marking_unconfirmed" | "searched_misstated" | "machine_drafts_misstated" | "framing_carried"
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
export const documentsShown: Pick<DocumentShown, "grade" | "coAttested"> = {
  grade: "B",
  coAttested: true,
};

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

/** What is out of sight, or can't be told of, is no reason that anybody is told. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
type CannotGo = Extract<RuleUnstated, { readonly is: "not_publishable" }>["cannotGo"][number]["why"];
// @ts-expect-error `null` stands for it, and says no more
export const outOfSight: CannotGo = "not_told";
