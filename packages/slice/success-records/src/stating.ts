// One determination in the form a case states it: worked out by the whole record's read, so that it is the same whoever
// prepares the case, and asked apart of what the call may be given. It is made at once from what the record holds then,
// but for another team's work, which has to be waited for and is given.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CarriedInCase, StatedInCase } from "@civicsmith/slice-case-checks";
import {
  type CaseDetermination,
  type CaseRule,
  type DeterminedOn,
  type RuleRow,
  type SaidAndShown,
  statesNotFollowed,
} from "@civicsmith/slice-case-document";
import { contentNamed } from "@civicsmith/slice-content";
import {
  type DeterminationHeld,
  determinationOf,
  type NormShown,
  type RestsOnHeld,
} from "@civicsmith/slice-determinations";
import { acceptedFindings, acceptedWork, type ImportedFindingRef } from "@civicsmith/slice-import";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { findingAt } from "@civicsmith/slice-publication";
import { calculationForCase } from "@civicsmith/substrate-analysis";
import { entityOf } from "@civicsmith/substrate-entities";
import { actShownBy, actTold } from "./act-told.ts";
import { thingOf } from "./eyes.ts";
import { isHeld, isKeptFrom, stillHeld } from "./held.ts";
import { type Ruled, ruled } from "./ruling.ts";
import { COMPUTED, DONE, isPiece } from "./said.ts";
import type { State } from "./state.ts";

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
 *  given it: the act as it is told, and each rule. */
export type Determined = { readonly held: DeterminationHeld; readonly act: Act; readonly rules: readonly Ruled[] };
type Act = CaseDetermination["act"];

/** The determinations of one case, each worked out once for one answer. */
export class Determining {
  readonly #state: State;
  readonly #can: CarriedInCase;
  readonly #known = new Map<string, Determined | "unread" | null>();
  constructor(state: State, can: CarriedInCase) {
    this.#state = state;
    this.#can = can;
  }
  /** `null` for one whose act nothing held shows any more, which no case states; `unread` where it can't be told. */
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  of(id: Id<string>): Determined | "unread" | null {
    const known = this.#known.get(id);
    if (known !== undefined) return known;
    const made = this.#made(id);
    this.#known.set(id, made);
    return made;
  }
  #made(id: Id<string>): Determined | "unread" | null {
    const [state, can] = [this.#state, this.#can];
    const { determinations, entities, whole } = state.given;
    const read = determinationOf(determinations, whole(), id);
    if (!read.ok) return "unread";
    const held = read.value;
    if (actShownBy(state, held).length === 0) return null;
    const office = entityOf(entities, whole(), held.act.office);
    if (!office.ok) return "unread";
    const each = held.norms.map(({ norm, portion }) => ({ determination: held.determination, norm, portion }));
    const goes = (document: Id<string>) => each.map((of) => can.mayGo(document, of)).includes(true);
    const act: Act = { ...actTold(state, held, can, goes), office: office.value.label };
    const rules = held.norms.flatMap((norm) => ruled(state, held, norm, can, act) ?? []);
    // One whose every norm is gone has nothing to set the act beside.
    return rules.length === 0 ? null : { held, act, rules };
  }
}
/** How a rule of it reads in this case, `null` where none is stated. */
export const readsIn = (
  made: Determined,
  { norm, portion }: { readonly norm: string | null; readonly portion: string | null },
) => made.rules.find(({ of }) => of.norm === norm && of.portion === portion) ?? null;

/** Whether something of a determination that a case would state is held and kept from the call: its project's thinking,
 *  the event, a finding, a norm by its name; beside a norm without a list, what shows a row; or the cause, with what
 *  shows it: by `rules`, as far as the case states them, else all of it. What an outcome was worked out from isn't asked of here: of that the case says the same to everybody. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function isPartKept(
  state: State,
  ctx: CallContext,
  { project, act, rests, norms, cause }: DeterminationHeld,
  rules: readonly Ruled[] | null = null,
): boolean {
  const isRowed = ({ rule }: Ruled) => "none" in rule && rule.none !== "not_stated";
  const beside = rules?.filter(isRowed).map(({ norm }) => norm) ?? norms.filter(({ shows }) => "none" in shows);
  const rows = beside.flatMap((one) => one.rows);
  const isCaused = rules?.some(({ reads }) => reads === "not_followed") ?? true;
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
  if (!("none" in rule) || rule.none === "not_stated" || rule.words === null) return [];
  const { contents, whole } = state.given;
  const spaced = (words: string) => words.replace(/\s+/g, " ").trim();
  const words = spaced(rule.words);
  const rows = norm.rows.flatMap(({ requires, did }): readonly RuleRow[] => {
    if (!isHeld(state, requires.document)) return [];
    const [piece] = contentNamed(contents, whole(), [requires]);
    const asks = piece?.text.words ?? null;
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
