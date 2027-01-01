// The amount checks over one contract or one declared flow, derived on every read and answered only as "Noticed"; and the
// parameters they read, each stated by a member with what it cites.
import {
  type Decimal,
  decimalText,
  type Figure,
  multiply,
  parseDecimal,
  parseFigure,
  relate,
} from "@civicsmith/found-calc";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems, type RefusalFact } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { readInstance } from "@civicsmith/substrate-calendar";
import { type AsJson, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import {
  type CitationRefused,
  type FactsGiven,
  hypothesisNamed,
  type MoneyFact,
  type MoneyFactId,
  standingFactsOn,
} from "@civicsmith/substrate-money";
import { eventOf, eventsRemoved } from "@civicsmith/substrate-time";
import type {
  AmountCheck,
  AmountCheckName,
  AmountCheckUndetermined,
  CheckParameter,
  Noticed,
  SumChosen,
  SumsCompared,
} from "../contract.ts";
import { contractOf, inTransaction, isMember } from "./acts.ts";
import { readChosen } from "./chosen.ts";
import { citesSeen, documentsInUse, type HeldCites, isStated, parameterRemoved, readCites } from "./citations.ts";
import { contractFacts, together, withRemoved } from "./contract-money.ts";
import { parseContractChecks, parseFlowChecks, parseStateParameter } from "./declare.ts";
import { eventsRelated } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { choiceKnown } from "./questions.ts";
import { Reading } from "./reading.ts";
import { json, text } from "./shapes.ts";
import { runIn, type SumsState } from "./state.ts";
import { suggestedFor, sumOf, take } from "./sums.ts";
import { CHECK_PARAMETER } from "./tables.ts";
import { calcFault, fault, field, tells } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The checks, and the parameters each reads. */
// canon:3n6xha — Amount check
// canon:dxpbgh — Checks that involve no amount stay with declared flows
const CHECK_PARAMETERS: Readonly<Record<AmountCheckName, readonly string[]>> = Object.freeze({
  committed_against_paid: [],
  signed_against_award: [],
  change_orders_against_award: ["share"],
  flow_signed_against_award: [],
  flow_amendments_against_award: ["share"],
});

// ---- parameters ----

/** A parameter's governing statement as the call sees it: the contract's own latest, else the latest for every
 *  contract; never a default. One whose source is gone, or gave way, governs still, stating nothing, so that none it
 *  took the place of comes back unsaid. */
function parameterOf(
  state: SumsState,
  ctx: CallContext,
  check: string,
  name: string,
  contract: string | null,
): CheckParameter | null {
  const own =
    contract === null
      ? undefined
      : state.rows(
          sql`SELECT * FROM ${CHECK_PARAMETER} WHERE check_name = ${check} AND name = ${name} AND contract = ${contract} ORDER BY seq DESC LIMIT 1`,
        )[0];
  const row =
    own ??
    state.rows(
      sql`SELECT * FROM ${CHECK_PARAMETER} WHERE check_name = ${check} AND name = ${name} AND contract = ${""} ORDER BY seq DESC LIMIT 1`,
    )[0];
  return row === undefined ? null : parameterView(state, ctx, row);
}

function parameterView(state: SumsState, ctx: CallContext, row: Row): CheckParameter {
  const at = text(row.made_at) as Instant;
  const held = { cites: json<HeldCites>(row.cites), at };
  return {
    check: text(row.check_name),
    name: text(row.name),
    value: isStated(state, held) ? json(row.value) : null,
    cites: citesSeen(state, ctx, held),
    contract: row.contract === "" ? null : (text(row.contract) as EntityId),
    by: text(row.author) as CheckParameter["by"],
    at,
    removed: parameterRemoved(state, ctx, text(row.check_name), held),
  };
}

/** A share as stated, as a proportion: `10%` reads as 0.1, `0.1` as itself; for anything else, what is wrong with it. */
function shareFigure(value: string): Outcome<Figure, "figure_malformed", OffendingItems> {
  const wrong = (why: RefusalFact) => refuse("figure_malformed", tells(field("share"), why));
  const parsed = parseFigure(value);
  if (!parsed.ok) return wrong(calcFault(parsed.fault));
  if (parsed.precision === "range" || parsed.sign === "-" || parsed.currency !== undefined)
    return wrong(fault("not_a_share"));
  if (parsed.unit !== undefined && parsed.unit !== "percent") return wrong(fault("not_a_share"));
  if (parsed.unit === undefined) return accept({ value: parsed.value, sign: "+", precision: parsed.precision });
  const decimal = parseDecimal(parsed.value);
  if (decimal === null) return wrong(fault("not_a_share"));
  const shifted = { n: decimal.n, s: decimal.s + 2 } as Decimal;
  return accept({ value: decimalText(shifted), sign: "+", precision: parsed.precision });
}

/** States a check's parameter with its citation, for one contract or every contract, as the member's act. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export async function stateParameterRun(
  state: SumsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  CheckParameter,
  | "arguments_malformed"
  | "not_a_member"
  | "text_malformed"
  | "vocabulary_unknown"
  | "parameter_unknown"
  | "figure_malformed"
  | CitationRefused
  | "not_a_contract"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseStateParameter(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const fence = hypothesisNamed(state.money, args.value as unknown as JsonValue);
  if (!fence.ok) return fence;
  const { check, name, cites } = args.value;
  if (!Object.hasOwn(CHECK_PARAMETERS, check)) return refuse("vocabulary_unknown", tells(field("check")));
  if (!CHECK_PARAMETERS[check as AmountCheckName].includes(name)) return refuse("parameter_unknown");
  const share = shareFigure(args.value.value);
  if (!share.ok) return share;
  const value = share.value;
  const read = await readCites(state, ctx, cites);
  if (!read.ok) return read;
  if (!read.value.isOfNow()) return stateParameterRun(state, ctx, given);
  const cited = read.value.cites;
  const contract = args.value.contract === null ? null : contractOf(state, ctx, args.value.contract);
  if (contract === "not_a_contract") return refuse("not_a_contract");
  const documents = "passage" in cited ? [cited.passage.document] : [];
  const at = state.nowOf(documents);
  const done = inTransaction(state, ctx, (tx) => {
    const used = documentsInUse(state.record, ctx, documents);
    if (!used.ok) return used;
    runIn(
      tx,
      sql`INSERT INTO ${CHECK_PARAMETER} (check_name, name, value, cites, contract, author, made_at) VALUES (${check}, ${name}, ${JSON.stringify(value)}, ${JSON.stringify(cited)}, ${contract ?? ""}, ${ctx.caller}, ${at})`,
    );
    return accept(true);
  });
  if (!done.ok) return done;
  return accept({
    check,
    name,
    value: value as AsJson<Figure>,
    cites: cited,
    contract,
    by: ctx.caller as CheckParameter["by"],
    at,
    removed: [],
  });
}

// ---- the checks ----

/** One side of a check: its name in the derivation, its facts, and why it has no sum where none is held. */
type Side = { readonly name: string; readonly facts: FactsGiven; readonly empty: AmountCheckUndetermined };

/** One check as it is asked: its sides, the second its denominator, or what a share of it is; and how the first stands to
 *  the second where that is noticed. `cut` says that the walk to the events of a side was cut by a hub or a bound. */
type Asked = {
  readonly check: AmountCheckName;
  readonly subject: EntityId;
  readonly sides: readonly [Side, Side];
  readonly notice: (relation: SumsCompared["relation"]) => boolean;
  /** The contract whose stated share of the second side the first is set against; absent where a check reads none. */
  readonly shareOf?: { readonly contract: string | null };
  /** The facts that are named beside the answer, though no side reads them. */
  readonly untied?: () => readonly MoneyFact[];
  readonly cut: boolean;
};

const shown = (figure: Figure): string =>
  "low" in figure
    ? `${figure.currency ?? ""} ${figure.low}..${figure.high}`.trim()
    : `${figure.currency ?? ""} ${figure.sign}${figure.value}`.trim();

const idsIn = ({ facts }: FactsGiven): readonly MoneyFactId[] => facts.map(({ id }) => id);

/** What a check's sums come to, against the share given where it is measured by one: noticed where the first side stands to the second as the check notices, nothing noticed
 *  where it does not, or why that is undetermined. Never a violation, and never "overpaid". */
// canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
// canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function judged(
  { check, subject, sides: [first, second], notice }: Asked,
  share: Figure | null | undefined,
  sums: readonly [Outcome<Figure, AmountCheckUndetermined>, Outcome<Figure, AmountCheckUndetermined>],
  read: readonly MoneyFactId[],
): Outcome<{ readonly noticed: Noticed; readonly compared: SumsCompared } | null, AmountCheckUndetermined> {
  if (share === null) return refuse("no_threshold_stated");
  const [one, other] = sums;
  // A share is taken of the second side, so that is told first where neither has a sum.
  const refused = (share === undefined ? [one, other] : [other, one]).find((sum) => !sum.ok);
  if (refused?.ok === false) return refused;
  if (!one.ok || !other.ok) throw new TypeError("money-sums: a sum was neither given nor refused");
  const limit = share === undefined ? other.value : multiply(other.value, share);
  if ("ok" in limit) return refuse(limit.code);
  const relation = relate(one.value, limit);
  if (typeof relation !== "string") {
    if ("code" in relation) return refuse(relation.code);
    // Of its own, a comparison is undetermined for one of two reasons.
    return refuse(relation.why === "approximate_unsettled" ? "approximate_unsettled" : "readings_overlap");
  }
  if (relation === "equal" || !notice(relation)) return accept(null);
  const against = share === undefined ? second.name : `share_of_${second.name}`;
  return accept({
    noticed: {
      check,
      version: null,
      subject,
      derivation: `${first.name}=${shown(one.value)};${against}=${shown(limit)};relation=${relation}`,
      denominator: against,
      facts: read,
      level: "meaning",
      found: null,
    },
    compared: { first: one.value as AsJson<Figure>, against: limit as AsJson<Figure>, relation },
  });
}

