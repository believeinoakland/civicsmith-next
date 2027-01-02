// One determination in the form a case states it: worked out by the whole record's read, so that it is the same whoever
// prepares the case, and asked apart of what the call may be given. It is made at once from what the record holds then,
// but for another team's work, which has to be waited for and is given.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CarriedInCase, RulesAsked, RulesHad, StatedInCase } from "@civicsmith/slice-case-checks";
import {
  type CaseDetermination,
  type CaseRule,
  type DeterminedOn,
  type RuleRow,
  type SaidAndShown,
  statesNotFollowed,
} from "@civicsmith/slice-case-document";
import { type DeterminationHeld, type NormShown, type RestsOnHeld } from "@civicsmith/slice-determinations";
import { acceptedFindings, acceptedWork, type ImportedFindingRef } from "@civicsmith/slice-import";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { findingAt } from "@civicsmith/slice-publication";
import { calculationForCase } from "@civicsmith/substrate-analysis";
import { entityOf } from "@civicsmith/substrate-entities";
import { type ActApart, actShownBy, actTold } from "./act-told.ts";
import { thingOf } from "./eyes.ts";
import { isHeld, isKeptFrom, stillHeld } from "./held.ts";
import { heldFor, onFindingsHeld, pieceHeld } from "./once.ts";
import { asking, isUntold, type Ruled, ruled } from "./ruling.ts";
import { COMPUTED, DONE, isPiece } from "./said.ts";
import type { State } from "./state.ts";
import { actIs, isActUnknown } from "./withdrawn.ts";

type Accepted = Extract<DeterminedOn, { readonly from: "accepted" }>;
/** Another team's finding as the case states it, `null` where it can't be told. */
export type Work = Accepted | null;
export const workKey = ({ imported, edition, finding }: ImportedFindingRef): string =>
  JSON.stringify([imported, edition, finding]);

/** Waits for all a case says of another team's finding. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export async function workOf(
  state: State,
  ctx: CallContext,
  stated: StatedInCase,
  ref: ImportedFindingRef,
): Promise<Work> {
  const { importing } = state.given;
  const accepted = await stated.accepted(ref);
  const facts = await acceptedWork(importing, ctx, ref);
  const finding = acceptedFindings(importing)(ref);
  if (accepted === null || !facts.ok || finding === null || !finding.inForce) return null;
  const said = facts.value.says?.matterStake ?? null;
  const stake =
    said === "stake_none"
      ? "none_declared"
      : said === null || said === "stake_untold" || "expungedBy" in said
        ? "not_read"
        : { says: said.says };
  // Nothing that comes with an edition says when it was published.
  return { from: "accepted", finding: ref.finding, claim: finding.claim, accepted, stake, publishedOn: null };
}

type OfCase = { readonly case: Id<"CASE"> | null };

/** Whether the case states a question's finding in the text of that digest. */
export type IsStated = (question: QuestionId, sha256: Sha256Hex) => boolean;
/** The team's own findings that a determination rests on as this case states them, or as an earlier edition of the case
 *  did; it is of the case at all where there is one. One that rests on another version, which another case published,
 *  is that case's to state. */
export function restsHere(state: State, isStated: IsStated, of: OfCase, rests: readonly RestsOnHeld[]) {
  return rests.flatMap((on): QuestionId[] => {
    if (on.from !== "published") return [];
    const found = findingAt(state.given.publication, on.at, on.finding);
    const isHere = on.at.case === of.case || !found.ok || isStated(on.finding as QuestionId, found.value.sha256);
    return isHere ? [on.finding as QuestionId] : [];
  });
}

