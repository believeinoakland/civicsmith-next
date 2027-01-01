// An entry an owner signed, placed on the case's public docket (rule: how a placing stands). It takes two commits, since no
// transaction spans two scopes: the public docket's, and then this package's, which follows it. So a placing is kept
// first, and whatever a stopped call left of one is found by what is kept and gone on from, by the same steps, by
// `docket-placing` or by the next call that needs it done.
import { compareInstants, type Id, type Instant, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  allocateId,
  append,
  joinTransaction,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { type EntryDid, entryMoved, type FilingId, filingFor, type StopsPlacing } from "@civicsmith/slice-docket";
import type { PublicBySaid } from "@civicsmith/slice-docket-documents";
import {
  appendDocketEntry,
  type ClearedEntry,
  clearEntry,
  docketEntryAt,
  type EntryDay,
  PUBLIC_DOCKET_PACKAGE,
  type PublishedEntry,
  putBackAt,
  readDocketEntry,
  readyEntry,
  type VerifiedEntry,
  verifyDocketEntry,
} from "@civicsmith/slice-public-docket";
import { armCaseFiles } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Budget, carryingEnds, carryOn, giveUpFile, PARTS_A_RUN, willCarry } from "./carrying.ts";
import { CREDENTIALS, PLACING_ID } from "./declare.ts";
import { casesOf } from "./entries.ts";
import { type Answered, byName } from "./owed.ts";
import {
  type Composed,
  compose,
  entryRefused,
  fileTold,
  type Gathered,
  gather,
  HELD_TO,
  isToGatherAgain,
  isToPlace,
  ownCase,
  type Refusal,
  type Result,
} from "./prepare.ts";
import {
  armed,
  forget as drop,
  isSession,
  keep,
  moved,
  owns,
  PLACING_MOVES,
  type PlacingAt,
  type PlacingEvent,
  runIn,
  type State,
} from "./state.ts";
import { ANSWERED, CARRIED, PLACED, SESSIONS, UNDER_WAY } from "./tables.ts";
import { Unsure } from "./unsure.ts";
import { accept, fact, must, refuse, refuseWith, type Told } from "./values.ts";

/** Why a signed entry isn't placed, a deletion of which what its owner was told has changed since among them. */
type Refused = Told<Refusal["code"] | C.DeletionMoved>;
type Code = Refused["code"];
/** What an act adds of its own to what is judged of its entry, waiting for nothing. */
export type AlsoJudged = (composed: Composed) => Refused | null;
type Signed = C.Signed<C.EntryAsked>;

/** When a placing that a call left is taken up, and how long one that can't go on just now waits. */
const LATER = 60_000;
/** How often an entry is judged and its file put anew where something changed while that was waited for. */
const TRIES = 5;
/** How many placings, and how many files to give up, a firing takes. */
const BATCH = 10;

const step = (from: PlacingAt, by: PlacingEvent): PlacingAt => moved(PLACING_MOVES, from, by);
const inAWhile = (state: State): Instant => instantAt(state.given.clock.now() + LATER, "millisecond");

// ---- a placing as it is kept ----

/** A placing that goes on, with what its owner signed. */
type Held = {
  readonly placing: C.PlacingId;
  readonly case: Id<"CASE">;
  readonly project: string;
  readonly entry: number;
  readonly signed: Signed;
  readonly filing: FilingId | null;
  readonly by: Actor;
  readonly row: Row;
};
const heldOf = (row: Row): Held => ({
  placing: String(row.placing) as C.PlacingId,
  case: String(row.case_id) as Id<"CASE">,
  project: String(row.project),
  entry: Number(row.entry),
  signed: { asked: JSON.parse(String(row.asked)), text: String(row.text), signature: String(row.signature) },
  filing: row.filing === null ? null : (String(row.filing) as FilingId),
  by: String(row.by_actor) as Actor,
  row,
});
const goingOn = (state: State, placing: C.PlacingId): Held | null => {
  const [row] = state.rows(sql`SELECT * FROM ${UNDER_WAY} WHERE placing = ${placing} AND state = 'going_on'`);
  return row === undefined ? null : heldOf(row);
};
/** The placings that go on on a case's docket, in the order they were signed. */
const goingOnAt = (state: State, of: Id<"CASE">): readonly Held[] =>
  state.rows(sql`SELECT * FROM ${UNDER_WAY} WHERE case_id = ${of} AND state = 'going_on' ORDER BY n`).map(heldOf);

/** The public entry of what was signed, or `null` while that isn't public. A text names no signer, so another owner's
 *  signature over the same words is another entry. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
function publicAs(
  state: State,
  { case: of, entry, signed }: Pick<Held, "case" | "entry"> & { readonly signed: Pick<Signed, "text" | "signature"> },
): PublishedEntry | null {
  const found = docketEntryAt(state.given.publicDocket, of, entry);
  const isIt = found.ok && found.value.says.text === signed.text && found.value.says.signature === signed.signature;
  return isIt ? found.value : null;
}
/** The placing by which another owner's signature put the very same words in public, `null` where none did. */
function placedByAnother(state: State, { case: of, entry, signed }: Held): string | null {
  const found = docketEntryAt(state.given.publicDocket, of, entry);
  if (!found.ok || found.value.says.text !== signed.text) return null;
  const [row] = state.rows(sql`SELECT placing FROM ${PLACED} WHERE case_id = ${of} AND entry = ${entry}`);
  return row === undefined ? null : String(row.placing);
}

