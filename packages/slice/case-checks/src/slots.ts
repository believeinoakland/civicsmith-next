// The parts that two packages above give: the team's outward acts with the risk, and what it determined with what came
// of it. A slot that nothing fills, or that throws, leaves its parts unread, so that a case never says in silence that
// nothing was done or determined.
import type { Id } from "@civicsmith/kernel-grammar";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument, RulesLeftOut, ShownBy } from "@civicsmith/slice-case-document";
import type { EntryKey } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { acceptedStated } from "./accepted.ts";
import type { ChainMade } from "./chain.ts";
import { findingKey } from "./chain.ts";
import type { OfCase } from "./feeds.ts";
import { citeKey, type Making } from "./making.ts";
import type { Pins } from "./pins.ts";
import { carriedIn, type Judgement } from "./settling.ts";
import { tellsUnfree } from "./unfree.ts";
import { orElse } from "./values.ts";

type Read = NonNullable<Awaited<ReturnType<C.DeterminationsForCases["read"]>>>;
export type OfRules = Pick<
  Read,
  | ("otherwise" | "unstated" | "unmentioned" | "unbroken" | "unshown" | "whyOut" | "causeless" | "shownNoMore")
  | ("notGiven" | "leftOut" | "against" | "acts" | "determinations")
>;
export type SlotsRead = Readonly<
  Record<"risk", CaseDocument["risk"] | null> &
    Record<"actions", CaseDocument["actions"] | null> &
    Record<"determinations", CaseDocument["determinations"] | null> &
    Record<"outcomes", CaseDocument["outcomes"] | null>
> & {
  /** What the case says its owners left out though it points the other way; `null` for nothing, and where what was
   *  determined is unread. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  readonly rulesLeftOut: RulesLeftOut | null;
  /** The rules so named, by their determinations. */
  readonly named: readonly RuleOf[];
  /** Those of the rules stated beside which rows stand. */
  readonly rowed: readonly RuleOf[];
  /** The acts and the determinations stated, and the outcomes carried, by their ids. */
  readonly acts: readonly string[];
  readonly stated: readonly string[];
  /** The determinations stated with their cause. */
  readonly causes: readonly string[];
  /** Of each of them, by what the act that the case tells is asked for again (`Pins.actsBy`). */
  readonly actsBy: Pins["actsBy"];
  readonly carried: readonly string[];
  /** The events that the acts of the determinations stated are, `null` where what was determined is unread. */
  readonly events: readonly string[] | null;
  /** What the second slot left out: what reads undetermined, what holds no more, and what waits. It gives only what
   *  the call may see, and none of it keeps the case from being stated, so it is wanted of nobody: the owner who
   *  prepares is told by a notice, and nobody else is. */
  readonly leftOut: Pick<Read, "undetermined" | "ended" | "waiting">;
  /** What the owner who prepares is told of its rules and what it leaves out of them; `null` where nothing was read. */
  readonly ofRules: OfRules | null;
};

/** The determinations of which the case states an outcome. */
export const outcomesOf = (determinations: Read["determinations"]): ReadonlySet<string> =>
  new Set(
    determinations.flatMap(({ determination, rules = [] }) =>
      rules.some((rule) => !("none" in rule)) ? [determination] : [],
    ),
  );

/** What was determined is read first, since an escalation is told of only beside an outcome that the case states. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
export async function slotsStated(making: Making, chain: ChainMade, of: OfCase): Promise<SlotsRead> {
  const { outwardActs, determinations } = making.state;
  const { judged } = making;
  const answered =
    judged === null
      ? making.unread("determinations")
      : await making.part(
          "determinations",
          () => determinations?.read(making.ctx, making.project, of, statedIn(making, chain, judged)) ?? null,
        );
  if (answered !== null) await making.part("determinations", () => leftUnder(making, answered, of.rules));
  // One made over another team's work that the case couldn't state says of it what isn't so.
  const read = making.undrawn.has("determinations") ? null : answered;
  if (read === null) making.unread("outcomes");
  const outcomes = new Set(
    read?.determinations.flatMap(({ determination, rules }) =>
      (rules ?? []).flatMap((rule) =>
        "none" in rule ? [] : [JSON.stringify([determination, rule.norm, rule.portion])],
      ),
    ),
  );
  const states = ({ determination, norm, portion }: RuleOf) =>
    outcomes.has(JSON.stringify([determination, norm, portion]));
  const acts = await making.part(
    "actions",
    () => outwardActs?.read(making.ctx, making.project, { ...of, states }) ?? null,
  );
  if (acts === null) making.unread("risk");
  acts?.acts.forEach(({ action }, item) => {
    making.places.set(citeKey({ to: "action", action }), { to: "action", item });
  });
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  if (answered?.unseen)
    for (const { key } of making.asked.draft.parts.findings.words ?? [])
      making.want({ want: "in_your_sight", entry: key as EntryKey });
  const judgedActs = outcomesOf(read?.determinations ?? []);
  for (const { determination, from, numbered, fits } of read?.acts ?? []) {
    making.actsFrom.set(determination, new Set(from));
    making.numbered.set(determination, numbered);
    // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
    // canon:cg6zej — Publication ceremony
    if (fits !== null && judgedActs.has(determination)) making.want({ want: "act_told_apart", ...fits });
  }
  read?.determinations.forEach(({ determination }, item) => {
    making.places.set(JSON.stringify(["determination", determination]), { to: "determination", item });
  });
  read?.carried.forEach((carried, item) => {
    making.places.set(JSON.stringify(["outcome", carried]), { to: "outcome", item });
  });
  read?.drafted.forEach((part) => {
    making.draftedPart(part);
  });
  return {
    risk: acts?.risk ?? null,
    actions: acts?.acts.map(({ act }) => act) ?? null,
    determinations: read?.determinations ?? null,
    outcomes: read?.outcomes ?? null,
    rulesLeftOut: read?.leftOut ?? null,
    named: namedIn(read?.against ?? []),
    rowed: (read?.determinations ?? []).flatMap(({ determination, rules = [] }) =>
      rules.flatMap(({ norm, portion, rows }) => (rows.length > 0 ? [{ determination, norm, portion }] : [])),
    ),
    acts: acts?.acts.map(({ action }) => action) ?? [],
    stated: read?.determinations.map(({ determination }) => determination) ?? [],
    causes:
      read?.determinations.flatMap(({ determination, cause }) =>
        cause === "not_established" ? [] : [determination],
      ) ?? [],
    actsBy: (read?.acts ?? []).map(({ determination, zone, fits }) => ({ determination, zone, fitted: fits !== null })),
    carried: read?.carried ?? [],
    events: read?.acts.flatMap(({ event }) => event ?? []) ?? null,
    leftOut: { undetermined: read?.undetermined ?? [], ended: read?.ended ?? [], waiting: read?.waiting ?? [] },
    ofRules: read,
  };
}

/** The rules that the case names as left out. */
const namedIn = (against: Read["against"]): readonly RuleOf[] =>
  against.flatMap(({ named, determination, norm, portion }) => (named ? [{ determination, norm, portion }] : []));