/** A check with its facts read. */
type Read = { readonly asked: Asked; readonly reading: Reading };

/** Reads the facts of each check, both its sides together, since a figure of the one may have a state in the other. */
const readFor = (state: SumsState, ctx: CallContext, asked: readonly Asked[]): readonly Read[] =>
  asked.map((one) => {
    const both = together(...one.sides.map((side) => side.facts));
    return { asked: one, reading: new Reading(state, ctx, both.facts, both) };
  });

/** One check's answer. Where the walk to the events it reads was cut, it is undetermined with that reason, never answered
 *  over the events the walk happened to reach. */
// canon:r6qz6p — A statement of absence names the search level it was found at
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
function answerOf(state: SumsState, ctx: CallContext, { asked, reading }: Read, chosen: SumChosen): AmountCheck {
  const { check, sides, cut, shareOf, untied } = asked;
  const stated = shareOf === undefined ? undefined : parameterOf(state, ctx, check, "share", shareOf.contract);
  const share = stated == null ? stated : (stated.value as Figure | null);
  const isGone = stated?.cites != null && "sourceGone" in stated.cites;
  const shareRemoved = stated?.removed ?? [];
  const measured = {
    check,
    chosen,
    ...(isGone ? { shareSourceGone: true as const } : {}),
    shareRemoved,
    removed: reading.removed,
  };
  const none = { ...measured, counted: [], leftOut: [] };
  if (cut) return { ...none, undetermined: "concerning_events_cut", waitsOn: [], suggested: null };
  const [first, second] = [idsIn(sides[0].facts), idsIn(sides[1].facts)];
  // One that states the figure of a fact that a side reads goes with that fact.
  const read = new Set(reading.figuresOf([...first, ...second]).flatMap(({ ids }) => ids));
  const beside = (untied?.() ?? []).map(({ id }) => id).filter((id) => !read.has(id));
  // What is measured as a share of the other side is no part of it, by another state of its figure either.
  const inSecond = new Set(share === undefined ? [] : reading.figuresOf(second));
  const own = first.filter((id) => !reading.figuresOf([id]).some((figure) => inSecond.has(figure)));
  // Both sides are asked about, so an adjustment in the one goes with the amount that it adjusts in the other.
  const taken = [take(state, reading, own, chosen, second), take(state, reading, second, chosen, own)] as const;
  const sums = [sumOf(taken[0], sides[0].empty), sumOf(taken[1], sides[1].empty)] as const;
  const once = <T extends object>(list: readonly T[]): readonly T[] => [
    ...new Map(list.map((one) => [JSON.stringify(one), one])).values(),
  ];
  const told = {
    ...measured,
    counted: [...new Set(taken.flatMap(({ counted }, at) => (sums[at]?.ok ? counted.map(({ fact }) => fact.id) : [])))],
    leftOut: once(taken.flatMap(({ leftOut }) => leftOut)),
    ...(beside.length === 0 ? {} : { untied: beside }),
  };
  // The denominator's facts first, as they are asked.
  const answer = judged(asked, share, sums, [...new Set([...taken[1].read, ...taken[0].read])]);
  if (answer.ok) return { ...told, ...(answer.value ?? { noticed: null }) };
  return {
    ...told,
    undetermined: answer.code,
    waitsOn: once(taken.flatMap(({ waitsOn }) => waitsOn)),
    suggested: suggestedFor(state, ctx, taken),
  };
}