/** Which editions something is of, the same through whichever was the newest as it was signed. */
const editionsSame = (editions: C.EditionsNamed): number | "every" =>
  typeof editions === "number" ? editions : "every";
/** A digest, under the package's own secret, of what is to be placed, whatever is said of it: the filing, in whichever
 *  way; or the thing on its case. */
function sameAs(state: State, asked: C.EntryAsked, of: Id<"CASE">): string {
  const what = (): readonly unknown[] => {
    switch (asked.place) {
      case "filing":
      case "receipt":
      case "response_withdrawn":
        return ["filing", asked.filing];
      case "new_edition":
        return [asked.place, asked.newer];
      case "disclosure":
        return [asked.place, asked.edition, asked.answers ?? asked.says];
      case "standing_granted":
        return [asked.place, asked.holder];
      case "standing_withdrawn":
        return [asked.place, asked.grant];
      case "take_back":
        return [asked.place, asked.entry];
      case "withdrawal":
        return [asked.place, editionsSame(asked.editions)];
      case "deletion":
        return "copyOf" in asked.what
          ? [asked.place, asked.what.copyOf]
          : [asked.place, asked.what.material, editionsSame(asked.what.from)];
    }
  };
  return sha256(`${state.secret()}\n${JSON.stringify([of, what()])}`);
}
/** By whose word, and where, anybody can get what an entry carries, `null` where that is nobody's: the same text each
 *  time, whoever wrote it. */
function wordOf(said: PublicBySaid | null): string | null {
  if (said === null) return null;
  const { member, where } = said;
  return JSON.stringify([member, ...("address" in where ? ["address", where.address] : ["office", where.office])]);
}
/** What a placing goes on by that its text doesn't say, `null` for nothing: of a deletion of a document what it reaches,
 *  by the editions and every form it has there; of what goes because a member said that anybody can get it, a digest of
 *  that word under the package's own secret, so that no words of a filing stay here once it is expunged. */
function goesBy(state: State, { asked, told, carries }: Composed): string | null {
  if (asked.place === "deletion") return JSON.stringify([told.stamps, told.otherForms]);
  const word = wordOf(carries?.publicBy ?? null);
  return word === null ? null : sha256(`${state.secret()}\n${word}`);
}
/** What an entry answers, a row for each thing. */
const answeredBy = (answers: Answered | null): readonly Readonly<Record<string, string | number | null>>[] => {
  if (answers === null) return [];
  const { edition } = answers;
  if ("late" in answers) return [{ what: answers.late, edition, finding: null, candidate: null, late: answers.late }];
  const { finding } = answers;
  return answers.candidates.map((candidate) => ({ what: candidate, edition, finding, candidate, late: null }));
};

/** Keeps a signed entry that was judged just now, before anything of it is put in public. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
function keepPlacing(state: State, ctx: CallContext, signed: Signed, composed: Composed): Result<C.PlacingId> {
  const { asked, entry, filing, project } = composed;
  const same = sameAs(state, asked, entry.case);
  const [drafted, printed] =
    asked.place === "disclosure" ? [asked.drafted, composed.printed?.is ?? null] : [null, null];
  const edited = drafted === null ? null : Number(drafted.edited);
  const year = new Date(state.given.clock.now()).getUTCFullYear();
  return state.transact(ctx, (tx): Result<C.PlacingId> => {
    const placing = must(allocateId(tx, PLACING_ID, year, null), "a placing's id");
    const [most] = runIn(
      tx,
      sql`SELECT max(n) AS n FROM (SELECT max(n) AS n FROM ${UNDER_WAY} UNION ALL SELECT max(n) AS n FROM ${PLACED})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_WAY} (placing, n, case_id, project, entry, place, filing, asked, text, signature, answers, draft, edited, printed, by_actor, session, signed_at, state, same, try_at, brings, reach) VALUES (${placing}, ${Number(most?.n ?? 0) + 1}, ${entry.case}, ${project}, ${entry.entry}, ${asked.place}, ${filing?.filing ?? null}, ${JSON.stringify(asked)}, ${signed.text}, ${signed.signature}, ${JSON.stringify(answeredBy(composed.answers))}, ${drafted?.draft ?? null}, ${edited}, ${printed}, ${ctx.caller}, ${String(ctx.session)}, ${state.instant()}, ${step("none", "kept")}, ${same}, ${inAWhile(state)}, ${composed.carries === null ? null : composed.brings}, ${goesBy(state, composed)})`,
    );
    if (composed.carries !== null) willCarry(tx, placing, composed.carries);
    if (filing !== null) {
      const told = entryMoved(state.given.docket, tx, filing.filing, { placing, did: "going_on", seen: filing.seen });
      if (!told.ok) {
        const { code } = told;
        // It was read in this very turn, so nothing can have changed it since.
        if (code === "filing_moved") throw new TypeError("docket-signing: a filing moved while its entry was kept");
        return refuse(code, { items: [filing.filing] });
      }
    }
    return accept(placing);
  });
}

/** Keeps that a placing goes on no more: its words go, its file is to be given up, and its filing stands as before. One
 *  whose very words another owner put in public is signed again already. */
