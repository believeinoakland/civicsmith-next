// The acts on a filing: restated, taken back, declined, marked as pressure; and what the package that places its entry
// says became of that.
import { heldDocuments, type InformationId } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { originalsOf } from "./arrival.ts";
import {
  actOn,
  callerOf,
  filedAlready,
  filedAs,
  filingHeld,
  filingSeen,
  type Held,
  isFrom,
  isOwedKind,
  isPurged,
  isSettled,
  isWithdrawn,
  keylessOf,
  owes,
  type Seen,
  sawOf,
  seenAs,
  standsOf,
  statedJudged,
} from "./filing.ts";
import { entryAt } from "./record.ts";
import { pressureOf } from "./shown.ts";
import { actRefused, addTo, isSession, ownerRefused, owns, type Run, runIn, State } from "./state.ts";
import { GRANT_ENDED, UNDER_WAY } from "./tables.ts";
import { accept, refuse } from "./values.ts";

type States = C.FilingStated;

/** Why an act can't be made on a filing as it stands now. */
const movedOrSettled = (state: State, one: Held, seen: string): C.FilingMoved | C.FilingSettled | null => {
  if (seenAs(one) !== seen) return "filing_moved";
  return isSettled(standsOf(one)) ? "filing_settled" : null;
};

// ---- restated ----