/** The checks asked, each answered for what was chosen; one that read what the call may not see is withheld, and nothing
 *  tells of it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function answered(
  state: SumsState,
  ctx: CallContext,
  asked: readonly Asked[],
  chosen: SumChosen,
): Outcome<readonly AmountCheck[], "choice_unknown", OffendingItems> {
  const read = readFor(state, ctx, asked);
  const known = choiceKnown(
    chosen,
    read.map((one) => ({ reading: one.reading, asked: one.asked.sides.flatMap(({ facts }) => idsIn(facts)) })),
  );
  if (!known.ok) return known;
  return accept(read.filter(({ reading }) => !reading.isUnseen).map((one) => answerOf(state, ctx, one, chosen)));
}

type ChosenRefused = "vocabulary_unknown" | "period_malformed" | "choice_unknown";

/** A contract's amount checks: committed against paid, a signed amount against its award, change orders against a
 *  stated share of the award. */
// canon:gdeste — An amount check compares held facts on one contract or one declared flow
export async function contractChecksRun(
  state: SumsState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly AmountCheck[], "arguments_malformed" | "not_a_contract" | ChosenRefused> {
  const args = parseContractChecks(given);
  if (!args.ok) return args;
  const chosen = readChosen(args.value.chosen);
  if (!chosen.ok) return chosen;
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === "not_a_contract") return refuse("not_a_contract");
  const { award, orders, paid, adopted, untied, cut } = contractFacts(state, ctx, contract);
  const asked: readonly Omit<Asked, "subject" | "cut">[] = [
    {
      check: "committed_against_paid",
      sides: [
        { name: "paid", facts: paid, empty: "no_paid_held" },
        { name: "committed", facts: together(award, orders), empty: "no_committed_held" },
      ],
      notice: (relation) => relation === "higher",
      untied,
    },
    {
      check: "signed_against_award",
      sides: [
        { name: "signed", facts: award, empty: "no_signed_held" },
        { name: "award", facts: adopted(), empty: "no_award_held" },
      ],
      notice: () => true,
    },
    {
      check: "change_orders_against_award",
      sides: [
        { name: "change_orders", facts: orders, empty: "no_change_order_held" },
        { name: "award", facts: award, empty: "no_award_held" },
      ],
      notice: (relation) => relation === "higher",
      shareOf: { contract },
    },
  ];
  return answered(
    state,
    ctx,
    asked.map((one) => ({ ...one, subject: contract, cut })),
    chosen.value,
  );
}