function stopIn(state: State, tx: Transaction, held: Held, why: Code): void {
  const { placing, filing } = held;
  const now = state.instant();
  runIn(
    tx,
    sql`UPDATE ${UNDER_WAY} SET state = ${step("going_on", "stopped")}, why = ${why}, ended_at = ${now}, asked = NULL, text = NULL, signature = NULL, answers = '[]', printed = NULL, try_at = NULL, signed_again = ${placedByAnother(state, held)} WHERE placing = ${placing}`,
  );
  carryingEnds(tx, placing, "ended", now);
  if (filing !== null)
    must(entryMoved(state.given.docket, tx, filing, { placing, did: "stopped" }), "a filing's entry");
}
/** Forgets a placing whose signer's own call is refused, but for its file, which is to be given up. */
function forget(state: State, held: Held): void {
  step("going_on", "refused");
  state.transact(null, (tx) => {
    runIn(tx, sql`DELETE FROM ${UNDER_WAY} WHERE placing = ${held.placing}`);
    carryingEnds(tx, held.placing, "ended", state.instant());
    if (held.filing !== null)
      must(
        entryMoved(state.given.docket, tx, held.filing, { placing: held.placing, did: "stopped" }),
        "a filing's entry",
      );
    return accept(true);
  });
}
const later = (state: State, placing: C.PlacingId, at: Instant): void =>
  void state.transact(null, (tx) =>
    accept(
      void runIn(tx, sql`UPDATE ${UNDER_WAY} SET try_at = ${at} WHERE placing = ${placing} AND state = 'going_on'`),
    ),
  );

/** Has the filing of an entry that the public docket has say so. A copy put back may lack the filing itself, since each
 *  table is read into a copy at a moment of its own, and then there is nothing to say it of. */
function saidPlaced(state: State, tx: Transaction, filing: FilingId, entry: PublishedEntry, by: Signer): void {
  const { body } = entry.says.entry;
  const base = { ...by, entry: entry.entry };
  const did = (): EntryDid => {
    if (body.kind === "response_withdrawn") return { ...base, did: "withdrawal_listed", day: body.withdrawn };
    return { ...base, did: body.kind === "receipt" ? "received" : "placed" };
  };
  const told = entryMoved(state.given.docket, tx, filing, did());
  if (!told.ok && !(told.code === "filing_unknown" && putBackAt(state.given.publicDocket) !== null))
    must(told, "a filing's entry");
}
/** Which placing it was, who signed it, and the session that delivered it, each `null` where a copy put back lost that. */
type Signer = {
  readonly placing: C.PlacingId | null;
  readonly by: Actor | null;
  readonly session: NonNullable<CallContext["session"]> | null;
};

/** Whether something of a placing is kept already, as a copy put back may have a part of it. */
const isKeptOf = (tx: Transaction, kept: TableDeclaration, placing: C.PlacingId): boolean =>
  runIn(tx, sql`SELECT placing FROM ${kept} WHERE placing = ${placing} LIMIT 1`).length > 0;

/** Follows an entry that the public docket has: who signed it and what it answers is kept for good, its filing says so,
 *  and, where it is an act that never waits, whatever else was being placed on that docket stops. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function follow(state: State, held: Held, entry: PublishedEntry): Instant {
  const { placing, filing, row } = held;
  step(step("going_on", "entered"), "followed");
  const session = String(row.session) as NonNullable<CallContext["session"]>;
  const others = HELD_TO[held.signed.asked.place].waits
    ? []
    : goingOnAt(state, held.case).filter(
        (one) => HELD_TO[one.signed.asked.place].waits && publicAs(state, one) === null,
      );
  state.transact(null, (tx) => {
    const { n, draft, edited, printed, signed_at } = row;
    const [place, by] = [held.signed.asked.place, { placing, case_id: held.case, entry: held.entry }];
    const own = { n, project: held.project, place, filing, draft, edited, printed, by_actor: held.by, signed_at };
    if (!isKeptOf(tx, PLACED, placing))
      must(append(tx, PLACED, { ...by, ...own, placed_at: entry.publishedAt } as Row), "who signed an entry");
    if (!isKeptOf(tx, SESSIONS, placing))
      must(append(tx, SESSIONS, { placing, session: String(row.session) }), "the session of an entry");
    if (!isKeptOf(tx, ANSWERED, placing))
      for (const one of JSON.parse(String(row.answers)) as ReturnType<typeof answeredBy>)
        must(append(tx, ANSWERED, { ...by, ...one }), "what an entry answers");
    runIn(
      tx,
      sql`UPDATE ${UNDER_WAY} SET signed_again = ${placing} WHERE same = ${String(row.same)} AND state = 'stopped' AND signed_again IS NULL`,
    );
    runIn(tx, sql`DELETE FROM ${UNDER_WAY} WHERE placing = ${placing}`);
    carryingEnds(tx, placing, "placed", state.instant());
    if (filing !== null) saidPlaced(state, tx, filing, entry, { placing, by: held.by, session });
    for (const one of others) stopIn(state, tx, one, "entry_stale");
    return accept(true);
  });
  return entry.publishedAt;
}

/** Stops the entry being placed of a filing whose words are expunged. What stopped before holds none of them. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const stopsPlacing =
  (state: State): StopsPlacing =>
  (open, filing) => {
    const tx = joinTransaction(open, state.given.store);
    for (const row of runIn(tx, sql`SELECT * FROM ${UNDER_WAY} WHERE filing = ${filing} AND state = 'going_on'`)) {
      const one = heldOf(row);
      if (publicAs(state, one) === null) stopIn(state, tx, one, "filing_barred");
    }
  };

// ---- a team's copy put back ----

/** What a copy put back brought of placings that weren't done as it was made: those signed before it was put back. */
function fromCopy(state: State): readonly Row[] {
  const at = putBackAt(state.given.publicDocket);
  if (at === null) return [];
  return state
    .rows(sql`SELECT * FROM ${UNDER_WAY} ORDER BY n`)
    .filter((row) => compareInstants(String(row.signed_at) as Instant, at) <= 0);
}
/** What is done once over all that a copy put back brought: every entry that it says was placed is looked at
 *  (`filingsFollowed`), and then every entry that it says nothing of (`unnamedFollowed`). */
