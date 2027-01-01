// Opening an escalation, saying why the team opens none, and what a member is shown before either.
import type { PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems, shapes } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type ConsequenceShown, consequencesOf } from "@civicsmith/slice-breach-effects";
import { type DeterminationHeld, type DeterminationId, noteReadings } from "@civicsmith/slice-determinations";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { actorRefused, keepAct, placeRefused, shownAfter } from "./acts.ts";
import { breachOf, toldOf } from "./breach.ts";
import { createBundle } from "./bundles.ts";
import { actionsOn } from "./courses.ts";
import { type ArgsOf, act, look, type RunOf } from "./declare.ts";
import { curesSeen } from "./exit.ts";
import { type Reader, readerOf, reasonShown, shownTo } from "./eyes.ts";
import { endingAsTold, firstOf, type Line, lastOf, lineFrom, lineTold, normsOf, partOf, showsOf } from "./line.ts";
import { heldSeen } from "./once.ts";
import { breachRemoved } from "./removed.ts";
import { standsOf } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { ACT, ESCALATION, NOT_ESCALATED } from "./tables.ts";
import { accept, naming, parser, reason, refuse, text, wordingOf } from "./values.ts";

type Refusal<K extends string = C.NotToEscalate> = { readonly code: K } & OffendingItems;
type Breach = {
  readonly reader: Reader;
  readonly held: DeterminationHeld;
  readonly first: DeterminationId;
  readonly line: Line;
  /** Those of its whole line that the call is told are of its act. */
  readonly told: ReadonlySet<string>;
};
/** A determination as the call may see it, with its line as the call is told it; `null` for one it may not see. */
export function breachSeen(state: State, ctx: CallContext, asked: string): Breach | null {
  const held = heldSeen(state, ctx, asked);
  if (held === null) return null;
  const reader = readerOf(state, ctx, held.project);
  const first = firstOf(state, asked);
  const line = lineFrom(state, asked);
  if (reader === null || first === null || line === null) return null;
  const told = lineTold(state, ctx, asked);
  return { reader, held, first, line: endingAsTold(state, ctx, line, told), told };
}
/** Whether the call is told how every norm of the determination itself reads. */
const isTold = (state: State, { reader, held, line: [own] }: Breach): boolean =>
  toldOf(state, { reader, line: [own], shown: [held] }).isWhole;

