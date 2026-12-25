// A follow as it is told, the listing of follows, and reading one there and then or by a copy a member gives.
import { arrivalsOf, documentFacts, documentsAt, type InformationId } from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import type { NotJoined } from "@civicsmith/kernel-authority";
import { type Id, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { VersionKey } from "@civicsmith/kernel-record";
import { acquireClaim, type Row, releaseClaim, sql } from "@civicsmith/kernel-store";
import type { ActEnded } from "@civicsmith/slice-operations";
import type { AddressClosed, PauseNow, PositionMalformed, TakenUp } from "@civicsmith/slice-standing-acts";
import type {
  ActRequired,
  BodyUnread,
  DocumentLimited,
  Follow,
  FollowId,
  FollowingPage,
  FollowReading,
  FollowSubject,
  FollowUnknown,
  NotAReading,
  NotLater,
  NotOneDocument,
  PolicyOver,
  ProjectUnknown,
} from "../contract.ts";
import { keyOf } from "./address.ts";
import { progressOf } from "./body.ts";
import type { Came } from "./fetching.ts";
import { judge } from "./judging.ts";
import { listFollowed, type Which, wants } from "./listing.ts";
import { hasChanged, lastReading, reachedBy, readingOf } from "./looks.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { begin, goOn, noteReadAgain, READING_TERM_MS, readingClaim, underWay, writeLook } from "./reading.ts";
import {
  addressesOf,
  barredBy,
  behindOf,
  endTold,
  hasEnded,
  isShut,
  plan,
  policyAddress,
  runningOf,
  settingsOf,
  stands,
  subjectOf,
} from "./schedule.ts";
import { settle } from "./settling.ts";
import { followedRow, isLimitedFromFollowed, isPolicy, seenFollowed } from "./sight.ts";
import { type FollowingState, runIn } from "./state.ts";
import { FOLLOWED, LOOK, READING, STEP } from "./tables.ts";
import { jsonOrNull, msOf, numberOrNull, SECOND, textOrNull } from "./values.ts";
import { reliedOn } from "./watched.ts";

/** A follow as the call is told it, which sees it. */
export function followOf(state: FollowingState, ctx: CallContext, row: Row): Follow {
  const name = String(row.followed);
  return {
    follow: name as FollowId,
    version: String(row.version) as VersionKey,
    subject: subjectOf(row),
    settings: settingsOf(row),
    project: textOrNull<Id<string>>(row.project),
    from: jsonOrNull<TakenUp>(row.began),
    behind: behindOf(state, row),
    running: runningOf(state, ctx, row),
    until: endTold(row),
    last: lastReading(state, ctx, row),
    ...reachedBy(state, ctx, row),
    progress: row.kind === "body" ? progressOf(state, name) : null,
    reliedOn: reliedOn(state, { of: "follow", id: name }, null),
  };
}

export const followNow = (state: FollowingState, ctx: CallContext, follow: string): Follow =>
  followOf(state, ctx, followedRow(state, follow) as Row);

export type FollowsAsked = {
  readonly which: Which;
  readonly of: FollowSubject["of"] | null;
  readonly project: string | null;
  readonly about: string | null;
  readonly after: string | null;
  readonly limit: number;
};

// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export async function follows(
  state: FollowingState,
  ctx: CallContext,
  { which, of, project, about, after, limit }: FollowsAsked,
): Promise<Outcome<FollowingPage<Follow>, ProjectUnknown | PositionMalformed>> {
  const kinds = of === null ? ["body", "register", "register_query", "dataset", "policy_portal"] : [of];
  const page = listFollowed(state, ctx, { kinds, project, about, after, limit }, (row) => {
    const running = runningOf(state, ctx, row);
    return wants(which, running, () => hasChanged(state, ctx, row)) ? followOf(state, ctx, row) : null;
  });
  return page.ok ? accept({ ...page.value, paused: pauseNow(state) }) : page;
}

// ---- reading there and then ----

/** How long a member's own call goes on asking a body's records before it leaves the rest to the follow's turns. */
const CALL_MS = 10 * SECOND;

/** Why something cannot be read or given a reading at all. */
function readingFault(state: FollowingState, ctx: CallContext, row: Row): ActEnded | PolicyOver | null {
  if (hasEnded(state, row)) return "act_ended";
  return isPolicy(row) && (!stands(row) || barredBy(state, ctx, row) !== null) ? "policy_over" : null;
}

// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export async function readFollowNow(
  state: FollowingState,
  ctx: CallContext,
  { followed }: { readonly followed: string },
): Promise<
  Outcome<
    { readonly reading: FollowReading; readonly paused: PauseNow },
    FollowUnknown | ActEnded | PolicyOver | ActRequired | AddressClosed | BodyUnread
  >