const COPY_FOLLOWED = "copy_followed";
const COPY_MATCHED = "copy_matched";
const isDone = (state: State, what: typeof COPY_FOLLOWED | typeof COPY_MATCHED): boolean => {
  const at = putBackAt(state.given.publicDocket);
  return at === null || state.kept(what) === String(at);
};
const FOLLOWED_TO = "copy_followed_to";
/** How many of these a firing looks at. */
const PLACED_AT_ONCE = 50;
/** Sees that the filing of each entry placed before a copy was put back says so. The docket's acts may have been read
 *  into the copy before an entry was followed and this package's rows after, and its filing would then be owed though it
 *  is listed. Said twice it changes nothing, and an entry that the copy's public docket lacks is left. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
function filingsFollowed(state: State): boolean {
  if (isDone(state, COPY_FOLLOWED)) return false;
  const rows = state.rows(
    sql`SELECT p.placing, p.n, p.case_id, p.entry, p.filing, p.by_actor, s.session FROM ${PLACED} p LEFT JOIN ${SESSIONS} s ON s.placing = p.placing WHERE p.n > ${Number(state.kept(FOLLOWED_TO) ?? 0)} ORDER BY p.n LIMIT ${PLACED_AT_ONCE}`,
  );
  state.transact(null, (tx) => {
    for (const row of rows) {
      const entry = docketEntryAt(state.given.publicDocket, String(row.case_id) as Id<"CASE">, Number(row.entry));
      if (row.filing === null || !entry.ok) continue;
      const session = row.session === null ? null : (String(row.session) as NonNullable<Signer["session"]>);
      const by = { placing: String(row.placing) as C.PlacingId, by: String(row.by_actor) as Actor, session };
      saidPlaced(state, tx, String(row.filing) as FilingId, entry.value, by);
    }
    const last = rows.at(-1);
    if (last !== undefined && rows.length === PLACED_AT_ONCE) return accept(keep(tx, FOLLOWED_TO, Number(last.n)));
    drop(tx, FOLLOWED_TO);
    return accept(keep(tx, COPY_FOLLOWED, String(putBackAt(state.given.publicDocket))));
  });
  return true;
}

const MATCHED_TO = "copy_matched_to";
/** How many cases a firing looks at for these. */
const CASES_AT_ONCE = 10;
/** Has the filing of each entry say so that is public in a copy put back though nothing here tells of its placing, where
 *  the entry fits one filing alone. Nobody is said to have signed it: the entry has the key and the signature, and
 *  nothing here says whose they are. What isn't told apart so is told as it is owed. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
function unnamedFollowed(state: State): boolean {
  if (isDone(state, COPY_MATCHED)) return false;
  const after = state.kept(MATCHED_TO) ?? "";
  const cases = [...casesOf(state, null)].map((one) => one.case).sort(byName((one) => one));
  const next = cases.filter((one) => one > after).slice(0, CASES_AT_ONCE);
  const found = next.flatMap((of) => Unsure.of(state, of)?.listed() ?? []);
  state.transact(null, (tx) => {
    for (const { entry, filing } of found) {
      const its = must(filingFor(state.given.docket, state.given.whole(), filing), "a filing that an entry fits");
      if (!isToPlace(its, null)) continue;
      saidPlaced(state, tx, filing, entry, { placing: null, by: null, session: null });
    }
    const last = next.at(-1);
    if (last !== undefined && next.length === CASES_AT_ONCE) return accept(keep(tx, MATCHED_TO, last));
    drop(tx, MATCHED_TO);
    return accept(keep(tx, COPY_MATCHED, String(putBackAt(state.given.publicDocket))));
  });
  return true;
}

/** Settles each of these. One that the public docket has was made public by the first of its two commits, and is
 *  followed as after any stop, or its filing would be owed though it is listed; nothing else goes on from a copy, since
 *  it may have gone on where the copy was made. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function settleCopy(state: State): Promise<void> {
  for (const row of fromCopy(state)) {
    const held = row.state === "going_on" ? heldOf(row) : null;
    const entry = held === null ? null : publicAs(state, held);
    if (held !== null && entry !== null) {
      follow(state, held, entry);
      await afterwards(state, held);
    } else {
      state.transact(null, (tx) =>
        accept(void runIn(tx, sql`DELETE FROM ${UNDER_WAY} WHERE placing = ${String(row.placing)}`)),
      );
    }
  }
}

// ---- going on with one ----

/** An entry signed, in the run that places it: whose call it is, who signed it, and what was gathered and verified. */
type Going = {
  readonly ctx: CallContext;
  readonly signer: Actor;
  readonly signed: Signed;
  readonly day: EntryDay;
  readonly verified: VerifiedEntry;
  gathered: Gathered;
  readonly also: AlsoJudged;
};
type Judged = { readonly composed: Composed; readonly cleared: ClearedEntry };