/** Whether anybody who may see one document, or could as it last was, may not see the other. */
function isNarrower(state: State, copy: InformationId, than: InformationId): boolean {
  const [its, before] = [copy, than].map((one) => wholeRestriction(state.given.record, one));
  if (its === null || its === undefined) return false;
  return before === null || before === undefined || before.some((project) => !its.includes(project));
}
/** Whether a document may take the place of a filing's: a redacted copy of it, or of the one it was filed on, which a
 *  first copy that covered too little was made from; and seen by all who see that one, since the filing would go out of
 *  the others' sight, an owner's who owes it among them. Whether its kind admits one is `statedJudged`'s to say. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
function copyRefused(
  state: State,
  ctx: CallContext,
  one: Seen,
  copy: string,
): C.CopyNotFitting | C.DocumentUnknown | null {
  if (one.document === null) return "copy_not_fitting";
  const [held = null] = heldDocuments(state.given.capturing, ctx, [copy as Id<string>]);
  if (held === null) return "document_unknown";
  const isIts = originalsOf(state, held.document).some(
    (from) => from === one.document || (from === one.filedOn && sawOf(state, ctx, from)),
  );
  // Sight goes by the first document where the one in force was purged (`seenOf`).
  const stood = isPurged(state, one.document) ? one.filedOn : one.document;
  return isIts && stood !== null && !isNarrower(state, held.document, stood) ? null : "copy_not_fitting";
}
/** What was judged as the caller stated it, with the filing in place of which its own stands, where they were not told
 *  that it names one: so nothing they are answered tells of that. Restated as from somebody else it keeps none, since the
 *  one it names is another's then. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
function linkKept(state: State, ctx: CallContext, states: States, one: Seen): States {
  const { states: before } = one;
  if (states.kind !== "response" || states.inPlaceOf !== null || before?.kind !== "response") return states;
  const { inPlaceOf } = before;
  const isKept = inPlaceOf !== null && isFrom(one, states) && filingSeen(state, ctx, inPlaceOf) === null;
  return isKept ? { ...states, inPlaceOf } : states;
}
/** The statement with the mark of a machine's draft that its words began as, whatever the member said of them. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function markKept(states: States, before: States | null): States {
  type Drafted = { readonly words: string; readonly drafted: DraftMark | null };
  const mark = (now: Drafted, { words, drafted }: Drafted): DraftMark | null => {
    // Another draft has taken its place.
    if (drafted === null || (now.drafted !== null && now.drafted.draft !== drafted.draft)) return now.drafted;
    return { draft: drafted.draft, edited: drafted.edited || now.drafted?.edited === true || now.words !== words };
  };
  if (states.kind === "reaction" && before?.kind === "reaction") {
    if (states.summary === null || before.summary === null) return states;
    return { ...states, summary: { ...states.summary, drafted: mark(states.summary, before.summary) } };
  }
  if ("says" in states && before !== null && "says" in before) {
    const { says: words, drafted } = states;
    return { ...states, drafted: mark({ words, drafted }, { words: before.says, drafted: before.drafted }) };
  }
  return states;
}

export const restateFilingRun: Run<typeof C.restateFiling> = async (state, ctx, asked) => {
  const keyless = await keylessOf(state, ctx, asked.states.kind, asked.copy as Id<string> | null);
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = filingSeen(state, ctx, asked.filing);
    if (one === null) return refuse("filing_unknown");
    const stands = movedOrSettled(state, one, asked.seen);
    if (stands !== null) return refuse(stands);
    const states = asked.states as States;
    if (states.case !== one.case || states.kind !== one.kind) return refuse("kind_fixed");
    const unfit = asked.copy === null ? null : copyRefused(state, ctx, one, asked.copy);
    if (unfit !== null) return refuse(unfit);
    if (one.item !== null && states.edition !== one.kept.edition) return refuse("submission_other");
    const staysOwed = isOwedKind(states.kind, "from" in states ? states.from.who : null);
    if (owes(one) && !staysOwed && !owns(state, ctx.caller, one.project)) return refuse("owner_decides");
    const on = { document: asked.copy === null ? one.document : (asked.copy as Id<string>), own: one, keyless };
    const judged = statedJudged(state, ctx, states, on);
    if (!judged.ok) return judged;
    const reason = state.words(asked.why, "reason");
    if (reason === null) return refuse("text_malformed");
    const already = filedAlready(state, ctx, judged.value.states, on, one.came);
    if (already !== null) return refuse("filed_already", { items: [already] });
    const kept = markKept(linkKept(state, ctx, judged.value.states, one), one.states);
    const { document } = on;
    actOn(state, tx, one, callerOf(ctx), { did: "restated", states: kept, document, reason });
    return accept(filedAs(state, ctx, one.filing));
  });
};

// ---- ended ----

export const takeBackFilingRun: Run<typeof C.takeBackFiling> = async (state, ctx, asked) =>
  state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = filingSeen(state, ctx, asked.filing);
    if (one === null) return refuse("filing_unknown");
    if (!owns(state, ctx.caller, one.project)) {
      if (one.by !== ctx.caller) return refuse("not_the_filer");
      if (owes(one)) return refuse("owner_decides");
    }
    const stands = movedOrSettled(state, one, asked.seen);
    if (stands !== null) return refuse(stands);
    const reason = state.words(asked.reason, "reason");
    if (reason === null) return refuse("text_malformed");
    actOn(state, tx, one, callerOf(ctx), { did: "taken_back", reason });
    return accept(filedAs(state, ctx, one.filing));
  });

/** Whether a filing may be declined for that. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
function mayDecline(state: State, ctx: CallContext, one: Seen, because: C.DeclinedFor): boolean {
  const { kind, kept, states } = one;
  if (because === "withdrawn") return isWithdrawn(state, ctx, one);
  if (kind === "court_order") return false;
  if (states === null || because === "expunged") return states === null && because === "expunged";
  if (because === "redacted") return "from" in states;
  return because === "nothing_to_disclose" ? kind === "disclosure" : !isOwedKind(kind, kept.who);
}

export const declineFilingRun: Run<typeof C.declineFiling> = async (state, ctx, asked) =>
  state.transact(ctx, (tx) => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const one = filingSeen(state, ctx, asked.filing);
    if (one === null) return refuse("filing_unknown");
    const refused = ownerRefused(state, ctx, one.project);
    if (refused !== null) return refuse(refused);
    const stands = movedOrSettled(state, one, asked.seen);
    if (stands !== null) return refuse(stands);
    if (standsOf(one).is === "record_only") return refuse("filing_settled");
    if (!mayDecline(state, ctx, one, asked.because))
      return refuse(isOwedKind(one.kind, one.kept.who) ? "must_be_listed" : "arguments_malformed");
    const reason = state.words(asked.reason, "reason");
    if (reason === null) return refuse("text_malformed");
    actOn(state, tx, one, callerOf(ctx), { did: "declined", because: asked.because, reason });
    return accept(filedAs(state, ctx, one.filing));
  });

// canon:2ch1t7 — Pressure is evidence
export const markPressureRun: Run<typeof C.markPressure> = async (state, ctx, asked) =>
  state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = filingSeen(state, ctx, asked.filing);
    if (one === null) return refuse("filing_unknown");
    const note = state.words(asked.note, "note");
    if (note === null) return refuse("text_malformed");
    const { filing } = one;
    const { pressure: kind } = asked;
    // With no mark on it there is none to take off.
    if (kind === null && pressureOf(state, ctx, one) === null) return accept({ filing, pressure: null });
    const did = kind === null ? ({ did: "unmarked_pressure" } as const) : ({ did: "marked_pressure", kind } as const);
    actOn(state, tx, one, callerOf(ctx), { ...did, note });
    const now = filingSeen(state, ctx, filing);
    return accept({ filing, pressure: now === null ? null : pressureOf(state, ctx, now) });
  });

// ---- what became of its entry ----

/** The entry must be public first, since a filing that said so of one that isn't would be owed no more, and listed
 *  nowhere. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function mustBePublic(state: State, of: Id<"CASE">, entry: number, kind?: "standing_withdrawn"): void {
  const held = entryAt(state, of, entry);
  if (held === null || (kind !== undefined && held.kind !== kind))
    throw new TypeError(`docket: ${of} has no such entry ${entry}`);
}

export const entryMoved: typeof C.entryMoved = (docket, open, filing, did) => {
  const state = State.of(docket);
  const tx = state.join(open);
  const one = filingHeld(state, filing);
  if (one === null) return refuse("filing_unknown");
  const { placing } = did;
  const isGoing = one.going?.placing === placing && !one.going.stopped;
  switch (did.did) {
    case "going_on": {
      if (isGoing) return accept(true);
      const refused = movedOrSettled(state, one, did.seen);
      if (refused !== null) return refuse(refused);
      if (standsOf(one).is === "record_only") return refuse("filing_settled");
      runIn(
        tx,
        sql`INSERT INTO ${UNDER_WAY} (filing, placing, stands, moves, document) VALUES (${filing}, ${placing}, 'going_on', 1, ${one.filedOn}) ON CONFLICT (filing) DO UPDATE SET placing = excluded.placing, stands = excluded.stands, moves = moves + 1`,
      );
      return accept(true);
    }
    case "stopped":
      if (isGoing)
        runIn(tx, sql`UPDATE ${UNDER_WAY} SET stands = 'stopped', moves = moves + 1 WHERE filing = ${filing}`);
      return accept(true);
    default: {
      const { entry, by, session } = did;
      const isKept = one.acts.some(
        (act) => (act.did === "placed" || act.did === "received") && act.what.entry === entry,
      );
      if (isKept) return accept(true);
      mustBePublic(state, one.case, entry);
      actOn(state, tx, one, { by, session }, { did: did.did, entry });
      runIn(tx, sql`DELETE FROM ${UNDER_WAY} WHERE filing = ${filing} AND placing = ${placing}`);
      return accept(true);
    }
  }
};

export const grantEnded: typeof C.grantEnded = (docket, open, of, { grant, by }) => {
  const state = State.of(docket);
  mustBePublic(state, of, by, "standing_withdrawn");
  addTo(state.join(open), GRANT_ENDED, { case_id: of, by_entry: by, grant_entry: grant });
};

export const registerPlacings: typeof C.registerPlacings = (docket, stop) => {
  const state = State.of(docket);
  if (state.stopsPlacing !== null) return refuse("placings_registered");
  state.stopsPlacing = stop;
  return accept(true);
};
