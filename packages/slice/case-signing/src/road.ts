// The road from a signature to the public edition: every check that is made of a case, and the one place that publishes.

import type { NotAnOwner } from "@civicsmith/kernel-authority";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import {
  type CaseNotReady,
  lastLook,
  type NotHeld,
  type OwnersLooks,
  type PreparationUnknown,
  type PreparedByAnother,
  type PreparedCase,
  preparedWithheld,
  recheck,
} from "@civicsmith/slice-case-preparation";
import { showStake } from "@civicsmith/slice-projects";
import {
  type ClearedEdition,
  clearEdition,
  type FindingUnsigned,
  publishEdition,
  readyEdition,
  verifyEdition,
} from "@civicsmith/slice-publication";
import { chainOf } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { positionIn } from "./door.ts";
import {
  type Fault,
  faultOf,
  type Judged,
  notAnOwner,
  ofEdition,
  ofPrepared,
  ofSigned,
  THINKING_MOVED,
  unread,
} from "./faults.ts";
import { moveFilesOf } from "./files.ts";
import { type Mark, marksOf, marksToKeep } from "./marks.ts";
import {
  asItIs,
  clearSignatures,
  endAskings,
  type Held,
  isAgreed,
  looksAt,
  NOT_AGREED,
  owe,
  type Signing,
  signaturesOf,
  standsOf,
  whyOver,
  withheldBy,
} from "./signings.ts";
import type { State } from "./state.ts";
import { momentSigned } from "./statements.ts";
import { movedSince } from "./thinking.ts";
import { accept } from "./values.ts";

/** What refuses a case before anything of it is recorded. */
export type Refusal =
  | PreparationUnknown
  | NotAnOwner
  | PreparedByAnother
  | NotHeld
  | CaseNotReady
  | C.PublishRefused
  | ForeignCode
  | FindingUnsigned;
const fails = <K extends string>(fault: Fault<K>): Judged<never, K> => ({ ok: false, fault });

// ---- the checks ----

/** Which questions the findings of a case were divided from, or beside, that its text says are not published. They are
 *  read in the signer's own call, who may see them, and `null` is that they can't be read. */
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
export async function heldBack(
  state: State,
  ctx: CallContext,
  document: CaseDocument,
): Promise<readonly Held[] | null> {
  const held: Held[] = [];
  for (const { inquiry, dividedFrom } of document.chain) {
    if (dividedFrom === null || (dividedFrom.parent !== "not_published" && !dividedFrom.othersNotPublished)) continue;
    const chain = await chainOf(state.given.reading, ctx, {
      question: inquiry,
      version: null,
      stands: new Map(),
      audience: "public",
      credits: [],
    });
    const from = chain.ok ? chain.value.findings.get(inquiry)?.dividedFrom : null;
    if (from === null || from === undefined) return null;
    if (dividedFrom.parent === "not_published") held.push({ finding: inquiry, other: from.parent, as: "parent" });
    const stated = new Set<string>(dividedFrom.siblings);
    for (const other of from.siblings) if (!stated.has(other)) held.push({ finding: inquiry, other, as: "sibling" });
  }
  return held;
}