/** Judges whether a signed entry may be placed at this instant, waiting for nothing: it is still what is prepared for
 *  what was asked, on its own day, and nothing published stands against it. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
function judge(state: State, going: Going, own: C.PlacingId | null) {
  const { ctx, signer, signed, day, gathered, verified, also } = going;
  const composed = compose(state, ctx, signer, gathered, {
    ...{ day, own },
    told: own === null ? null : fileTold(signed.text),
  });
  if (!composed.ok) return composed;
  const { text, entry, brings } = composed.value;
  if (text !== signed.text) return refuseWith("entry_differs", [fact("entry", entry.entry)]);
  const cleared = clearEntry(state.given.publicDocket, verified, "by_signer", { brings });
  if (!cleared.ok) return entryRefused(cleared, entry, brings);
  const refused = also(composed.value);
  if (refused !== null) return refused;
  return accept<Judged>({ composed: composed.value, cleared: cleared.value });
}

/** What became of a placing in one run: it is public; it goes on, and is taken up again at once or in a while; or it
 *  can't be placed, and why. `passing` says that what refused it may be otherwise soon, and that nothing was judged of
 *  the entry by it. */
type Went =
  | { readonly went: "placed"; readonly at: Instant }
  | { readonly went: "on"; readonly soon: boolean }
  | { readonly went: "refused"; readonly refusal: Refused; readonly passing: boolean };
const refusedFor = (refusal: Refused, passing = false): Went => ({ went: "refused", refusal, passing });
/** The code of a refusal that may be otherwise soon, and says nothing of the entry. */
const PASSING: readonly string[] = ["files_unavailable", "file_being_destroyed"];

/** What a refusal to accept a signature, or the key it is under, tells. */
function signatureRefused(refused: {
  readonly code: Refusal["code"];
  readonly why?: string;
  readonly file?: string;
}): Refusal {
  const owner = refused.code === "signature_refused" ? PUBLIC_DOCKET_PACKAGE.name : CREDENTIALS;
  return refuseWith(refused.code, [
    ...(refused.why === undefined ? [] : [{ name: "why", code: refused.why, owner }]),
    ...(refused.file === undefined ? [] : [fact("file", refused.file)]),
  ]);
}
/** Verifies a signed text by the public docket's own rules. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
async function verify(state: State, ctx: CallContext, { text, signature }: Signed, signer: Actor) {
  const verified = await verifyDocketEntry(state.given.publicDocket, ctx, { text, signature }, signer);
  if (verified.ok) return verified;
  const { code } = verified;
  // The text is the one prepared, which is an entry's, or it is refused as another.
  if (code === "entry_malformed") return refuse("entry_differs");
  if (code === "signer_not_owner") return refuse("not_an_owner");
  return signatureRefused({ code, ...(verified.why === undefined ? {} : { why: verified.why }) });
}

/** Goes on with a placing kept, as far as one run may: its file is put, and it is judged again in the turn that places
 *  it. Whatever stopped it while something was waited for is found there. */