/** Each determination on the case's findings, and what becomes of it: it is live, reads undetermined, or waits for the
 *  held finding it rests on, of which nothing is asked; or its act's event was withdrawn, as recorded by mistake. Which of them the owners put into the case is no part of it. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
export function* onFindings(state: State, project: Id<string>, of: RulesAsked, isStated: IsStated) {
  for (const { determination, standing } of onFindingsHeld(state, project, of.findings)) {
    if (standing === null) {
      yield { determination, is: "waits" } as const;
      continue;
    }
    const held = heldFor(state, project, determination);
    if (held === null) yield { determination, is: "unread" } as const;
    else if (restsHere(state, isStated, of, held.rests).length === 0) continue;
    else if (standing.is === "live" && actIs(state, project, determination) !== "counts")
      yield { determination, is: "withdrawn" } as const;
    else if (standing.is === "live" || standing.is === "undetermined")
      yield { determination, is: standing.is } as const;
  }
}

/** A finding a determination rests on; a held one has no form in a case. */
function restStated(
  state: State,
  stated: StatedInCase,
  works: ReadonlyMap<string, Work>,
  on: RestsOnHeld,
): DeterminedOn | null {
  if (on.from === "held") return null;
  if (on.from === "accepted") return works.get(workKey(on.finding)) ?? null;
  const found = findingAt(state.given.publication, on.at, on.finding);
  if (!found.ok) return null;
  const { sha256, claim, manifest, strength } = found.value;
  const here = stated.finding(on.finding, sha256);
  if (here !== null) return { from: "this_case", finding: here };
  const address = state.given.editionAddress(on.at);
  if (claim === null || address === null) return null;
  return {
    from: "published",
    case: on.at.case,
    edition: on.at.edition,
    finding: on.finding,
    claim,
    published: { manifest, address, strength },
  };
}

const once = <T>(all: readonly T[]): readonly T[] => [
  ...new Map(all.map((one) => [JSON.stringify(one), one])).values(),
];

// ---- a determination, whoever asks ----

/** A determination as this case can state it, by the whole record's read, before it is asked whether the call may be
 *  given it: the act as it is told, and each rule of it that the case has, with `held` cut to these. */
export type Determined = {
  readonly held: DeterminationHeld;
  readonly act: Act;
  readonly apart: ActApart;
  readonly rules: readonly Ruled[];
};
/** A rule of a determination, by which two are known to be the same. */
export const ruleKey = ({ determination, norm, portion }: RuleOf): string =>
  JSON.stringify([determination, norm, portion]);
type Act = CaseDetermination["act"];
type Listed = Parameters<typeof ruled>[5];

/** What becomes of a determination in a case: it is stated; it can't be told (`unread`); no rule of it is the case's
 *  (`without_rule`); or nothing held shows its act any more (`act_unshown`), and no case states it. */