> {
  const row = seenFollowed(state, ctx, followed);
  if (row === null) return refuse("follow_unknown");
  const fault = readingFault(state, ctx, row);
  if (fault !== null) return refuse(fault);
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  if (!isPolicy(row) && row.kind !== "body" && settingsOf(row).access !== "open") return refuse("act_required");
  if (isShut(state, row)) return refuse("address_closed");
  const toldOf = (reading: number): Outcome<{ readonly reading: FollowReading; readonly paused: PauseNow }, never> => {
    const made = state.row(sql`SELECT * FROM ${READING} WHERE reading = ${reading}`) as Row;
    const told = readingOf(state, ctx, row, made);
    if (told === null) throw new TypeError("following: a member's own reading is out of their sight");
    return accept({ reading: told, paused: pauseNow(state) });
  };
  const claim = acquireClaim(state.given.store, readingClaim(followed), ctx.caller, READING_TERM_MS);
  // Whoever holds the claim is reading it now, and each address is asked once: theirs is the reading there is.
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  const theirs = claim.ok
    ? null
    : state.row(
        sql`SELECT * FROM ${READING} WHERE followed = ${followed} AND settled IS NULL ORDER BY reading DESC LIMIT 1`,
      );
  const seen = theirs === null ? null : readingOf(state, ctx, row, theirs);
  if (seen !== null) return accept({ reading: seen, paused: pauseNow(state) });
  try {
    const reading = numberOrNull(underWay(state, row)?.reading) ?? begin(state, ctx, row, ctx.caller, "member_asked");
    if (reading === null) return refuse("body_unread");
    noteReadAgain(state, ctx, row);
    if (claim.ok) await goOn(state, ctx, followed, reading, "member_asked", state.now() + CALL_MS);
    return toldOf(reading);
  } finally {
    if (claim.ok) releaseClaim(state.given.store, claim.value);
    await state.arm();
  }
}

// ---- a copy a member gives ----

/** When a member last brought a document in by an act of their own, or `null`. */
function broughtBy(state: FollowingState, member: string, document: string): number | null {
  const times = arrivalsOf(state.given.capturing, document as Id<string>)
    .filter(({ by, came }) => by === member && ["fetched", "own_browser", "given", "in_person"].includes(came))
    .map((one) => msOf(one.at));
  return times.length === 0 ? null : Math.max(...times);
}

/** Whether a document says it is from the address that is followed. One whose address was cut back is taken on the word
 *  of who gives it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function isFrom(state: FollowingState, document: string, address: string): boolean {
  const [facts = null] = documentFacts(state.given.capturing, [document as Id<string>]);
  if (facts === null) return false;
  if (facts.addressCut) return true;
  if (facts.address !== null && keyOf(facts.address) === keyOf(address)) return true;
  return documentsAt(state.given.capturing, address).includes(document as InformationId);
}

type Given = { readonly followed: string; readonly document: string; readonly taken: string | null };

// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export async function giveReading(
  state: FollowingState,
  ctx: CallContext,
  { followed, document, taken }: Given,
  joined: () => NotJoined | null,
): Promise<
  Outcome<
    FollowReading,
    | "arguments_malformed"
    | FollowUnknown
    | ActEnded
    | PolicyOver
    | NotOneDocument
    | "document_unknown"
    | NotAReading
    | NotLater
    | DocumentLimited
    | NotJoined
  >
> {
  const row = seenFollowed(state, ctx, followed);
  if (row === null) return refuse("follow_unknown");
  const outside = joined();
  if (outside !== null) return refuse(outside);
  const fault = readingFault(state, ctx, row);
  if (fault !== null) return refuse(fault);
  if (row.kind === "body" || row.kind === "policy_portal") return refuse("not_one_document");
  const [held = null] = heldDocuments(state.given.reviewing, ctx, [document as Id<string>]);
  if (held === null || held.capture === null) return refuse("document_unknown");
  const address = isPolicy(row) ? policyAddress(row) : (addressesOf(subjectOf(row))[0] ?? "");
  const brought = broughtBy(state, ctx.caller, document);
  if (brought === null || !isFrom(state, document, address)) return refuse("not_a_reading");
  const stated = taken === null ? null : parseInstant(taken);
  if (stated?.ok === false) return refuse("arguments_malformed");
  const when = stated === null ? brought : msOf(stated.value);
  if (when > brought) return refuse("arguments_malformed");
  if (isLimitedFromFollowed(state, document, row)) return refuse("document_limited");
  const last = state.row(
    sql`SELECT MAX(at_ms) AS last FROM ${LOOK} WHERE followed = ${followed} AND address_key = ${keyOf(address)} AND document IS NOT NULL`,
  );
  if (last?.last != null && when <= Number(last.last)) return refuse("not_later");
  noteReadAgain(state, ctx, row, when);
  const reading = begin(state, ctx, row, ctx.caller, "member_gave", when) as number;
  const came: Came = {
    came: "document",
    document: document as InformationId,
    isNew: msOf(held.entered) >= brought,
    movedTo: null,
    route: null,
  };
  const look = state.write(ctx.caller, (tx) => {
    const [step] = runIn(
      tx,
      sql`INSERT INTO ${STEP} (reading, place, followed, what, address, address_key, state) VALUES (${reading}, 1, ${followed}, 'page', ${address}, ${keyOf(address)}, 'met') RETURNING *`,
    );
    return writeLook(state, tx, { by: ctx.caller, because: "member_gave", step: step as Row, came }, { when });
  });
  const judged = await judge(state, ctx, row, look);
  state.write(ctx.caller, (tx) => {
    settle(state, tx, ctx, Number(look.look), judged);
    // The next turn is counted from the copy, not from when it was given.
    runIn(tx, sql`UPDATE ${FOLLOWED} SET read_ms = ${when}, hold_ms = NULL WHERE followed = ${followed}`);
    plan(state, tx, followed);
  });
  await state.arm();
  const made = state.row(sql`SELECT * FROM ${READING} WHERE reading = ${reading}`) as Row;
  const told = readingOf(state, ctx, row, made);
  if (told === null) throw new TypeError("following: a member's own reading is out of their sight");
  return accept(told);
}