async function goOn(state: State, going: Going, held: Held, budget: Budget): Promise<Went> {
  const { publicDocket } = state.given;
  const { placing } = held;
  /** The entry judged now, or what became of the placing. Whether it still goes on is asked first. */
  const now = (): Judged | Went | "gather_again" => {
    const [row] = state.rows(sql`SELECT state, why FROM ${UNDER_WAY} WHERE placing = ${placing}`);
    if (row?.state !== "going_on") return refusedFor(refuse(String(row?.why ?? "entry_stale") as Code));
    const judged = judge(state, going, placing);
    if (judged.ok) return judged.value;
    if (isToGatherAgain(judged)) return "gather_again";
    // An act that never waits is under way there: this one stops as that is placed, and goes on if it is refused.
    if (judged.code === "placing_goes_on") return { went: "on", soon: false };
    return refusedFor(judged, PASSING.includes(judged.code));
  };
  let last: Went = { went: "on", soon: false };
  for (let i = 0; i < TRIES; i += 1) {
    const before = now();
    if (before === "gather_again") {
      const gathered = await gather(state, going.ctx, going.signer, going.signed.asked, true);
      if (!gathered.ok) return refusedFor(gathered);
      going.gathered = gathered.value;
      continue;
    }
    if ("went" in before) return before;
    const ready = await readyEntry(publicDocket, going.ctx, before.cleared);
    if (!ready.ok) {
      const refusal = signatureRefused(ready);
      // A code that isn't the public docket's own is of asking after the key, and says nothing of the key.
      if (ready.code !== "file_not_carried") return refusedFor(refusal, ready.code !== "key_not_accepted");
      // Where the file still can't be put once it was tried so often, none can be read that is the one signed for.
      last = refusedFor(refusal);
      const mayStill = () => {
        const judged = now();
        return typeof judged === "object" && "cleared" in judged ? judged.cleared : null;
      };
      const to = await carryOn(state, going.ctx, placing, before.composed, budget, mayStill);
      if (to === "more") return { went: "on", soon: true };
      if (to === "unavailable") return refusedFor(refuse("files_unavailable"), true);
      continue;
    }
    const again = now();
    if (again === "gather_again") continue;
    if ("went" in again) return again;
    const placed = appendDocketEntry(publicDocket, ready.value);
    if (!placed.ok) {
      const { entry, brings } = again.composed;
      return refusedFor(entryRefused(placed, entry, brings), PASSING.includes(placed.code));
    }
    const entry = must(docketEntryAt(publicDocket, held.case, held.entry), "an entry just placed");
    return { went: "placed", at: follow(state, held, entry) };
  }
  return last;
}

/** Does a piece of work on a placing, so that nothing else takes it up meanwhile. */
async function underHand<T>(state: State, placing: C.PlacingId, work: () => Promise<T>): Promise<T> {
  const doing = work();
  state.underHand.set(
    placing,
    doing.catch(() => undefined),
  );
  try {
    return await doing;
  } finally {
    state.underHand.delete(placing);
  }
}
/** What a deletion took from the published files is destroyed after. */
const afterwards = async (state: State, { signed: { asked } }: Held): Promise<void> => {
  if (asked.place === "deletion") await armCaseFiles(state.given.publication);
};

/** Takes up a placing that a call left, and goes on with it by itself: it was signed already, and all that its entry
 *  needs is asked again. Answers what became of it, `null` where somebody else is at it or it goes on no more. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
async function takeUp(state: State, ctx: CallContext, placing: C.PlacingId, budget: Budget): Promise<Went | null> {
  const held = goingOn(state, placing);
  if (held === null || state.underHand.has(placing)) return null;
  const { signed, by } = held;
  const went = await underHand(state, placing, async (): Promise<Went> => {
    const entry = publicAs(state, held);
    if (entry !== null) return { went: "placed", at: follow(state, held, entry) };
    const verified = await verify(state, ctx, signed, by);
    if (!verified.ok) {
      const isKnown = ["signature_refused", "key_not_accepted", "not_an_owner", "team_differs", "case_unknown"];
      const isUnjudged = "facts" in verified && verified.facts?.some((one) => one.code === "not_judged") === true;
      return refusedFor(verified, isUnjudged || !isKnown.includes(verified.code));
    }
    const gathered = await gather(state, ctx, by, signed.asked, true);
    if (!gathered.ok) return refusedFor(gathered);
    const { date: day } = must(readDocketEntry(signed.text), "a signed entry kept");
    // What a deletion reaches may be more than its owner was told of by now, and what they alone may see isn't asked; and
    // what goes may go by another's word that anybody can get it.
    const also: AlsoJudged = (composed) => {
      if (goesBy(state, composed) === held.row.reach) return null;
      return signed.asked.place === "deletion" ? refuse("deletion_moved") : wordMoved(composed);
    };
    const going = { ctx, signer: by, signed, day, verified: verified.value, gathered: gathered.value, also };
    return goOn(state, going, held, budget);
  });
  if (went.went === "placed") await afterwards(state, held);
  else if (went.went === "on") later(state, placing, went.soon ? state.instant() : inAWhile(state));
  else if (went.passing) later(state, placing, inAWhile(state));
  else if (goingOn(state, placing) !== null)
    state.transact(null, (tx) => accept(stopIn(state, tx, held, went.refusal.code)));
  return went;
}

// ---- the acts ----

type Answer<T, K extends string = Code> =
  { readonly ok: true; readonly value: T } | Told<K> | { readonly ok: false; readonly code: "not_a_session" };
const placedNow = (one: Pick<Held, "placing" | "case" | "entry">, at: Instant): C.PlacedAtOnce => ({
  placing: one.placing,
  case: one.case,
  entry: one.entry,
  state: "placed",
  at,
});

/** The same signed entry as it stands already, where its signer sent it before: the placing that is done, or the one
 *  that goes on. One that stopped is none. */
function sentBefore(state: State, signer: Actor, sent: Signed): C.PlacedAtOnce | Held | null {
  const { text, signature } = sent;
  const entry = readDocketEntry(text);
  if (!entry.ok) return null;
  const { case: of, entry: number } = entry.value;
  const going = goingOnAt(state, of).find(
    ({ signed, by }) => signed.text === text && signed.signature === signature && by === signer,
  );
  if (going !== undefined) return going;
  if (publicAs(state, { case: of, entry: number, signed: sent }) === null) return null;
  const [row] = state.rows(
    sql`SELECT placing, placed_at FROM ${PLACED} WHERE case_id = ${of} AND entry = ${number} AND by_actor = ${signer}`,
  );
  if (row === undefined) return null;
  const placing = String(row.placing) as C.PlacingId;
  return placedNow({ placing, case: of, entry: number }, String(row.placed_at) as Instant);
}

