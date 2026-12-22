// What the contract's types must refuse, and that what this package takes fits the package it publishes through. The
// compiler is the test: a line below that starts to compile fails the type-check, and so does one that must compile and
// stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { EditionRefusal, SignedEdition } from "@civicsmith/slice-publication";
import type {
  HoldsReader,
  movePublishing,
  OpenRequest,
  Signatures,
  SigningShown,
  SigningStands,
  Statements,
  StoppedBy,
  signCase,
  ToSign,
} from "../contract.ts";

/** Whether two types are the same one. */
type Same<A, B> = [A, B] extends [B, A] ? true : false;
/** What an op takes. */
type Takes<O> = O extends Op<infer Input, infer _Answer, infer _Refusal, infer _Class> ? Input : never;

/** What an owner signs is what the published record takes, and every statement has its place among the signatures. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
declare const signed: SignedEdition;
export const taken: Signatures = { case: signed.signature, findings: signed.findings, evidence: signed.evidence };
export const eachSigned: Same<keyof Statements, keyof Signatures> = true;

/** A case that fails a check gives nothing to sign. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
export const nothingToSign: Same<
  Extract<ToSign, { readonly ready: false }> extends { statements: unknown } ? 1 : 0,
  0
> = true;

/** No signature says when an edition is published, so moving its time asks for none. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
export const movedBy: Same<keyof Takes<typeof movePublishing>, "project" | "preparation" | "at"> = true;
/** The password is given with every signing. */
// canon:5fms5n — Choose when it becomes public, enter your password again, and sign
// @ts-expect-error `password` is required
export const unasked: Takes<typeof signCase> = {
  project: "",
  preparation: "",
  signing: "",
  signatures: taken,
  at: null,
};

/** Whatever refuses an edition at its commit can be told of one that was stopped. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
export const told: (code: EditionRefusal) => StoppedBy = (code) => code;
/** One stopped says why, and what failed is said or withheld, never left out. */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
declare const now: SigningShown["signedAt"];
// @ts-expect-error `failed` is required
export const unexplained: SigningStands = { is: "stopped", at: now, why: "gave_up", changed: [] };

/** A hold that can't be told is no answer that none stands. */
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const untold: ReturnType<HoldsReader> = null;
/** An open request says whether a reply came. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
// @ts-expect-error `answered` is required
export const silent: OpenRequest = { asked: "The clerk", at: now, closes: null };
