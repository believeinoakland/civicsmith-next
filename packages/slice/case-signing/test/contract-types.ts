// What the contract's types must refuse, and that what this package takes fits the package it publishes through. The
// compiler is the test: a line below that starts to compile fails the type-check, and so does one that must compile and
// stops to.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Op } from "@civicsmith/kernel-ops";
import type { EditionRefusal, FileBeingDestroyed, SignedEdition } from "@civicsmith/slice-publication";
import type {
  cancelPublishing,
  HoldsReader,
  judgeThinking,
  movePublishing,
  OpenRequest,
  Signatures,
  SigningShown,
  SigningStands,
  Statements,
  StoppedBy,
  signCase,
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

declare const given: Signatures;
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

/** No signature says when an edition is published, so moving its time asks for none. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
export const movedBy: Same<keyof Takes<typeof movePublishing>, "project" | "preparation" | "stamp" | "at"> = true;
/** The password is given with every signing. */
// canon:5fms5n — Choose when it becomes public, enter your password again, and sign
// @ts-expect-error `password` is required
export const unasked: Takes<typeof signCase> = {
  project: "",
  preparation: "",
  signing: "",
  signatures: given,
  at: null,
};

/** A cancel names the signing it was shown, so a late one never cancels the next, and is told so. */
// canon:343836 — A write over a stale base is never silently applied
// @ts-expect-error `stamp` is required
export const unstamped: Takes<typeof cancelPublishing> = { project: "", preparation: "" };
/** A move or a cancel made over a signing that changed since is refused by name. */
// canon:343836 — A write over a stale base is never silently applied
export const stale: Refuses<typeof movePublishing> & Refuses<typeof cancelPublishing> = "signing_moved";

/** Whatever refuses an edition at its commit can be told of one that was stopped, but what is waited for. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
export const told: (code: Exclude<EditionRefusal, FileBeingDestroyed>) => StoppedBy = (code) => code;
/** A file being destroyed stops no signed edition: it is tried again. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// @ts-expect-error it is never why one was stopped
export const waitedFor: StoppedBy = "file_being_destroyed";
/** One stopped says why, and what failed is said or withheld, never left out. */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// @ts-expect-error `failed` is required
export const unexplained: SigningStands = { is: "stopped", at: now, why: "gave_up", changed: [] };

/** A set time that would tell an unnamed source's hour is never shown without saying so. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// @ts-expect-error `tellsHour` is required
export const unwarned: SigningStands = {
  is: "waiting",
  at: now,
  local: { date: "2026-12-23", time: "08:00" },
  zone: "America/Los_Angeles",
  setBy,
  setAt: now,
};

/** Signer and deliverer are two facts. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const twoFacts: Pick<SigningShown, "by" | "deliveredBy"> = { by: setBy, deliveredBy: setBy };

/** Whether something tells of a source is read by those alone who may judge it. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const readAsJudged: Same<Refuses<typeof thinkingJudged>, Refuses<typeof judgeThinking>> = true;

/** A hold that can't be told is no answer that none stands. */
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const untold: ReturnType<HoldsReader> = null;
/** A hold is asked of what the case carries, and not of the case and its project alone. */
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const heldBy: Same<keyof Parameters<HoldsReader>[0], "project" | "case" | "carries"> = true;
/** An open request says whether a reply came. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
// @ts-expect-error `answered` is required
export const silent: OpenRequest = { asked: "The clerk", at: now, closes: null };
