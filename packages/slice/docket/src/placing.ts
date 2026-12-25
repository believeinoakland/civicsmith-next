// Placing what an owner signed: verified and compared with what is prepared for what they asked, kept before anything is
// carried, and marked placed only after the public docket has it. The consumer `docket-placing` finishes what the call
// that signed it did not, from what is kept alone.
import { readForUse } from "@civicsmith/intake-file-safety";
import type { NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import { type Id, type Instant, instantAt, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  allocateId,
  askHold,
  type FileUpload,
  type HoldAnswer,
  parseFileUpload,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import {
  appendDocketEntry,
  type ClearedEntry,
  clearEntry,
  readDocketEntry,
  readyEntry,
  verifyDocketEntry,
} from "@civicsmith/slice-public-docket";
import {
  abandonCarrying,
  armCaseFiles,
  beginCarrying,
  carryFile,
  carryPart,
  destroyedAt,
  finishCarrying,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { caseOf, entryAt, signedFacts } from "./cases.ts";
import { findingsOf } from "./conflicts.ts";
import { type Cause, causeOf, toldOf } from "./deleting.ts";
import { heldNow } from "./documents.ts";
import { barsOf, filingHeld, keepAct, seesPlacing } from "./filing.ts";
import { PLACING_ID, placingId } from "./ids.ts";
import { CARRIED_AT_ONCE, DOCKET_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, must, refuse } from "./outcome.ts";
import { factsOf, isAtOnce, isCarrying, type Prepared, prepare } from "./prepare.ts";
import type { RunOf } from "./runs.ts";
import { type DocketState, isSession, nextPosition, runIn } from "./state.ts";
import { keepCause, keepFindings } from "./still.ts";
import { PARTS_LEFT, PLACED, SESSION, UNDER_HOLD, UNDER_WAY } from "./tables.ts";
import { bit, caseId, dayBefore, json, jsonOrNull, keyOf, limitOf, textOrNull } from "./values.ts";

type Refused = "arguments_malformed" | NotASession | NotAnOwner | C.PlaceRefused;
type AnySigned = C.Signed<C.EntryAsked>;

/** A signed entry whose placing is under way, as it is kept. */
type UnderWay = {
  readonly placing: C.PlacingId;
  readonly case: Id<"CASE">;
  readonly entry: number;
  readonly place: C.EntryAsked["place"];
  readonly same: string;
  readonly filing: C.FilingId | null;
  readonly document: string | null;
  readonly copy: Sha256Hex | null;
  readonly carried: boolean;
  readonly by: Actor;
  readonly signedAt: Instant;
  readonly sha256: Sha256Hex;
  readonly asked: Sha256Hex;
  readonly ends: number | null;
  readonly text: string;
  readonly signature: string;
  readonly cause: Cause | null;
  readonly upload: string | null;
  readonly failures: number;
};
const read = (row: Row): UnderWay => ({
  placing: String(row.placing) as C.PlacingId,
  case: caseId(row.case_id),
  entry: Number(row.entry),
  place: String(row.place) as C.EntryAsked["place"],
  same: String(row.same),
  filing: textOrNull<C.FilingId>(row.filing),
  document: textOrNull(row.document),
  copy: textOrNull<Sha256Hex>(row.copy),
  carried: bit(row.carried),
  by: String(row.by_actor) as Actor,
  signedAt: String(row.signed_at) as Instant,
  sha256: String(row.sha256) as Sha256Hex,
  asked: String(row.asked) as Sha256Hex,
  ends: row.ends === null ? null : Number(row.ends),
  text: String(row.text),
  signature: String(row.signature),
  cause: jsonOrNull<Cause>(row.cause),
  upload: textOrNull(row.upload),
  failures: Number(row.failures),
});
const underWay = (state: DocketState, placing: string): UnderWay | null => {
  const row = state.row(sql`SELECT * FROM ${UNDER_WAY} WHERE placing = ${placing} AND stopped_at IS NULL`);
  return row === null ? null : read(row);
};

// ---- keeping what was signed ----

/** The digest by which the same asked again is known. Which files a deletion is for is told to members alone and changes
 *  nothing of its text, so it is left out. */
const askedKey = (asked: C.EntryAsked): Sha256Hex =>
  sha256(keyOf(asked.place === "deletion" && "unlawful" in asked.ground ? { ...asked, ground: "unlawful" } : asked));

/** Keeps a signed entry before anything of it is carried, so that whatever stops the instance it is found and finished.
 *  One that never waits stops every other on its docket that is not public yet. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
function keep(
  state: DocketState,
  ctx: CallContext,
  { one, entry, text, sha256: digest, filing, document, answers, drafted, same }: Prepared,
  asked: C.EntryAsked,
  signature: string,
  cause: Cause | null,
): Judged<C.PlacingId, C.PlacingGoesOn | "entry_stale"> {
  const { place } = asked;
  const captured = "captured" in entry.body ? entry.body.captured : null;
  // The file the entry carries, which is another than the captured one where that is a copy made of it.
  const file = captured?.copy?.copy ?? captured?.sha256 ?? null;
  const ends = entry.body.kind === "standing_withdrawn" ? entry.body.grant : null;
  return state.transact(ctx.caller, (tx) => {
    // Another owner's of the very same text would else be taken for this one.
    if (entryAt(state, one.id, entry.entry) !== null) return refuse("entry_stale");
    if (isCarrying(state, one.id)) {
      if (!isAtOnce(place)) return refuse("placing_goes_on");
      for (const { placing } of runIn(
        tx,
        sql`SELECT placing FROM ${UNDER_WAY} WHERE case_id = ${one.id} AND stopped_at IS NULL`,
      ))
        stop(state, tx, String(placing), "entry_stale");
    }
    const at = state.instant();
    const id: C.PlacingId = must(allocateId(tx, PLACING_ID, Number(at.slice(0, 4)), null), "a placing's id");
    const [last] = runIn(
      tx,
      sql`SELECT max(n) AS n FROM (SELECT n FROM ${PLACED} UNION ALL SELECT n FROM ${UNDER_WAY})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_WAY} (n, placing, case_id, entry, place, same, filing, document, copy, carried, answers, drafted, by_actor, signed_at, sha256, asked, ends, text, signature, cause, due, failures) VALUES (${Number(last?.n ?? 0) + 1}, ${id}, ${one.id}, ${entry.entry}, ${place}, ${sha256(keyOf(same))}, ${filing}, ${document}, ${file}, ${captured?.carried === true ? 1 : 0}, ${answers === null ? null : keyOf(answers)}, ${drafted === null ? null : keyOf(drafted)}, ${ctx.caller}, ${at}, ${digest}, ${askedKey(asked)}, ${ends}, ${text}, ${signature}, ${cause === null ? null : keyOf(cause)}, ${state.now() + IN_CALL}, 0)`,
    );
    if (ctx.session !== null) runIn(tx, sql`INSERT INTO ${SESSION} (thing, session) VALUES (${id}, ${ctx.session})`);
    return accept(id);
  });
}
/** How long the call that signed an entry has it to itself before the consumer takes it up. */
const IN_CALL = 60_000;

/** Ends a placing that cannot be done: why is kept, and nothing of what the entry said; what was put of its file is left
 *  to be dropped. One the public docket took is done, and is left to be marked so. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function stop(state: DocketState, tx: Transaction, placing: string, why: string): void {
  const one = underWay(state, placing);
  if (one === null || takenAt(state, one) !== null) return;
  leaveParts(state, tx, one.upload);
  runIn(
    tx,
    sql`UPDATE ${UNDER_WAY} SET stopped_at = ${state.instant()}, why = ${why}, text = NULL, signature = NULL, cause = NULL, upload = NULL, due = NULL WHERE placing = ${placing} AND stopped_at IS NULL`,
  );
}
/** Leaves the parts put of a file that will not be finished for the consumer to drop. */
function leaveParts(state: DocketState, tx: Transaction, upload: string | null): void {
  if (upload !== null)
    runIn(tx, sql`INSERT INTO ${PARTS_LEFT} (upload, due, failures) VALUES (${upload}, ${state.now()}, 0)`);
}
/** Forgets a placing the call that signed it could not do and says so itself. */
const drop = (state: DocketState, placing: string): void =>
  state.write(null, (tx) => {
    leaveParts(state, tx, underWay(state, placing)?.upload ?? null);
    runIn(tx, sql`DELETE FROM ${UNDER_WAY} WHERE placing = ${placing}`);
    runIn(tx, sql`DELETE FROM ${SESSION} WHERE thing = ${placing}`);
  });

// ---- marking it placed ----

/** Marks a placing done, with what follows from it here: the filing says so, whatever stopped before for the same thing
 *  is over, and, for a deletion, whoever may act on what still holds its cause is told. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
async function settle(state: DocketState, one: UnderWay, at: Instant): Promise<void> {
  const work = (hold: HoldAnswer | null): void =>
    state.write(one.by, (tx) => {
      const [row] = runIn(tx, sql`SELECT * FROM ${UNDER_WAY} WHERE placing = ${one.placing}`);
      if (row === undefined) return;
      const { n = null, answers = null, drafted = null } = row;
      const session = textOrNull(
        runIn(tx, sql`SELECT session FROM ${SESSION} WHERE thing = ${one.placing}`)[0]?.session,
      );
      if (one.filing !== null)
        keepAct(state, tx, { caller: one.by, session }, one.filing, {
          did: one.place === "receipt" ? "received" : "placed",
        });
      if (one.cause !== null) {
        const ground = deletionGround(one);
        keepCause(state, tx, one, one.cause, ground, at);
        if (hold !== null && hold.stands !== false)
          runIn(
            tx,
            sql`INSERT INTO ${UNDER_HOLD} (position, what, named, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx, UNDER_HOLD)}, 'placing', ${one.placing}, ${ground}, ${one.by}, ${at}, ${hold.stands === null ? "unknown" : "in_place"})`,
          );
      }
      runIn(
        tx,
        sql`INSERT INTO ${PLACED} (n, placing, case_id, entry, place, filing, document, copy, carried, answers, drafted, by_actor, signed_at, at, sha256, asked, ends) VALUES (${n}, ${one.placing}, ${one.case}, ${one.entry}, ${one.place}, ${one.filing}, ${one.document}, ${one.copy}, ${one.carried ? 1 : 0}, ${answers}, ${drafted}, ${one.by}, ${one.signedAt}, ${at}, ${one.sha256}, ${one.asked}, ${one.ends})`,
      );
      runIn(tx, sql`DELETE FROM ${UNDER_WAY} WHERE placing = ${one.placing} OR same = ${one.same}`);
    });
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  if (one.cause === null) work(null);
  else {
    await askHold(state.given.store, { form: "whole" }, work);
    await armCaseFiles(state.given.publication);
  }
}
function deletionGround({ text }: UnderWay): "court_order" | "unlawful_to_hold" {
  const entry = must(readDocketEntry(text), "an entry this package wrote");
  if (!("ground" in entry.body)) throw new TypeError("docket: a deletion's entry states no ground");
  return entry.body.ground.is;
}

/** When the public docket took an entry, where it has it already: whatever has changed since, that placing is done. */
function takenAt(state: DocketState, { case: of, entry, sha256: digest }: UnderWay): Instant | null {
  const found = entryAt(state, of, entry);
  return found !== null && found.sha256 === digest ? found.publishedAt : null;
}

/** When a placing was done, by whichever call or run did it, `null` where it was not. */
function doneAt(state: DocketState, one: UnderWay): Instant | null {
  const placed = state.row(sql`SELECT at FROM ${PLACED} WHERE placing = ${one.placing}`);
  if (placed !== null) return String(placed.at) as Instant;
  return underWay(state, one.placing) === null ? null : takenAt(state, one);
}

// ---- finishing it ----

type Cannot = NotAnOwner | C.PlaceRefused;
type Came = { readonly is: "placed"; readonly at: Instant } | { readonly is: "going_on" };

/** Whether what a filing's entry rests on still lets it be placed, asked again last of all. */
const isBarred = (state: DocketState, ctx: CallContext, one: UnderWay): boolean => {
  if (one.filing === null) return false;
  const filing = filingHeld(state, one.filing);
  if (filing === null || filing.states === null) return true;
  return one.place === "filing" && barsOf(state, ctx, filing).length > 0;
};

const recode = (code: string): Cannot =>
  (code === "signer_not_owner" ? "not_an_owner" : code === "entry_malformed" ? "entry_differs" : code) as Cannot;

/** Carries the copy an entry has, a part at a time from where it stood, and says whether all of it is there. Nothing of
 *  it is public until the entry is. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function carry(
  state: DocketState,
  ctx: CallContext,
  one: UnderWay,
  cleared: ClearedEntry,
  parts: number,
): Answer<boolean, Cannot> {
  const { publication, safety } = state.given;
  if (!one.carried || one.copy === null || one.document === null) return accept(true);
  const file = one.copy;
  const rangeAt = async (offset: number) => {
    const range = { offset, length: CARRIED_AT_ONCE };
    const got = await readForUse(safety, ctx, one.document as Id<string>, null, range);
    if (got.ok) return got;
    if (got.code === "files_unavailable") return refuse("files_unavailable" as const);
    // It went out of use, or out of the record, since it was cleared.
    return refuse(one.filing === null ? ("document_barred" as const) : ("filing_barred" as const));
  };
  const kept = one.upload === null ? null : parseFileUpload(json(one.upload));
  if (kept === null) {
    const first = await rangeAt(0);
    if (!first.ok) return first;
    if (first.value.size <= CARRIED_AT_ONCE) {
      const put = await carryFile(publication, cleared, file, first.value.bytes);
      if (put.ok) return accept(true);
      return refuse(put.code === "files_unavailable" ? put.code : "file_not_carried");
    }
  }
  let upload = kept?.ok === true ? kept.value : null;
  if (upload === null) {
    const begun = await beginCarrying(publication, cleared, file);
    if (!begun.ok) return refuse(begun.code === "files_unavailable" ? begun.code : "file_not_carried");
    if (begun.value === null) return accept(true);
    upload = begun.value;
    if (!setUpload(state, one, upload)) return refuse("entry_stale");
  }
  for (let i = 0; i < parts; i += 1) {
    const got = await rangeAt(upload.size);
    if (!got.ok) return got;
    const put = await carryPart(publication, upload, got.value.bytes);
    if (!put.ok) {
      if (put.code === "files_unavailable") return refuse(put.code);
      // What was put is lost, so the file is carried again from its start.
      return setUpload(state, one, null) ? accept(false) : refuse("entry_stale");
    }
    upload = put.value;
    if (upload.size >= got.value.size) {
      // Stopped meanwhile, it is not made whole.
      if (underWay(state, one.placing) === null) return refuse("entry_stale");
      const whole = await finishCarrying(publication, cleared, upload);
      if (whole.ok) return accept(true);
      setUpload(state, one, null);
      if (whole.code === "files_unavailable") return refuse(whole.code);
      return whole.code === "upload_lost" ? accept(false) : refuse("file_not_carried");
    }
    if (!setUpload(state, one, upload)) return refuse("entry_stale");
  }
  return accept(false);
}
/** Keeps how far a file was put, and says whether its placing is still under way. Where it is not, the parts go. */
const setUpload = (state: DocketState, { placing }: UnderWay, upload: FileUpload | null): boolean =>
  state.write(null, (tx) => {
    const kept = upload === null ? null : JSON.stringify(upload);
    const isUnderWay =
      runIn(
        tx,
        sql`UPDATE ${UNDER_WAY} SET upload = ${kept} WHERE placing = ${placing} AND stopped_at IS NULL RETURNING placing`,
      ).length > 0;
    if (!isUnderWay) leaveParts(state, tx, kept);
    return isUnderWay;
  });

/** Takes a kept entry as far as it goes: verified again, its signature, its key and the ownership; its copy carried; and
 *  placed, in the turn in which all of it was last found so. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
async function finish(state: DocketState, ctx: CallContext, one: UnderWay, parts: number): Answer<Came, Cannot> {
  const before = doneAt(state, one);
  if (before !== null) {
    await settle(state, one, before);
    return accept({ is: "placed", at: before });
  }
  const { docket } = state.given;
  const verified = await verifyDocketEntry(docket, ctx, { text: one.text, signature: one.signature }, one.by);
  if (!verified.ok) return refuse(recode(verified.code));
  const facts = factsOf(must(readDocketEntry(one.text), "an entry this package wrote"), one.document);
  const cleared = clearEntry(docket, verified.value, "by_signer", facts);
  if (!cleared.ok) return refuse(recode(cleared.code));
  if (isBarred(state, ctx, one)) return refuse("filing_barred");
  const carried = await carry(state, ctx, one, cleared.value, parts);
  if (!carried.ok) return carried;
  if (!carried.value) return accept({ is: "going_on" });
  const ready = await readyEntry(docket, ctx, cleared.value);
  if (!ready.ok) return refuse(recode(ready.code));
  // Nothing is waited for from here, so what is found now is so when the entry is public.
  if (underWay(state, one.placing) === null) return refuse("entry_stale");
  if (isBarred(state, ctx, one)) return refuse("filing_barred");
  const project = caseOf(state, one.case)?.project ?? "";
  if (!isAtOnce(one.place) && one.place !== "take_back" && state.given.counselMatter(project as Id<string>))
    return refuse("counsel_matter");
  const placed = appendDocketEntry(docket, ready.value);
  if (!placed.ok) return refuse(recode(placed.code));
  await settle(state, one, placed.value.publishedAt);
  return accept({ is: "placed", at: placed.value.publishedAt });
}

// ---- the acts ----

/** How the same signed entry stands, sent before; `null` where it was not, or stopped; or a refusal where the text was
 *  sent before as what was asked otherwise. */
function sentBefore(
  state: DocketState,
  ctx: CallContext,
  digest: string,
  asked: C.EntryAsked,
): Judged<C.Placed, C.EntryDiffers> | null {
  const isAsked = (row: Row): boolean => row.asked === askedKey(asked);
  const placed = state.row(sql`SELECT * FROM ${PLACED} WHERE sha256 = ${digest} AND by_actor = ${ctx.caller}`);
  if (placed !== null && !isAsked(placed)) return refuse("entry_differs");
  if (placed !== null)
    return accept({
      placing: String(placed.placing) as C.PlacingId,
      case: caseId(placed.case_id),
      entry: Number(placed.entry),
      state: "placed",
      at: String(placed.at) as Instant,
    });
  const going = state.row(
    sql`SELECT * FROM ${UNDER_WAY} WHERE sha256 = ${digest} AND by_actor = ${ctx.caller} AND stopped_at IS NULL`,
  );
  if (going === null) return null;
  if (!isAsked(going)) return refuse("entry_differs");
  const { placing, case: of, entry } = read(going);
  return accept({ placing, case: of, entry, state: "going_on" });
}
/** The answer to the same signed entry sent before, `null` where it was not. */
async function answeredBefore(
  state: DocketState,
  ctx: CallContext,
  digest: string,
  asked: C.EntryAsked,
): Promise<Judged<C.Placed, Cannot> | null> {
  const before = sentBefore(state, ctx, digest, asked);
  if (before === null || !before.ok || before.value.state === "placed") return before;
  // What never waits is finished here where the call that signed it was stopped.
  const one = isAtOnce(asked.place) ? underWay(state, before.value.placing) : null;
  return one === null ? before : ended(state, ctx, one);
}

/** Places what an owner signed, or refuses, keeping nothing of what could not be. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
async function placeSigned(
  state: DocketState,
  ctx: CallContext,
  signed: AnySigned,
  seen: string | null = null,
): Answer<C.Placed, Refused | C.DeletionMoved> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const entry = readDocketEntry(signed.text);
  if (!entry.ok) return refuse("entry_differs");
  const digest = sha256(signed.text);
  const before = await answeredBefore(state, ctx, digest, signed.asked);
  if (before !== null) return before;
  const placed = await placeNew(state, ctx, signed, entry.value.date, seen);
  // Sent twice at once, it may have been placed by the other call while this one judged it.
  return placed.ok ? placed : ((await answeredBefore(state, ctx, digest, signed.asked)) ?? placed);
}
async function placeNew(
  state: DocketState,
  ctx: CallContext,
  { asked, text, signature }: AnySigned,
  date: string,
  seen: string | null,
): Answer<C.Placed, Refused | C.DeletionMoved> {
  // The day is the text's own, which may have ended while the owner signed, and is none further back.
  const today = state.given.today();
  if (date !== today && date !== dayBefore(today)) return refuse("entry_differs");
  const prepared = await prepare(state, ctx, asked, date);
  if (!prepared.ok) return prepared;
  if (prepared.value.text !== text) return refuse("entry_differs");
  const { one, document } = prepared.value;
  if (asked.place === "deletion" && (await toldOf(state, ctx, one, asked)).seen !== seen)
    return refuse("deletion_moved");
  const verified = await verifyDocketEntry(state.given.docket, ctx, { text, signature }, ctx.caller);
  if (!verified.ok) return refuse(recode(verified.code));
  // Nothing is waited for from here until it is kept, so the same sent twice at once is kept once, and answered as it is.
  if (sentBefore(state, ctx, prepared.value.sha256, asked) !== null) return refuse("entry_stale");
  const cause = asked.place === "deletion" ? causeOf(state, one, asked) : null;
  if (asked.place === "deletion" && "edition" in asked.what) keepFindingsOf(state, one.id, asked.what.edition);
  const kept = keep(state, ctx, prepared.value, asked, signature, cause);
  if (!kept.ok) return kept;
  const row = underWay(state, kept.value);
  if (row === null) throw new TypeError("docket: a placing just kept is not held");
  const size = document === null ? 0 : (heldNow(state, ctx, document)?.bytes ?? 0);
  if (row.carried && size > CARRIED_AT_ONCE && !isAtOnce(asked.place)) {
    state.write(null, (tx) =>
      runIn(tx, sql`UPDATE ${UNDER_WAY} SET due = ${state.now()} WHERE placing = ${row.placing}`),
    );
    await arm(state.given.scheduler);
    return accept({ placing: row.placing, case: row.case, entry: row.entry, state: "going_on" });
  }
  return ended(state, ctx, row);
}
/** Finishes a placing in the call that asked for it, and forgets one that cannot be done, which the call answers. */
async function ended(state: DocketState, ctx: CallContext, row: UnderWay): Answer<C.Placed, Cannot> {
  const came = await finish(state, ctx, row, 1);
  const { placing, case: of, entry } = row;
  if (!came.ok) {
    // The same call sent at once, or the consumer, may have done it since.
    const at = doneAt(state, row);
    if (at === null) drop(state, placing);
    else await settle(state, row, at);
    await arm(state.given.scheduler);
    return at === null ? came : accept({ placing, case: of, entry, state: "placed", at });
  }
  await arm(state.given.scheduler);
  if (came.value.is === "going_on") return accept({ placing, case: of, entry, state: "going_on" });
  return accept({ placing, case: of, entry, state: "placed", at: came.value.at });
}
/** Keeps which questions an edition had as its findings, before nobody can read them there. */
function keepFindingsOf(state: DocketState, of: string, edition: number): void {
  const document = signedFacts(state, { case: of as Id<"CASE">, edition });
  if (document !== null)
    state.write(null, (tx) =>
      keepFindings(
        tx,
        { case: of, edition },
        findingsOf(document).map(({ inquiry }) => inquiry),
      ),
    );
}

const atOnce = async <K extends string>(placed: Answer<C.Placed, K>): Answer<C.PlacedAtOnce, K> => {
  const done = await placed;
  if (!done.ok) return done;
  if (done.value.state !== "placed") throw new TypeError("docket: an act that never waits was left to go on");
  return accept(done.value);
};

export const placeRun: RunOf<typeof C.placeEntry> = (state, ctx, args) =>
  placeSigned(state, ctx, args) as Answer<C.Placed, Refused>;
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
export const withdrawRun: RunOf<typeof C.withdrawEditions> = (state, ctx, args) =>
  atOnce(placeSigned(state, ctx, args) as Answer<C.Placed, Refused>);
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export const orderRun: RunOf<typeof C.enterCourtOrder> = (state, ctx, args) =>
  atOnce(placeSigned(state, ctx, args) as Answer<C.Placed, Refused>);
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export const deleteRun: RunOf<typeof C.deleteForCause> = (state, ctx, { seen, ...signed }) =>
  atOnce(placeSigned(state, ctx, signed, seen));

export const beforeRun: RunOf<typeof C.beforeDeletion> = async (state, ctx, asked) => {
  const prepared = await prepare(state, ctx, asked, state.given.today());
  return prepared.ok ? accept(await toldOf(state, ctx, prepared.value.one, asked)) : prepared;
};

// ---- who signed what ----

// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const placingsRun: RunOf<typeof C.placings> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (caseOf(state, args.case) === null) return refuse("case_unknown");
  const known = args.after === null ? null : placingId(args.after);
  const most = limitOf(args.limit, DOCKET_PAGE_MAX);
  const rows = state.rows(
    sql`SELECT n, placing, case_id, entry, place, filing, drafted, by_actor, signed_at, at, NULL AS why, NULL AS stopped_at FROM ${PLACED} WHERE case_id = ${args.case} UNION ALL SELECT n, placing, case_id, entry, place, filing, drafted, by_actor, signed_at, NULL, why, stopped_at FROM ${UNDER_WAY} WHERE case_id = ${args.case} ORDER BY n DESC`,
  );
  const shown = rows.filter((row) => row.at !== null || seesPlacing(state, ctx, row));
  // A position is one of what is answered here: any other is refused as one that names nothing.
  const from = known === null ? -1 : shown.findIndex((row) => row.placing === known);
  if (args.after !== null && from === -1) return refuse("position_malformed");
  const seen = shown.slice(from + 1);
  const items = seen.slice(0, most).map((row): C.PlacingShown => {
    const [of, entry] = [caseId(row.case_id), Number(row.entry)];
    const place = String(row.place) as C.EntryAsked["place"];
    return {
      placing: String(row.placing) as C.PlacingId,
      case: of,
      entry,
      place,
      filing: textOrNull<C.FilingId>(row.filing),
      drafted: jsonOrNull<DraftMark>(row.drafted),
      by: String(row.by_actor) as Actor,
      signedAt: String(row.signed_at) as Instant,
      stands:
        row.at !== null
          ? {
              is: "placed",
              at: String(row.at) as Instant,
              destroyed: place === "deletion" ? destroyedAt(state.given.publication, { case: of, entry }) : null,
            }
          : row.stopped_at === null
            ? { is: "going_on" }
            : { is: "stopped", why: String(row.why) as Cannot, at: String(row.stopped_at) as Instant },
    };
  });
  return accept({ items, next: seen.length > most ? (items.at(-1)?.placing ?? null) : null });
};

// ---- the consumer ----

const FIRST_RETRY = 15_000;
const LAST_RETRY = 60 * 60_000;
/** The parts of one file a run carries before it leaves the rest to the next. */
const PARTS_A_RUN = 4;
const PLACINGS_A_RUN = 10;
/** What passes by itself, and is tried again; every other refusal has the entry signed again. */
const PASSES: ReadonlySet<string> = new Set(["files_unavailable", "file_being_destroyed", "file_not_carried"]);
/** How often what passes by itself is tried before it is told as stopped: over about two days. */
const TRIES_MOST = 50;

const nextDue = (state: DocketState): Instant | null => {
  const due = state.row(
    sql`SELECT min(due) AS due FROM (SELECT due FROM ${UNDER_WAY} WHERE stopped_at IS NULL UNION ALL SELECT due FROM ${PARTS_LEFT})`,
  )?.due;
  return due == null ? null : instantAt(Number(due), "millisecond");
};

/** Finishes what an owner signed and the call that signed it did not. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export const placingConsumer = (state: DocketState): ConsumerSpec => ({
  name: "docket-placing",
  phase: must(parsePhase(6), "the phase of the consumer of placings"),
  holdsItself: false,
  wake: () => nextDue(state),
  due: () => nextDue(state),
  run: async (ctx) => {
    let endedRows = false;
    const rows = state.rows(
      sql`SELECT * FROM ${UNDER_WAY} WHERE stopped_at IS NULL AND due <= ${state.now()} ORDER BY due LIMIT ${PLACINGS_A_RUN}`,
    );
    for (const one of rows.map(read)) {
      // The next try is set before this one, so that another run leaves it alone and one that is stopped is found again.
      const wait = Math.min(FIRST_RETRY * 2 ** one.failures, LAST_RETRY);
      const failures = one.failures + 1;
      setDue(state, one, state.now() + Math.max(wait, IN_CALL), failures);
      const came = await finish(state, ctx, one, PARTS_A_RUN);
      endedRows = true;
      if (came.ok) {
        if (came.value.is === "going_on") setDue(state, one, state.now(), 0);
        continue;
      }
      if (PASSES.has(came.code) && failures < TRIES_MOST) continue;
      state.write(null, (tx) => stop(state, tx, one.placing, came.code));
    }
    if (await dropParts(state)) endedRows = true;
    return { endedRows };
  },
});
const setDue = (state: DocketState, { placing }: UnderWay, due: number, failures: number): void =>
  state.write(null, (tx) => {
    runIn(tx, sql`UPDATE ${UNDER_WAY} SET due = ${due}, failures = ${failures} WHERE placing = ${placing}`);
  });
/** Drops the parts of files that will not be finished, and says whether any were left. */
async function dropParts(state: DocketState): Promise<boolean> {
  const rows = state.rows(
    sql`SELECT * FROM ${PARTS_LEFT} WHERE due <= ${state.now()} ORDER BY due, n LIMIT ${PLACINGS_A_RUN}`,
  );
  for (const { n = null, upload: kept = null, failures: failed } of rows) {
    const failures = Number(failed) + 1;
    const again = state.now() + Math.min(FIRST_RETRY * 2 ** failures, LAST_RETRY);
    state.write(null, (tx) =>
      runIn(tx, sql`UPDATE ${PARTS_LEFT} SET due = ${again}, failures = ${failures} WHERE n = ${n}`),
    );
    const upload = parseFileUpload(json(kept));
    if (upload.ok && !(await abandonCarrying(state.given.publication, upload.value)).ok) continue;
    state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${PARTS_LEFT} WHERE n = ${n}`));
  }
  return rows.length > 0;
}