/** Finishes what a stopped call left on a case's docket and nothing stops: each entry that is public already and, for an
 *  act that never waits itself, each other such act. */
async function finishLeft(state: State, of: Id<"CASE">, asked: C.EntryAsked): Promise<void> {
  for (const one of goingOnAt(state, of)) {
    const isPublic = publicAs(state, one) !== null;
    const waits = (place: C.EntryAsked["place"]): boolean => HELD_TO[place].waits;
    if (isPublic || !(waits(asked.place) || waits(one.signed.asked.place)))
      await takeUp(state, state.given.whole(), one.placing, { parts: PARTS_A_RUN });
  }
}

/** Places what an owner signed: what is sent again is answered as it stands; anything else is judged whole, kept, and
 *  placed, or refused with nothing left of it but a file to give up. */
async function placeSigned(
  state: State,
  ctx: CallContext,
  signed: Signed,
  also: AlsoJudged = () => null,
): Promise<Answer<C.Placed>> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const signer = ctx.caller;
  const before = await standing(state, ctx, signed);
  if (before !== null) return before;
  const subject = ownCase(state, ctx, signer, signed.asked);
  if (!subject.ok) return subject;
  await finishLeft(state, subject.value.case, signed.asked);

  const kept = await judgedAndKept(state, ctx, signed, also);
  if (!kept.ok) {
    // The same may have been sent twice at once, and the other call have kept it meanwhile.
    return (await standing(state, ctx, signed)) ?? kept;
  }
  const { going, held } = kept.value;
  const went = await underHand(state, held.placing, async () => {
    // Before anything is put, so that whatever stops this call is found again.
    await armed(state);
    const done = await goOn(state, going, held, { parts: PARTS_A_RUN });
    if (done.went === "refused" && goingOn(state, held.placing) !== null) forget(state, held);
    if (done.went !== "on") await giveUpFile(state, held.placing);
    return done;
  });
  if (went.went === "refused") {
    await armed(state);
    return went.refusal;
  }
  if (went.went === "placed") {
    await afterwards(state, held);
    // What it stopped may have a file to give up.
    await armed(state);
    return accept(placedNow(held, went.at));
  }
  if (went.soon) later(state, held.placing, state.instant());
  await armed(state);
  return accept({ placing: held.placing, case: held.case, entry: held.entry, state: "going_on" });
}

/** The answer to a signed entry sent again, as its placing stands, or `null` for one that is new or stopped. One that goes
 *  on is gone on with here. */
async function standing(state: State, ctx: CallContext, signed: Signed): Promise<Answer<C.Placed> | null> {
  const first = sentBefore(state, ctx.caller, signed);
  if (first === null) return null;
  const project = "project" in first ? first.project : ownerOf(state, first.placing);
  if (!owns(state, ctx.caller, project)) return refuse("not_an_owner", { items: [project as Id<string>] });
  if ("state" in first) return accept(first);
  await state.underHand.get(first.placing);
  const went = await takeUp(state, state.given.whole(), first.placing, { parts: PARTS_A_RUN });
  await armed(state);
  // Only a listing is ever left to go on: any other such act is said to be refused, though it is tried again.
  if (went?.went === "refused" && went.passing && !HELD_TO[first.signed.asked.place].waits) return went.refusal;
  const then = sentBefore(state, ctx.caller, signed);
  if (then === null || "state" in then) return then === null ? null : accept(then);
  return accept({ placing: then.placing, case: then.case, entry: then.entry, state: "going_on" });
}
const ownerOf = (state: State, placing: C.PlacingId): string =>
  String(state.rows(sql`SELECT project FROM ${PLACED} WHERE placing = ${placing}`)[0]?.project);

/** Judges what an owner signed, verifies the signature, judges it again and keeps the placing in that same turn. */
async function judgedAndKept(
  state: State,
  ctx: CallContext,
  signed: Signed,
  also: AlsoJudged,
): Promise<{ readonly ok: true; readonly value: { readonly going: Going; readonly held: Held } } | Refused> {
  const signer = ctx.caller;
  const text = readDocketEntry(signed.text);
  let verified: VerifiedEntry | null = null;
  for (let i = 0; i < TRIES; i += 1) {
    const gathered = await gather(state, ctx, signer, signed.asked);
    if (!gathered.ok) return gathered;
    // The entry as it is prepared now comes first: a text that differs is prepared again, whoever signed it.
    const day = text.ok ? text.value.date : null;
    const composed = compose(state, ctx, signer, gathered.value, day === null ? null : { day, own: null, told: null });
    if (!composed.ok) {
      if (isToGatherAgain(composed)) continue;
      return composed;
    }
    if (day === null || composed.value.text !== signed.text)
      return refuseWith("entry_differs", [fact("entry", composed.value.entry.entry)]);
    if (verified === null) {
      const first = await verify(state, ctx, signed, signer);
      if (!first.ok) return first;
      verified = first.value;
    }
    const going: Going = { ctx, signer, signed, day, verified, gathered: gathered.value, also };
    const judged = judge(state, going, null);
    if (!judged.ok) {
      if (isToGatherAgain(judged)) continue;
      return judged;
    }
    // Another call may have kept the very same meanwhile, and its placing is then the answer.
    if (sentBefore(state, signer, signed) !== null) return refuseWith("entry_differs", []);
    const placing = keepPlacing(state, ctx, signed, judged.value.composed);
    if (!placing.ok) return placing;
    return accept({ going, held: goingOn(state, placing.value) ?? must(refuse("lost"), "a placing just kept") });
  }
  throw new TypeError("docket-signing: what an entry brings changed each time it was weighed");
}