/** What of a line stands in the way of opening an escalation of it, or of reopening the one named: another that is open
 *  or suspended, or one that ended on the determination that stands. One that was opened on a determination of which the call
 *  isn't told that it is of this act stands in the way unnamed. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
export function inTheWay(
  state: State,
  first: DeterminationId,
  determination: DeterminationId,
  told: ReadonlySet<string>,
): readonly Refusal<C.AlreadyEscalated | C.BreachEnded>[] {
  const others = state
    .rows(sql`SELECT over_bundle, opened_on FROM ${ESCALATION} WHERE line = ${first} ORDER BY n DESC`)
    .map((row) => ({
      named: naming(told.has(String(row.opened_on)) ? [String(row.over_bundle)] : []),
      stands: standsOf(state, String(row.over_bundle)),
    }));
  const going = others.find(({ stands }) => stands.state === "open" || stands.state === "suspended");
  const ended = others.find(({ stands }) => stands.ended?.on === determination);
  return [
    ...(going === undefined ? [] : [{ code: "already_escalated", ...going.named } as const]),
    ...(ended === undefined ? [] : [{ code: "breach_ended", ...ended.named } as const]),
  ];
}
/** Why a determination isn't one to escalate, every reason in the order an act would meet them. To whoever isn't told how
 *  each norm of it reads, none is given that turns on that. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
function notToEscalate(state: State, breach: Breach): readonly Refusal[] {
  const { held, first, line, told } = breach;
  const others = inTheWay(state, first, held.determination, told);
  // One that can't be named to it isn't told of at all to whoever is refused already.
  const named = others.filter(({ items }) => items !== undefined);
  if (!isTold(state, breach)) return [{ code: "breach_withheld", ...naming([held.determination]) }, ...named];
  const why = {
    live: [],
    superseded: [{ code: "determination_superseded", ...naming([lastOf(line).determination]) } as const],
    undetermined: [{ code: "determination_unsettled", ...naming([held.determination]) } as const],
    none_shown: [{ code: "not_a_breach", ...naming([held.determination]) } as const],
  }[breachOf([line[0]])];
  return [...why, ...others];
}

// ---- before an act ----

export const PARSE = {
  before: parser<ArgsOf<typeof C.beforeEscalating>>({ determination: text }),
  open: parser<ArgsOf<typeof C.openEscalation>>({ determination: text, reason }),
  decline: parser<ArgsOf<typeof C.declineToEscalate>>({ determination: text, reason }),
  whether: parser<ArgsOf<typeof C.whetherEscalated>>({ determination: text }),
};
const which = shapes.record("Which determination.", { determination: shapes.text("The determination's id.") });

export const beforeEscalating: typeof C.beforeEscalating = look("before_escalating", PARSE.before, {
  purpose:
    "Says why an escalation of a determination, which presses an office stage by stage over a rule it did not follow, would be refused, and what the record holds that a member may weigh before they write why to open one. `removed` names a document from which something was removed that bore on the act's day, on whether a rule not followed was in force or binds the office, or on what was done, and the day: say so, and that the answer is what is left. A cure speaks of the `part` of the rule that is named beside it, or of all of it where that is null: never tell one without its part and what wasn't looked at.",
  args: which,
});
/** What the record holds for the reason: ids alone, which weigh nothing. */
// canon:wd1f1s — Opening an escalation takes the member's reason in their own words; the system may show what the record holds, and never offers the reason
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:71w4ha — Whether a matter warrants action, and how urgently, is a member's judgment recorded only in acts and their reasons
async function openingFacts(state: State, breach: Breach): Promise<C.OpeningFacts | null> {
  if (!isTold(state, breach)) return null;
  const { reader, held, first, line, told } = breach;
  const broken = new Map([...normsOf([held])].filter(([, one]) => showsOf(one) === "not_followed"));
  if (broken.size === 0) return null;
  const norms = [...broken.values()].map((one) => ({ norm: one.norm, portion: one.portion, part: partOf(one) }));
  const breaches = (lineFrom(state, first) ?? line).filter(({ determination }) => told.has(determination));
  const cures = curesSeen(breaches, shownTo(state, reader.ctx, breaches))
    .filter(({ key }) => broken.has(key))
    .map(({ cure: { cure, norm, portion, part, by } }) => ({ cure, norm, portion, part, by }));
  const pressed = actionsOn(state, reader, breaches);
  const harm = await call(state.given.ops, reader.ctx, consequencesOf, { determination: held.determination });
  // What was recorded of a breach that the evidence doesn't show any more is no harm of one.
  const stands = (one: ConsequenceShown) => one.replacedBy === null && one.breachReads === "not_followed";
  const parts = harm.ok ? harm.value.parts.filter(stands) : [];
  return {
    act: { event: held.act.event, office: officeReadAs(state.given.organisations, held.act.office) },
    norms,
    actions: pressed.actions,
    consequences: parts.map(({ consequence }) => consequence),
    cures,
    removed: breachRemoved([held], broken),
    withheld: pressed.withheld || held.act.event === null,
  };
}
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export const runBefore: RunOf<typeof C.beforeEscalating> = async (state, ctx, { determination }) => {
  const breach = breachSeen(state, ctx, determination);
  if (breach === null) return refuse("determination_unknown");
  const place = placeRefused(breach.reader);
  const refusedFor: readonly (C.NotToEscalate | PositionCode)[] = [
    ...(place === null || place === "not_a_session" ? [] : [place]),
    ...notToEscalate(state, breach).map(({ code }) => code),
  ];
  return accept({ refusedFor, facts: await openingFacts(state, breach) });
};

// ---- opening, and declining to ----

/** Judges and writes an act on a determination in one transaction; nothing of either has to be waited for. */
function onBreach<T>(
  state: State,
  ctx: CallContext,
  asked: { readonly determination: string; readonly reason: C.Reason },
  write: (tx: Transaction, breach: Breach, why: C.Reason) => T,
) {
  type Refused =
    | Exclude<ReturnType<typeof actorRefused>, null>
    | Exclude<ReturnType<typeof placeRefused>, null>
    | C.NotToEscalate
    | "text_malformed";
  return state.transact(ctx, (tx): Outcome<T, Refused, OffendingItems> => {
    const barred = actorRefused(state, ctx);
    if (barred !== null) return refuse(barred);
    const breach = breachSeen(state, ctx, asked.determination);
    if (breach === null) return refuse("determination_unknown");
    const outside = placeRefused(breach.reader);
    if (outside !== null) return refuse(outside);
    const why = wordingOf(asked.reason);
    if (!why.ok) return why;
    const [first] = notToEscalate(state, breach);
    if (first !== undefined) {
      const { code, ...detail } = first;
      return refuse(code, detail);
    }
    return accept(write(tx, breach, why.value));
  });
}