export type Made = Determined | "unread" | "without_rule" | "act_unshown";
export const isMade = (made: Made): made is Determined => typeof made === "object";
/** The determinations of one case, each worked out once for one answer, with the rules alone that are the case's. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export class Determining {
  readonly #state: State;
  readonly #project: Id<string>;
  readonly #can: CarriedInCase;
  readonly #chosen: ReadonlySet<string>;
  readonly #known = new Map<string, Made>();
  readonly #listed: Listed | undefined;
  /** `listed`: under which digest each document would stand in the case, where it isn't asked how it does. */
  constructor(state: State, project: Id<string>, can: CarriedInCase, chosen: readonly RuleOf[], listed?: Listed) {
    this.#project = project;
    this.#listed = listed;
    this.#state = state;
    this.#can = can;
    this.#chosen = new Set(chosen.map(ruleKey));
  }
  /** Whether the case has that rule of a determination. */
  hasRule = ({ determination, norm, portion }: Omit<RuleOf, "norm"> & { readonly norm: string | null }): boolean =>
    this.#chosen.has(JSON.stringify([determination, norm, portion]));
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  of(id: Id<string>): Made {
    const known = this.#known.get(id);
    if (known !== undefined) return known;
    const made = this.#made(id);
    this.#known.set(id, made);
    return made;
  }
  #made(id: Id<string>): Made {
    const [state, can] = [this.#state, this.#can];
    const { entities, whole } = state.given;
    const read = heldFor(state, this.#project, id);
    if (read === null) return "unread";
    const norms = read.norms.filter(({ norm, portion }) =>
      this.#chosen.has(ruleKey({ determination: id, norm, portion })),
    );
    if (norms.length === 0) return "without_rule";
    if (actShownBy(state, read).length === 0) return "act_unshown";
    const held = { ...read, norms };
    const office = entityOf(entities, whole(), held.act.office);
    if (!office.ok) return "unread";
    const each = held.norms.map((norm) => asking(state, held, norm, can));
    const goes = (document: Id<string>) => each.map(({ of }) => can.mayGo(document, of)).includes(true);
    const { told, apart } = actTold(state, held, can, goes, each);
    const { label } = office.value;
    // The office judged is told always, in the data by the same name as in words.
    const named = { ...told.named, office: { ...told.named.office, name: label } };
    const act: Act = { ...told, named, office: label };
    const rules = each.flatMap((one) => ruled(state, held, one, can, act, this.#listed) ?? []);
    return rules.length === 0 ? "without_rule" : { held, act, apart, rules };
  }
}
/** How a rule of it reads in this case, `null` where none is stated. */
export const readsIn = (
  made: Determined,
  { norm, portion }: { readonly norm: string | null; readonly portion: string | null },
) => made.rules.find(({ of }) => of.norm === norm && of.portion === portion) ?? null;

/** Whether something of a determination that a case would state is held and kept from the call: its project's thinking,
 *  the event, a finding, a norm by its name, of those given; beside a norm without a list, what shows a row; or the cause, with what
 *  shows it: by `rules`, as far as the case states them, else all of it. What an outcome was worked out from isn't asked of here: of that the case says the same to everybody. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function isPartKept(
  state: State,
  ctx: CallContext,
  held: DeterminationHeld,
  rules: readonly Ruled[] | null = null,
): boolean {
  const { norms } = held;
  const isRowed = ({ rule }: Ruled) => "none" in rule && !isUntold(rule.none) && rule.words !== null;
  const beside = rules?.filter(isRowed).map(({ norm }) => norm) ?? norms.filter(({ shows }) => "none" in shows);
  const isCaused = rules?.some(({ reads }) => reads === "not_followed") ?? true;
  return isKeptOf(state, ctx, held, beside, isCaused);
}
/** The same of a determination by what a prepared case has of it. */
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
export function isHadKept(state: State, ctx: CallContext, held: DeterminationHeld, had: RulesHad): boolean {
  const { determination } = held;
  const isAmong = (all: readonly RuleOf[]) => {
    const keys = new Set(all.map(ruleKey));
    return ({ norm, portion }: NormShown) => keys.has(ruleKey({ determination, norm, portion }));
  };
  const norms = held.norms.filter(isAmong(had.rules));
  return isKeptOf(state, ctx, { ...held, norms }, norms.filter(isAmong(had.rows)), had.causes.includes(determination));
}
function isKeptOf(
  state: State,
  ctx: CallContext,
  { determination, project, act, rests, norms, cause }: DeterminationHeld,
  beside: readonly NormShown[],
  isCaused: boolean,
): boolean {
  // Who never knew the act by that event waits always, whatever attests it now or did: what the case would say, or that it
  // says nothing any more, would tell of a paper. Where a call knew it and sees it no more, the case has it only by what all
  // of the project see, which is asked of below.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  if (isActUnknown(state, ctx, determination)) return true;
  const rows = beside.flatMap((one) => one.rows);
  const things = [
    act.event,
    ...rests.map((on) => (on.from === "accepted" ? on.finding.imported : on.finding)),
    ...norms.map(({ norm }) => norm),
    ...rows.flatMap(({ requires, did }) => [
      requires.document,
      did !== null && isPiece(did) ? did.piece.document : null,
    ]),
    ...(isCaused ? (cause?.shownBy ?? []) : []).map(thingOf),
  ];
  if (isKeptFrom(state, ctx, project, things)) return true;
  const counted = rows.flatMap(({ did }) => (did === null || isPiece(did) ? [] : [did.calculation]));
  const isSeen = (by: CallContext, id: Id<"CALC">): boolean => {
    const read = calculationForCase(state.given.analysis, by, id);
    return read.ok || read.code !== "calculation_unknown";
  };
  return counted.some((one) => !isSeen(ctx, one) && isSeen(state.given.whole(), one));
}

// ---- in the form of a case ----

/** A row beside a rule without an outcome: the piece of the rule in its own words, while the case may give them; and
 *  what was done, by what is held of it. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
function rowsStated(
  state: State,
  stated: StatedInCase,
  { norm, rule }: Ruled,
  held: DeterminationHeld,
  act: Act,
): readonly RuleRow[] {
  if (!("none" in rule) || isUntold(rule.none) || rule.words === null) return [];
  const spaced = (words: string) => words.replace(/\s+/g, " ").trim();
  const words = spaced(rule.words);
  const rows = norm.rows.flatMap(({ requires, did }): readonly RuleRow[] => {
    if (!isHeld(state, requires.document)) return [];
    const asks = pieceHeld(state, requires)?.text.words ?? null;
    if (asks === null || spaced(asks) === "" || !words.includes(spaced(asks))) return [];
    return [{ requires: asks, did: did === null ? null : doneStated(state, stated, did) }];
  });
  if (rows.length > 0) return once(rows);
  const shownBy = once(stated.shownBy(actShownBy(state, held).map((piece) => ({ piece }))));
  return [{ requires: rule.words, did: { says: act.what, shownBy } }];
}
function doneStated(
  state: State,
  stated: StatedInCase,
  did: NonNullable<NormShown["rows"][number]["did"]>,
): SaidAndShown | null {
  if (isPiece(did) && !isHeld(state, did.piece.document)) return null;
  const shownBy = once(stated.shownBy([isPiece(did) ? { piece: did.piece } : { calculation: did.calculation }]));
  const words = isPiece(did) ? DONE : COMPUTED;
  return { says: shownBy.some((one) => !("notCarried" in one)) ? words.shown : words.notCarried, shownBy };
}

/** The cause, which a case states where a rule was not followed in it, the member's words are held, and something that the
 *  case carries shows it; else why it reads as not established: nothing held shows it any more (`gone`), or the case
 *  carries nothing that does (`not_shown`); `null` where there is nothing to say of it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
function causeStated(state: State, stated: StatedInCase, { cause }: DeterminationHeld, rules: readonly CaseRule[]) {
  if (cause === null || cause.says.words === null || !statesNotFollowed(rules)) return null;
  const held = stillHeld(state, cause.shownBy);
  if (held.length === 0) return "gone";
  const shownBy = once(stated.shownBy(held));
  return shownBy.some((one) => !("notCarried" in one)) ? { says: cause.says.words, shownBy } : "not_shown";
}

export type DeterminationStated = {
  readonly made: CaseDetermination & { readonly rules: readonly CaseRule[] };
  readonly cause: "gone" | "not_shown" | "stated" | null;
};
/** States a determination that stands; or says that something of it can't be told now. */
// canon:16nmcn — Determination
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export function determinationStated(
  state: State,
  stated: StatedInCase,
  { held, act, rules: all }: Determined,
  works: ReadonlyMap<string, Work>,
): DeterminationStated | "unread" {
  const rests = held.rests.map((on) => restStated(state, stated, works, on));
  if (rests.includes(null)) return "unread";
  const rules = all.map((one): CaseRule => ({ ...one.rule, rows: rowsStated(state, stated, one, held, act) }));
  const cause = causeStated(state, stated, held, rules);
  const isStated = cause !== null && typeof cause !== "string";
  return {
    made: {
      determination: held.determination,
      act,
      rests: once(rests as readonly DeterminedOn[]),
      norms: [],
      rules,
      cause: isStated ? cause : "not_established",
      effect: null,
      by: stated.credit(held.by),
      at: stated.moment(held.at),
    },
    cause: isStated ? "stated" : cause,
  };
}