/** Places an act that never waits, which is public when it answers or refused. */
export async function placeAtOnce(
  state: State,
  ctx: CallContext,
  signed: Signed,
  also?: AlsoJudged,
): Promise<Answer<C.PlacedAtOnce>> {
  const placed = await placeSigned(state, ctx, signed, also);
  if (!placed.ok) return placed;
  if (placed.value.state !== "placed") throw new TypeError("docket-signing: an act that never waits was left to go on");
  return accept(placed.value);
}

/** The answer of an act that no owner is told anything before: nothing it was told can have changed. */
function asTold<T>(answer: Answer<T>): Answer<T, Refusal["code"]> {
  if (!answer.ok && answer.code === "deletion_moved")
    throw new TypeError("docket-signing: something else than a deletion was refused as one");
  return answer as Answer<T, Refusal["code"]>;
}
/** Refuses an entry whose signer wasn't told by whose word its document goes as it is, or was told of another's. */
const wordMoved = ({ entry }: Composed): Refusal => refuseWith("entry_differs", [fact("entry", entry.entry)]);
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export const placeRun = async (
  state: State,
  ctx: CallContext,
  { publicBy = null, ...signed }: C.Signed<C.ListingAsked> & { readonly publicBy?: PublicBySaid | null },
) => {
  const also: AlsoJudged = (composed) =>
    wordOf(composed.carries?.publicBy ?? null) === wordOf(publicBy) ? null : wordMoved(composed);
  return asTold(await placeSigned(state, ctx, signed, also));
};
export const withdrawRun = async (state: State, ctx: CallContext, signed: C.Signed<C.WithdrawalAsked>) =>
  asTold(await placeAtOnce(state, ctx, signed));

// ---- the consumer ----

/** The first instant at which a placing, or a file to give up, is to be taken up; `null` while there is none. What a copy
 *  put back brought is taken up at once. */
function nextTry(state: State): Instant | null {
  if (fromCopy(state).length > 0 || !isDone(state, COPY_FOLLOWED) || !isDone(state, COPY_MATCHED))
    return putBackAt(state.given.publicDocket);
  const [row] = state.rows(
    sql`SELECT min(at) AS at FROM (SELECT min(try_at) AS at FROM ${UNDER_WAY} WHERE state = 'going_on' UNION ALL SELECT min(try_at) AS at FROM ${CARRIED} WHERE state = 'to_drop')`,
  );
  return row?.at == null ? null : (String(row.at) as Instant);
}

/** `docket-placing`: finishes each placing that the call that signed it did not, those that never wait first, and gives up
 *  each file that no call did; and settles first what a copy put back brought. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const placingConsumer = (state: State): ConsumerSpec => ({
  name: "docket-placing",
  // After the packages whose feeds this one reads: intake's consumers come before it.
  phase: must(parsePhase(6), "the phase"),
  wake: () => nextTry(state),
  due: () => nextTry(state),
  holdsItself: false,
  async run(ctx, began) {
    const budget = { parts: PARTS_A_RUN };
    await settleCopy(state);
    let endedRows = filingsFollowed(state) || unnamedFollowed(state);
    const due = state.rows(
      sql`SELECT placing FROM ${UNDER_WAY} WHERE state = 'going_on' AND try_at <= ${began} ORDER BY place IN ('withdrawal', 'deletion') DESC, n LIMIT ${BATCH}`,
    );
    for (const row of due) {
      const placing = String(row.placing) as C.PlacingId;
      const went = await takeUp(state, ctx, placing, budget);
      if (went === null) later(state, placing, inAWhile(state));
      endedRows ||= went !== null && (went.went !== "on" || went.soon);
    }
    const files = state.rows(
      sql`SELECT placing FROM ${CARRIED} WHERE state = 'to_drop' AND try_at <= ${began} ORDER BY try_at LIMIT ${BATCH}`,
    );
    for (const row of files) {
      const placing = String(row.placing) as C.PlacingId;
      if (!state.underHand.has(placing) && (await underHand(state, placing, () => giveUpFile(state, placing)))) {
        endedRows = true;
        continue;
      }
      state.transact(null, (tx) =>
        accept(void runIn(tx, sql`UPDATE ${CARRIED} SET try_at = ${inAWhile(state)} WHERE placing = ${placing}`)),
      );
    }
    return { endedRows };
  },
});