/** Keeps for the owner what went of the determinations and the outcomes that the case states, or leaves out since they
 *  hold no more or wait for another case, and of the rules that it names as left out; of no other rule of these. */
// canon:tnxf4b — The removal of cited material is never silent
function leftUnder(
  making: Making,
  { determinations, undetermined, carried, ended, waiting, against }: Read,
  chosen: readonly RuleOf[],
): true | null {
  const leftOut = namedIn(against);
  const its = new Set([...determinations.map(({ determination }) => determination), ...undetermined]);
  const beside = new Set(leftOut.flatMap(({ determination }) => (its.has(determination) ? [] : [determination])));
  const named: Parameters<C.DeterminationsForCases["sees"]>[2] = [
    ...determinations.map(({ determination }) => ({ determination })),
    ...[...undetermined, ...beside].map((determination) => ({ determination })),
    ...[...carried, ...ended].map((act) => ({ carried: act })),
    ...waiting,
  ];
  const all = making.state.determinations?.removed(making.ctx, making.project, named, [...chosen, ...leftOut]);
  if (all?.length !== named.length) return null;
  named.forEach((one, place) => {
    making.restsOnLeft(one, all[place] ?? []);
  });
  return true;
}

/** How this case states what the record holds, given to whoever states a determination in it. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
function statedIn(making: Making, chain: ChainMade, judged: Judgement): C.StatedInCase {
  return {
    // By what it quotes a copy of a draft is known to give words that read otherwise since.
    ...carriedIn(making, judged, (at) => {
      const { document } = at;
      // Of what only a rule left out was read by the case gives no words.
      if (!judged.serves(document)) return;
      making.quote(at);
      // A rule's words may be given from a document that the case doesn't state, which no copy counts among its own.
      const isStated = making.reach.materials.some(({ material }) => material === document);
      if (!isStated && !orElse(() => tellsUnfree(making.state, document), true)) making.lookedIn.add(document);
    }),
    whyNot: (document, rule) => judged.whyNot(document, rule),
    whyUncarried: (document) => judged.whyUncarried(document),
    ...statedBeside(making, chain),
  };
}
const statedBeside = (
  making: Making,
  chain: ChainMade,
): Omit<C.StatedInCase, keyof C.CarriedInCase | "whyNot" | "whyUncarried"> => ({
  shownBy: (evidence) => evidence.map((one) => shownBy(making, one)),
  finding: (question, digest) => {
    const pin = chain.pins.find((one) => one.question === question);
    const finding = chain.findings?.find(({ key }) => key === pin?.key);
    return finding === undefined || (digest !== null && finding.sha256 !== digest) ? null : finding.key;
  },
  accepted: (finding) => acceptedStated(making, finding, null),
  credit: making.creditOf,
  moment: making.moment,
});
function shownBy(making: Making, one: C.RecordEvidence): ShownBy {
  if ("question" in one)
    return making.places.has(JSON.stringify(["finding", one.question]))
      ? { to: "finding", finding: findingKey(one.question) }
      : { notCarried: true };
  if ("calculation" in one)
    return making.places.has(JSON.stringify(["calculation", one.calculation]))
      ? { to: "calculation", calculation: one.calculation as Id<"CALC"> }
      : { notCarried: true };
  const material = making.stated(one.piece.document);
  return material === null ? { notCarried: true } : { to: "material", material: material.stated };
}