export const openEscalation: typeof C.openEscalation = act("open_escalation", PARSE.open, "reasoned");
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
export const runOpen: RunOf<typeof C.openEscalation> = async (state, ctx, args) => {
  const done = onBreach(state, ctx, args, (tx, { held, first, reader: { project } }, why) => {
    // How each rule reads now is what is pursued, though it changes before anything else notes it.
    noteReadings(state.given.determinations, tx, held.determination);
    const escalation = createBundle(state, tx, ctx, project, held.determination);
    const office = officeReadAs(state.given.organisations, held.act.office);
    const { n } = state.row(sql`SELECT coalesce(max(n), 0) + 1 AS n FROM ${ESCALATION}`) as Row;
    runIn(
      tx,
      sql`INSERT INTO ${ESCALATION} (n, over_bundle, line, opened_on, project, office) VALUES (${Number(n)}, ${escalation}, ${first}, ${held.determination}, ${project}, ${office})`,
    );
    keepAct(state, tx, ctx, { did: "opened", over: escalation, project, why });
    return escalation;
  });
  return done.ok ? accept({ escalation: await shownAfter(state, ctx, done.value) }) : done;
};

export const declineToEscalate: typeof C.declineToEscalate = act("decline_to_escalate", PARSE.decline, "reasoned");
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
export const runDecline: RunOf<typeof C.declineToEscalate> = async (state, ctx, args) =>
  onBreach(state, ctx, args, (tx, breach, why) => {
    const { held, first, reader } = breach;
    const over = held.determination;
    const by = keepAct(state, tx, ctx, { did: "not_escalated", over, project: reader.project, why });
    runIn(tx, sql`INSERT INTO ${NOT_ESCALATED} (act, over_bundle, line) VALUES (${by}, ${over}, ${first})`);
    return { declined: declinesOf(state, breach)[0] as C.Declined };
  });

// ---- whether the team pursues it ----

/** The declines to escalate a line, the latest first, each of a determination that the call is told is of the act. */
function declinesOf(state: State, { reader, first, told }: Breach): readonly C.Declined[] {
  return state
    .rows(
      sql`SELECT a.act, a.by_actor, a.at, d.over_bundle FROM ${NOT_ESCALATED} d JOIN ${ACT} a ON a.act = d.act WHERE d.line = ${first} ORDER BY a.n DESC`,
    )
    .filter((row) => told.has(String(row.over_bundle)))
    .map((row) => ({
      by: String(row.by_actor) as C.Declined["by"],
      at: String(row.at) as C.Declined["at"],
      why: reasonShown(state, reader, String(row.act)),
    }));
}
export const whetherEscalated: typeof C.whetherEscalated = look("whether_escalated", PARSE.whether, {
  purpose:
    "Says whether the team presses the office over a rule that the evidence shows it did not follow, and every reason members gave for not doing so.",
  args: which,
});
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
export const runWhether: RunOf<typeof C.whetherEscalated> = async (state, ctx, { determination }) => {
  const breach = breachSeen(state, ctx, determination);
  if (breach === null) return refuse("determination_unknown");
  const { first, told } = breach;
  const all = state.rows(
    sql`SELECT a.did, coalesce(e.opened_on, d.over_bundle) AS named FROM ${ACT} a LEFT JOIN ${ESCALATION} e ON e.over_bundle = a.over_bundle LEFT JOIN ${NOT_ESCALATED} d ON d.act = a.act WHERE a.did IN ('opened', 'reopen', 'not_escalated') AND coalesce(e.line, d.line) = ${first} ORDER BY a.n DESC`,
  );
  const last = all.find(({ named }) => told.has(String(named)));
  const stands = last === undefined ? "neither" : last.did === "not_escalated" ? "declined" : "escalated";
  return accept({ stands, declines: declinesOf(state, breach) });
};