/** Every check of the case, made again over its own text as the record stands now. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
export async function checked(state: State, ctx: CallContext, prepared: PreparedCase) {
  const again = await recheck(state.given.preparing, ctx, prepared);
  return again.ok ? ({ ok: true, value: true } as const) : fails(ofPrepared(state, prepared, again));
}
/** What the case withholds the source of, by its marks: those to be compared alone, or to be kept with a signing. */
export function withheldOf(
  state: State,
  ctx: CallContext,
  { project, preparation }: PreparedCase,
  to: "compare" | "keep",
): Judged<readonly Mark[], NotHeld> {
  const told = preparedWithheld(state.given.preparing, ctx, project, preparation);
  const withheld = told.ok ? told.value.withheld : null;
  if (withheld === null) return fails(unread());
  const value = to === "keep" ? marksToKeep(state, ctx, project, withheld) : marksOf(state, project, withheld);
  return { ok: true, value };
}
/** What must still hold in the very turn in which the case is signed or published, waiting for nothing: whether a source
 *  withdrew, whether every owner agrees, by the looks taken before that turn, and whether what it opens to the public has
 *  moved. `since` is when it was signed, `null` as it is. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:f5684r — A consent covers one entry for one audience
export function stillStands(
  state: State,
  ctx: CallContext,
  prepared: PreparedCase,
  withheld: readonly Mark[],
  since: Instant | null,
  looks: OwnersLooks,
) {
  const last = lastLook(state.given.preparing, ctx, prepared);
  if (!last.ok) return fails(ofPrepared(state, prepared, last));
  if (!isAgreed(state, prepared, since, looks)) return fails(faultOf(NOT_AGREED));
  return movedSince(state, prepared, withheld) ? fails(THINKING_MOVED) : ({ ok: true, value: true } as const);
}

/** Verifies an edition as its owner signed it. What it answers is good only in the run that asked. */
export async function verified(state: State, ctx: CallContext, prepared: PreparedCase, signatures: C.Signatures) {
  const signed = {
    text: prepared.text,
    signature: signatures.case,
    findings: signatures.findings,
    // What is no digest is the fingerprint of nothing here, and is refused as that.
    evidence: signatures.evidence as readonly { readonly material: Sha256Hex; readonly signature: string }[],
  };
  const edition = await verifyEdition(state.given.publication, ctx, signed, ctx.caller);
  return edition.ok ? edition : fails(ofSigned(edition.code, edition));
}
type Verified = Extract<Awaited<ReturnType<typeof verified>>, { readonly ok: true }>["value"];
/** Clears a verified edition as signed at that time, which is the recorded one at every run. */
export function clearedAt(
  state: State,
  prepared: PreparedCase,
  edition: Verified,
  signedAt: Instant,
): Judged<ClearedEdition, C.PublishRefused | NotAnOwner> {
  const act = { signedAt: momentSigned(prepared.document, signedAt), delivered: "by_signer" } as const;
  const cleared = clearEdition(state.given.publication, edition, act);
  return cleared.ok ? cleared : fails(ofEdition(cleared.code, cleared));
}

// ---- the last road ----

/** The one way to `publishEdition`, for a signing whose every file is held (rule: from the signature to the public
 *  edition). It answers `published`; `ended`, where the signing was published or stopped by another meanwhile; or what
 *  stood in the way. */
// canon:17htym — Publication is one-way
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export async function publish(
  state: State,
  ctx: CallContext,
  signing: Signing,
  prepared: PreparedCase,
): Promise<"published" | "ended" | Fault> {
  const { publication, projects } = state.given;
  const edition = await verified(state, ctx, prepared, signaturesOf(state, signing));
  if (!edition.ok) return edition.fault;
  const cleared = clearedAt(state, prepared, edition.value, signing.signedAt);
  if (!cleared.ok) return cleared.fault;
  const again = await checked(state, ctx, prepared);
  if (!again.ok) return again.fault;
  const looks = await looksAt(state, signing.project);
  const ready = await readyEdition(publication, ctx, cleared.value);
  if (!ready.ok) {
    if (ready.code === "file_not_carried") {
      const { file } = ready;
      return { code: ready.code, facts: [], reason: null, ...(file === undefined ? {} : { lost: file }) };
    }
    return ofSigned(ready.code as Parameters<typeof ofSigned>[0], ready);
  }

  // From here on nothing waits: whatever else commits does so before this turn or after it.
  const stands = standsOf(state, asItIs(state, signing));
  if (stands.is !== "publishing") return "ended";
  const over = whyOver(state, signing, stands.until, looks);
  if (over !== null) return faultOf(over);
  if (positionIn(state, ctx, signing.project) !== "owner") return notAnOwner;
  const still = stillStands(state, ctx, prepared, withheldBy(state, signing), signing.signedAt, looks);
  if (!still.ok) return still.fault;
  const out = publishEdition(publication, ready.value);
  if (!out.ok) return ofEdition(out.code, out);
  // A stake that can't be read now is shown by `case-publishing`: the signed text states it.
  showStake(projects, signing.project);
  noted(state, ctx, signing);
  return "published";
}
/** Lets go of what the published record holds now of a signing whose edition is out, its signatures and files, and ends
 *  what asked for one of its draft. */
export function letGo(tx: Transaction, signing: Signing, at: Instant): void {
  clearSignatures(tx, signing);
  moveFilesOf(tx, signing, "published");
  endAskings(tx, signing, at);
}
/** Notes that a signing's edition is out, with all that follows still to be done. */
function noted(state: State, ctx: CallContext, signing: Signing): void {
  const at = state.instant();
  state.transact(signing.project, ctx, (tx) => {
    letGo(tx, signing, at);
    owe(tx, signing, at);
    return accept(true);
  });
}