/** A declared flow's amount checks over the instance `substrate/calendar` derives: the facts concerning the signing events
 *  placed in it against those concerning its award events, and the facts concerning events amending its award events
 *  against a stated share of the award. */
// canon:gdeste — An amount check compares held facts on one contract or one declared flow
export async function flowChecksRun(
  state: SumsState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly AmountCheck[], "arguments_malformed" | "instance_unknown" | ChosenRefused> {
  const args = parseFlowChecks(given);
  if (!args.ok) return args;
  const chosen = readChosen(args.value.chosen);
  if (!chosen.ok) return chosen;
  const instance = await call(state.ops, ctx, readInstance, {
    progression: args.value.progression,
    entity: args.value.entity,
  });
  if (!instance.ok) return refuse(instance.code === "arguments_malformed" ? "arguments_malformed" : "instance_unknown");
  const placed = instance.value.stages.flatMap((stage) => stage.placed);
  const ofKind = (kind: string) =>
    placed.filter((id) => {
      const event = eventOf(state.time, ctx, id);
      return event.ok && event.value.kind === kind;
    });
  const awards = ofKind("award");
  const amending = awards.map((award) => eventsRelated(state, ctx, award, "amends"));
  const amenders = [...new Set(amending.flatMap((one) => one.events))].filter((id) => !awards.includes(id));
  // An event that went is placed in no stage any more, as each stage says, and is no side's to read the facts of.
  const went = [
    ...instance.value.stages.flatMap(({ removed }) => removed),
    ...awards.flatMap((to) => eventsRemoved(state.time, ctx, { to, relation: "amends" }, "other")),
  ];
  const on = (concerning: readonly Id<string>[]) =>
    withRemoved(standingFactsOn(state.money, ctx, { concerning, phase: "actual", stage: null }), went);
  const award: Side = { name: "award", facts: on(awards), empty: "no_award_held" };
  const { entity } = instance.value;
  const held = entityOf(state.entities, ctx, entity);
  return answered(
    state,
    ctx,
    [
      {
        check: "flow_signed_against_award",
        subject: entity,
        sides: [{ name: "signed", facts: on(ofKind("signing")), empty: "no_signed_held" }, award],
        notice: () => true,
        cut: false,
      },
      {
        check: "flow_amendments_against_award",
        subject: entity,
        sides: [{ name: "change_orders", facts: on(amenders), empty: "no_change_order_held" }, award],
        notice: (relation) => relation === "higher",
        shareOf: { contract: held.ok && held.value.kind === "contract" ? entity : null },
        cut: amending.some((one) => one.cut),
      },
    ],
    chosen.value,
  );
}
