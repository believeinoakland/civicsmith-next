// What the contract's types must refuse, and that what this package takes fits the package it publishes through. The
// compiler is the test: a line below that starts to compile fails the type-check, and so does one that must compile and
// stops to.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Op } from "@civicsmith/kernel-ops";
import type { FileBeingDestroyed, SignerNotOwner } from "@civicsmith/slice-public-docket";
import type { EditionRefusal, SignedEdition } from "@civicsmith/slice-publication";
import type {
  goOnPublishing,
  judgeThinking,
  Signatures,
  SigningShown,
  SigningStands,
  Statements,
  StoppedBy,
  signCase,
  ThinkingMoved,
  ToSign,
  thinkingJudged,
} from "../contract.ts";

/** Whether two types are the same one: neither a wider nor a narrower one passes. */
type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
/** What an op takes. */
type Takes<O> = O extends Op<infer Input, infer _Answer, infer _Refusal, infer _Class> ? Input : never;
/** What an op refuses with. */
type Refuses<O> = O extends Op<infer _Input, infer _Answer, infer Refusal, infer _Class> ? Refusal : never;
/** One entry of a list. */
type Entry<L> = L extends readonly (infer E)[] ? E : never;

declare const now: SigningShown["signedAt"];
declare const setBy: SigningShown["by"];

/** The text and what an owner signed are all that the published record takes of an edition, the digests read. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export const taken = (text: string, signatures: Signatures, digest: (of: string) => Sha256Hex): SignedEdition => ({
  text,
  signature: signatures.case,
  findings: signatures.findings,
  evidence: signatures.evidence.map((one) => ({ material: digest(one.material), signature: one.signature })),
});

/** Every statement has its place among the signatures: the case's, each finding's and each piece of evidence's. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export const eachSigned: readonly [
  Same<keyof Statements, keyof Signatures>,
  Same<Omit<Entry<Statements["findings"]>, "statement">, Omit<Entry<Signatures["findings"]>, "signature">>,
  Same<Omit<Entry<Statements["evidence"]>, "statement">, Omit<Entry<Signatures["evidence"]>, "signature">>,
] = [true, true, true];

/** A case that fails a check gives nothing to sign. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
export const nothingToSign: Same<
  Extract<ToSign, { readonly ready: false }> extends { statements: unknown } ? 1 : 0,
  0
> = true;

/** The password is the door's to ask, so none comes among what a signing takes. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const askedAtTheDoor: Same<
  Extract<keyof Takes<typeof signCase> | keyof Takes<typeof goOnPublishing>, "password">,
  never
> = true;

/** Going on names the signing it was shown, so that a late call never goes on with the next. */
// canon:343836 — A write over a stale base is never silently applied
// @ts-expect-error `stamp` is required
export const unstamped: Takes<typeof goOnPublishing> = { project: "", preparation: "" };

/** Whatever refuses an edition at its commit can be told of one that was stopped, but what is waited for. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const told: (code: Exclude<EditionRefusal, FileBeingDestroyed | SignerNotOwner>) => StoppedBy = (code) => code;
/** A file being destroyed stops no signed edition: it is tried again. */
// canon:8ghvb1 — Undetermined is a first-class answer
// @ts-expect-error it is never why one was stopped
export const waitedFor: StoppedBy = "file_being_destroyed";
/** One stopped says why, and what failed is said or withheld, never left out. */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// @ts-expect-error `failed` is required
export const unexplained: SigningStands = { is: "stopped", at: now, why: "gave_up", changed: [] };

/** Signer and deliverer are two facts. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const twoFacts: Pick<SigningShown, "by" | "deliveredBy"> = { by: setBy, deliveredBy: setBy };

/** Whether something tells of a source is read by those alone who may judge it. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const readAsJudged: Same<Refuses<typeof thinkingJudged> | ThinkingMoved, Refuses<typeof judgeThinking>> = true;
