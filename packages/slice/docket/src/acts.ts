// What members do with a filing: state it anew, take it back, decline to list it, and mark it as pressure.
import type { CallContext, StandingCheck } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { filedNow } from "./entering.ts";
import {
  columnsOf,
  type Filing,
  filingSeen,
  hasStanding,
  isOpen,
  isPlaceable,
  keepAct,
  pressureOn,
  type Stated,
  seenAs,
  standsOf,
  tellMoved,
} from "./filing.ts";
import { sentItem } from "./inbox.ts";
import { alreadyFiled, filedBefore, judgeStated } from "./judge.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { actRefused, type DocketState, isSession, owns, runIn } from "./state.ts";
import { FILING, STATED } from "./tables.ts";
import { keyOf } from "./values.ts";

type On = { readonly one: Filing; readonly stands: C.FilingStands };

// ---- what each act asks of a filing as it stands ----

/** The filing an act of a member who may contribute is on. */
function touched(
  state: DocketState,
  ctx: CallContext,
  id: string,
): Judged<On, "not_a_session" | "capability_missing" | C.FilingUnknown> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const one = filingSeen(state, ctx, id);
  return one === null ? refuse("filing_unknown") : accept({ one, stands: standsOf(state, one) });
}
function restatable(state: DocketState, ctx: CallContext, id: string) {
  const on = touched(state, ctx, id);
  return on.ok && !isOpen(on.value.stands) ? refuse("filing_settled") : on;
}
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
function takenBackBy(state: DocketState, ctx: CallContext, id: string) {
  const on = touched(state, ctx, id);
  if (!on.ok) return on;
  const { one, stands } = on.value;
  const isOwner = owns(state, ctx.caller, one.project);
  if (one.by !== ctx.caller && !isOwner) return refuse("not_the_filer");
  if (!isOpen(stands)) return refuse("filing_settled");
  return one.owes && !isOwner ? refuse("owner_decides") : on;
}
function declinable(
  state: DocketState,
  ctx: CallContext,
  id: string,
): Judged<On, "not_a_session" | "not_an_owner" | C.FilingUnknown | C.FilingSettled | C.MustBeListed> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const one = filingSeen(state, ctx, id);
  if (one === null) return refuse("filing_unknown");
  if (!owns(state, ctx.caller, one.project)) return refuse("not_an_owner");
  const stands = standsOf(state, one);
  if (!isPlaceable(one, stands)) return refuse("filing_settled");
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  return one.kind === "court_order" ? refuse("must_be_listed") : accept({ one, stands });
}

/** The standing check of an act on a filing: what of it turns on the caller and the filing alone. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
const standingOf =
  <K extends string>(judge: (state: DocketState, ctx: CallContext, id: string) => Judged<On, K>) =>
  (state: DocketState): StandingCheck<K> =>
  async (ctx, id) => {
    const on = judge(state, ctx, id);
    return on.ok ? [] : [{ code: on.code }];
  };
export const restateStanding = standingOf(restatable);
export const takeBackStanding = standingOf(takenBackBy);
export const declineStanding = standingOf(declinable);
export const pressureStanding = standingOf(touched);

// ---- the acts ----

/** Whether a filing changed since the caller read it. */
// canon:343836 — A write over a stale base is never silently applied
const hasMoved = ({ one, stands }: On, seen: string): boolean => seenAs(one, stands) !== seen;

const movedOf = ({ id, edition }: Filing) => ({ filing: id, edition });

/** Runs an act on a filing in one transaction, and answers it as it stands after. */
async function act<K extends string>(
  state: DocketState,
  ctx: CallContext,
  work: (tx: Transaction) => Judged<string, K>,
): Answer<C.Filed, K> {
  const done = state.transact(ctx.caller, work);
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(filedNow(state, done.value));
}

// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const restateRun: RunOf<typeof C.restateFiling> = async (state, ctx, args) => {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const given = args.states as unknown as Stated;
  // Of one that was sent, the edition is the one its sender wrote about, which the inbox alone holds.
  const first = filingSeen(state, ctx, args.filing);
  if (first === null) return refuse("filing_unknown");
  const sentAbout =
    first.item === null ? null : ((await sentItem(state, ctx, first.item))?.sent.edition ?? first.edition);
  return act(state, ctx, (tx) => {
    const on = restatable(state, ctx, args.filing);
    if (!on.ok) return on;
    const { one } = on.value;
    if (hasMoved(on.value, args.seen)) return refuse("filing_moved");
    if (given.case !== one.case || given.kind !== one.kind) return refuse("kind_fixed");
    if (sentAbout !== null && given.edition !== sentAbout) return refuse("submission_other");
    // Its document was judged when it was filed, and what became of it since is told by what bars its placing.
    const judged = judgeStated(state, ctx, given, one.document === null ? null : "to_come");
    if (!judged.ok) return judged;
    const { states } = judged.value;
    const columns = columnsOf(states);
    if (one.owes && columns.owes === 0 && !owns(state, ctx.caller, one.project)) return refuse("owner_decides");
    const other = filedBefore(state, states, one.document);
    if (other !== null && other.id !== one.id) return alreadyFiled(other);
    const why = state.words(args.why, "reason");
    if (why === null) return refuse("text_malformed");
    const made = keepAct(state, tx, ctx, one.id, { did: "restated", reason: why });
    runIn(tx, sql`INSERT INTO ${STATED} (act, filing, states) VALUES (${made}, ${one.id}, ${keyOf(states)})`);
    runIn(
      tx,
      sql`UPDATE ${FILING} SET edition = ${states.edition}, goes = ${columns.goes}, owes = ${columns.owes}, contests = ${columns.contests}, private = ${columns.private}, removed = NULL WHERE filing = ${one.id}`,
    );
    const contests = columns.contests === 1;
    if (one.contests !== contests || one.edition !== states.edition) {
      if (one.contests) tellMoved(state, tx, movedOf(one), { happened: "contests", stands: false });
      if (contests)
        tellMoved(state, tx, { filing: one.id, edition: states.edition }, { happened: "contests", stands: true });
    }
    return accept(one.id);
  });
};

/** Ends a filing: it stays on the record, marked, and is no longer owed or to be placed. */
function end(
  state: DocketState,
  tx: Transaction,
  ctx: CallContext,
  one: Filing,
  is: "declined" | "taken_back",
  because: C.DeclinedFor | null,
  reason: string,
): void {
  const made = keepAct(state, tx, ctx, one.id, { did: is, reason });
  runIn(
    tx,
    sql`UPDATE ${FILING} SET ended = ${is}, ended_because = ${because}, ended_act = ${made} WHERE filing = ${one.id}`,
  );
}

// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export const takeBackRun: RunOf<typeof C.takeBackFiling> = async (state, ctx, args) =>
  act(state, ctx, (tx) => {
    const on = takenBackBy(state, ctx, args.filing);
    if (!on.ok) return on;
    const { one } = on.value;
    if (hasMoved(on.value, args.seen)) return refuse("filing_moved");
    const reason = state.words(args.reason, "reason");
    if (reason === null) return refuse("text_malformed");
    end(state, tx, ctx, one, "taken_back", null, reason);
    if (one.contests) tellMoved(state, tx, movedOf(one), { happened: "contests", stands: false });
    return accept(one.id);
  });

/** Whether a filing may be declined for a reason: what the first shelf owes only as it came with parts taken out or was
 *  expunged, an order never, and nothing for a reason that is not true of it. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
function isDeclinable({ kind, states, owes }: Filing, because: C.DeclinedFor): boolean {
  switch (because) {
    case "expunged":
      return states === null;
    case "redacted":
      return kind === "response" || kind === "statement" || kind === "reaction";
    case "nothing_to_disclose":
      return kind === "disclosure";
    case "not_listed":
      return !owes && kind !== "disclosure" && (states === null || !("from" in states) || !hasStanding(states.from));
  }
}

export const declineRun: RunOf<typeof C.declineFiling> = async (state, ctx, args) =>
  act(state, ctx, (tx) => {
    const on = declinable(state, ctx, args.filing);
    if (!on.ok) return on;
    const { one } = on.value;
    if (hasMoved(on.value, args.seen)) return refuse("filing_moved");
    if (!isDeclinable(one, args.because)) return refuse(one.owes ? "must_be_listed" : "arguments_malformed");
    const reason = state.words(args.reason, "reason");
    if (reason === null) return refuse("text_malformed");
    end(state, tx, ctx, one, "declined", args.because, reason);
    return accept(one.id);
  });

// canon:2ch1t7 — Pressure is evidence
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export const pressureRun: RunOf<typeof C.markPressure> = async (state, ctx, args) => {
  const done = state.transact(
    ctx.caller,
    (tx): Judged<C.FilingId, "not_a_session" | "capability_missing" | C.FilingUnknown | C.TextMalformed> => {
      const on = touched(state, ctx, args.filing);
      if (!on.ok) return on;
      const { one } = on.value;
      const note = state.words(args.note, "note");
      if (note === null) return refuse("text_malformed");
      const { pressure } = args;
      keepAct(state, tx, ctx, one.id, {
        did: pressure === null ? "unmarked_pressure" : "marked_pressure",
        note,
        pressure,
      });
      tellMoved(state, tx, movedOf(one), { happened: "pressure", kind: pressure });
      return accept(one.id);
    },
  );
  if (!done.ok) return done;
  return accept({ filing: done.value, pressure: pressureOn(state, done.value) });
};
