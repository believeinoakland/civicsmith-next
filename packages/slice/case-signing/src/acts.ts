// The acts of an owner who signs: what their key would sign, the signing, and going on with one.

import { keyOfSignature } from "@civicsmith/found-signatures";
import { type KeyEntry, keyRoster, type SigningKey } from "@civicsmith/kernel-credentials";
import { canonicalJson, type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { acquireClaim, releaseClaim } from "@civicsmith/kernel-store";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import {
  heldStateOf,
  lastLook,
  ownersAwaited,
  type PreparedCase,
  preparedFor,
  preparedWithheld,
  readPrepared,
  recheck,
  settlePrepared,
} from "@civicsmith/slice-case-preparation";
import { type ClearedEdition, filesOwed, foreseeEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { callNow, carryFiles, loseFile, mayMakeReady } from "./carrying.ts";
import { doorFor, type Named, positionIn } from "./door.ts";
import { type Fault, ofPrepared, ofSigned, refusedBy, THINKING_MOVED, unread } from "./faults.ts";
import { oweFiles } from "./files.ts";
import { follow } from "./following.ts";
import { checked, clearedAt, heldBack, publish, stillStands, verified, withheldOf } from "./road.ts";
import {
  asItIs,
  isGiven,
  isOwing,
  looksAt,
  metBy,
  numberIn,
  ofPreparation,
  type Reason,
  record,
  refOf,
  type Signing,
  shown,
  signaturesOf,
  signingsOf,
  stampOf,
  standsOf,
  stop,
  whyOver,
} from "./signings.ts";
import type { State } from "./state.ts";
import { hourToldUntil, statementsOf } from "./statements.ts";
import { movedSince } from "./thinking.ts";
import { accept, must, refuse } from "./values.ts";

const editionOf = ({ as, sha256: text, project, preparation }: PreparedCase) => ({ as, text, project, preparation });
/** The prepared case whole, while its check is held, or why its owner may not sign it now. */
function heldCase(state: State, ctx: CallContext, named: Named) {
  const prepared = preparedFor(state.given.preparing, ctx, named.project, named.preparation);
  return prepared.ok ? prepared : ({ ok: false, fault: ofPrepared(state, named, prepared) } as const);
}
/** The same, and also while it can't be told whether its check is held, by the text its preparer may read: whoever asks
 *  has every check made again of it (`recheck`), which settles that or says what stands in the way. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function openCase(state: State, ctx: CallContext, named: Named): Promise<ReturnType<typeof heldCase>> {
  const held = heldCase(state, ctx, named);
  if (held.ok || held.fault.code !== "not_held") return held;
  if (heldStateOf(state.given.preparing, named.project, named.preparation)?.is !== "undetermined") return held;
  const read = await call(state.given.ops, ctx, readPrepared, named);
  if (!read.ok || read.value.by !== ctx.caller) return held;
  const {
    text,
    sha256: digest,
    unseen,
    preparation,
    draft,
    as,
    by,
    at,
    findings,
    beneath,
    opens,
    draftMoved,
  } = read.value;
  if (text === null || digest === null || unseen) return held;
  const document = readCaseDocument(text);
  if (!document.ok) return held;
  const its = { preparation, draft, as, by, at, findings, beneath, opens, draftMoved };
  return { ok: true, value: { ...its, project: named.project, sha256: digest, text, document: document.value } };
}

// ---- before signing ----

/** The requests for comment still open on these findings, that the call may see; `null` where they can't be read. */
const requestsOn = (state: State, ctx: CallContext, findings: readonly Id<string>[]) =>
  state.requests?.(ctx, findings) ?? null;
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
export async function openRequestsRun(state: State, ctx: CallContext, args: C.PreparationNamed) {
  const door = doorFor(state, ctx, args);
  if (!door.ok) return door;
  const told = preparedWithheld(state.given.preparing, ctx, door.value.project, door.value.preparation);
  if (!told.ok) return told;
  const { stands, findings } = told.value;
  if (stands.is !== "held" && stands.is !== "undetermined") return refuse("not_held");
  return accept({ requests: requestsOn(state, ctx, findings) });
}

export async function whatToSignRun(state: State, ctx: CallContext, args: C.PreparationNamed) {
  const door = doorFor(state, ctx, args);
  if (!door.ok) return door;
  const named = door.value;
  const { given } = state;
  const held = await openCase(state, ctx, named);
  if (!held.ok) return refusedBy(held.fault);
  const prepared = held.value;
  const { document, sha256: text } = prepared;
  let looks = await looksAt(state, named.project);
  /** Whether a signing still stands in the way of another: one that is over doesn't, though its stop isn't written yet. */
  const isLive = (one: Signing | undefined) => {
    if (one === undefined) return false;
    const stands = standsOf(state, one);
    return stands.is === "publishing" && whyOver(state, one, stands.until, looks) === null;
  };
  if (isLive(ofPreparation(state, named)[0])) return refuse("already_signed");
  // canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
  const foreseen = foreseeEdition(given.publication, prepared.text, ctx.caller);
  if (!foreseen.ok) {
    const { code, facts } = ofSigned(foreseen.code, foreseen);
    return refuse(code as C.TextOutlived | "case_checks_failed", { facts });
  }
  if (foreseen.value.some((one) => one.refused === "signer_not_owner")) return refuse("not_an_owner");

  // The keys as they stand are read first, since what is asked last of the case must be asked in the turn that answers.
  const roster = must(await call(given.ops, ctx, keyRoster, { member: ctx.caller }), "the roster of keys");
  const keys = roster.filter((one: KeyEntry) => one.accepted).map((one: KeyEntry) => one.key);
  const references = await heldBack(state, ctx, document);
  const told = {
    as: prepared.as,
    keys,
    hourToldUntil: hourToldUntil(document, state.instant()),
    // canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
    requests: requestsOn(
      state,
      ctx,
      prepared.findings.map((one) => one.finding),
    ),
  };
  /** Whose agreement is awaited at the instant that is told of. */
  const awaited = () => ownersAwaited(given.preparing, named.project, named.preparation, null, looks);
  /** What stands in the way, to whoever may see it: what fails and is wanted, or that the case can't be told of. */
  const inTheWay = (stands: Extract<Awaited<ReturnType<typeof recheck>>, { readonly ok: false }>) => {
    const { code, faults = [], wants = [] } = stands;
    // What the published record would refuse for now alone voids nothing, and is still what its owner has to know.
    const isKnown = code === "not_held" && faults.some((one) => !one.unmade);
    if (code !== "case_not_ready" && !isKnown) return refusedBy(ofPrepared(state, named, { ...stands, code }));
    const awaits = awaited();
    if (faults.length + wants.length === 0 || awaits === null) return refusedBy(unread());
    return accept({ ...told, awaits, ready: false, faults, wants } as const);
  };
  const again = await recheck(given.preparing, ctx, prepared);
  looks = await looksAt(state, named.project);
  if (!again.ok) return inTheWay(again);
  // From here on nothing waits, so that all of it is told as it stands at one instant.
  const last = lastLook(given.preparing, ctx, prepared);
  if (!last.ok) return inTheWay(last);
  const withheld = withheldOf(state, ctx, prepared, "compare");
  if (!withheld.ok) return refusedBy(withheld.fault);
  if (references === null) return refusedBy(unread());
  if (movedSince(state, prepared, withheld.value)) return refusedBy(THINKING_MOVED);
  const [now] = ofPreparation(state, named);
  if (isLive(now)) return refuse("already_signed");
  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  const awaits = awaited();
  if (awaits === null) return refusedBy(unread());
  if (awaits.length > 0) return accept({ ...told, awaits, ready: false, faults: [], wants: [] } as const);
  const signing = refOf(named, (now?.number ?? 0) + 1);
  return accept({ ...told, awaits, ready: true, signing, statements: statementsOf(document, text) } as const);
}

// ---- signing ----

/** How long a call holds a signing: longer than it carries files, with time for the last road. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
const HOLDS_FOR = 15 * 60 * 1000;
export const claim = (state: State, { project, place }: Signing, by: CallContext["caller"]) =>
  acquireClaim(state.store(project), `signing-${place}`, by, HOLDS_FOR);

const REPLACED: Reason = { why: "not_held", changed: ["replaced"], failed: [] };

export async function signRun(
  state: State,
  ctx: CallContext,
  args: C.PreparationNamed & { readonly signing: string; readonly signatures: C.Signatures },
) {
  // Asked before what waits too: one who may not enter waits for no owner of a project they can't learn of.
  const entered = doorFor(state, ctx, args);
  if (!entered.ok) return entered;
  let looks = await looksAt(state, entered.value.project);
  const door = doorFor(state, ctx, args);
  if (!door.ok) return door;
  const named = door.value;
  const { signatures } = args;
  const given = sha256(canonicalJson(signatures as unknown as JsonValue));
  /** What the signing that `args.signing` names answers: as it stands, or that it moved; `null` where none was made
   *  and the next is meant. */
  const before = () => {
    const made = ofPreparation(state, named);
    if (made.some((one) => one.by !== ctx.caller)) return refuse("prepared_by_another");
    const number = numberIn(args.signing);
    const its = made.find((one) => one.number === number);
    if (its !== undefined)
      return args.signing === refOf(its, its.number) && isGiven(state, its, given)
        ? accept(shown(state, ctx, metBy(state, ctx, its, looks)))
        : refuse("signing_moved");
    return number === (made[0]?.number ?? 0) + 1 ? null : refuse("signing_moved");
  };
  const known = before();
  if (known !== null) {
    await arm(state.given.scheduler);
    return known;
  }
  /** A refusal of what was asked again after a wait: another press may have been recorded meanwhile, by which the check
   *  has ended too, and this one then answers as that stands. */
  const waited = <K extends string>(fault: Fault<K>) => before() ?? refusedBy(fault);

  const held = await openCase(state, ctx, named);
  if (!held.ok) return waited(held.fault);
  const prepared = held.value;
  const of = editionOf(prepared);
  const number = numberIn(args.signing) ?? 0;
  if (args.signing !== refOf(of, number)) return refuse("signing_moved");
  const edition = await verified(state, ctx, prepared, signatures);
  if (!edition.ok) return waited(edition.fault);
  const signer = keyOfSignature(signatures.case);
  if (!signer.ok) throw new TypeError("case-signing: a signature that stands names no key");
  const references = await heldBack(state, ctx, prepared.document);
  const again = await checked(state, ctx, prepared);
  if (!again.ok) return waited(again.fault);
  looks = await looksAt(state, named.project);

  // Nothing waits from here until the signing is recorded.
  const signedAt = state.instant();
  const cleared = clearedAt(state, prepared, edition.value, signedAt);
  if (!cleared.ok) return waited(cleared.fault);
  const withheld = withheldOf(state, ctx, prepared, "keep");
  if (!withheld.ok) return waited(withheld.fault);
  if (references === null) return waited(unread());
  const still = stillStands(state, ctx, prepared, withheld.value, null, looks);
  if (!still.ok) return waited(still.fault);
  const meanwhile = before();
  if (meanwhile !== null) return meanwhile;
  if (positionIn(state, ctx, named.project) !== "owner") return refuse("not_an_owner");
  // Another live signing of this edition is of a case that this one took the place of, or an earlier one of this case,
  // which is over: that one is stopped by its own reason.
  for (const other of signingsOf(state, named.project))
    if (other.as.case === of.as.case && other.as.edition === of.as.edition) {
      if (other.preparation === of.preparation) metBy(state, ctx, other, looks);
      stop(state, other, REPLACED, ctx);
    }
  const recorded = state.transact(named.project, ctx, (tx) => {
    const signing = record(state, tx, {
      ...of,
      number,
      key: signer.key as string as SigningKey,
      signedAt,
      given,
      signatures,
      references,
      draft: prepared.draft,
      by: ctx.caller,
      deliveredBy: ctx.caller,
      session: String(ctx.session),
      opens: prepared.opens,
      withheld: withheld.value,
    });
    oweFiles(
      tx,
      signing,
      filesOwed(cleared.value).map((file) => file.sha256),
    );
    return accept(signing);
  });
  return accept(await goOn(state, ctx, recorded.value, async () => ({ prepared, cleared: cleared.value })));
}

// ---- going on ----

/** What a run needs to go on: the prepared case, and its edition cleared in this very run. */
type Begun = { readonly prepared: PreparedCase; readonly cleared: ClearedEdition };
/** Goes on with a signing, for `signCase` and `goOnPublishing` alike, and answers it as it then stands: carries its
 *  files and takes it down the last road, or does what follows of one that is out. One that another call holds is
 *  answered as it stands. */
async function goOn(
  state: State,
  ctx: CallContext,
  signing: Signing,
  begin: () => Promise<Begun | Fault>,
): Promise<C.SigningShown> {
  const now = () => asItIs(state, signing);
  const held = claim(state, signing, ctx.caller);
  if (held.ok) {
    try {
      await arm(state.given.scheduler);
      if (standsOf(state, now()).is === "publishing") {
        const begun = await begin();
        const came = "code" in begun ? begun : await carryOut(state, ctx, signing, begun);
        if (typeof came !== "string") {
          if (came.lost !== undefined) loseFile(state, ctx, signing, came.lost);
          if (came.reason !== null) stop(state, signing, came.reason, ctx);
        }
      }
      if (standsOf(state, now()).is === "published") await follow(state, signing);
    } finally {
      releaseClaim(state.store(signing.project), held.value);
    }
    await arm(state.given.scheduler);
  }
  return shown(state, ctx, now());
}
/** Carries the files and publishes, and carries again what the store is found to hold no more, as much as one call may. */
async function carryOut(state: State, ctx: CallContext, signing: Signing, { prepared, cleared }: Begun) {
  const call = await callNow(state, signing);
  for (;;) {
    const carried = await carryFiles(state, ctx, signing, prepared, cleared, call);
    if (carried !== "held") return carried;
    if (!mayMakeReady(call, cleared)) return "more";
    const came = await publish(state, ctx, signing, prepared);
    if (typeof came === "string" || came.lost === undefined) return came;
    if (!loseFile(state, ctx, signing, came.lost)) return "ended";
  }
}

export async function goOnRun(state: State, ctx: CallContext, args: C.PreparationNamed & { readonly stamp: string }) {
  const entered = doorFor(state, ctx, args);
  if (!entered.ok) return entered;
  const looks = await looksAt(state, entered.value.project);
  const door = doorFor(state, ctx, args);
  if (!door.ok) return door;
  const named = door.value;
  const [signing] = ofPreparation(state, named);
  if (signing !== undefined && signing.by !== ctx.caller) return refuse("prepared_by_another");
  if (signing === undefined || args.stamp !== stampOf(signing)) return refuse("signing_moved");
  const later = metBy(state, ctx, signing, looks);
  if (standsOf(state, later).is === "stopped" || !isOwing(state, later)) {
    await arm(state.given.scheduler);
    return accept(shown(state, ctx, later));
  }
  return accept(
    await goOn(state, ctx, later, async () => {
      const { given } = state;
      if (heldStateOf(given.preparing, named.project, named.preparation)?.is === "undetermined")
        await call(given.ops, ctx, settlePrepared, named);
      const held = heldCase(state, ctx, named);
      if (!held.ok) return held.fault;
      const prepared = held.value;
      const edition = await verified(state, ctx, prepared, signaturesOf(state, later));
      if (!edition.ok) return edition.fault;
      const cleared = clearedAt(state, prepared, edition.value, later.signedAt);
      return cleared.ok ? { prepared, cleared: cleared.value } : cleared.fault;
    }),
  );
}
