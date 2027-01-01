// Standards' judgments of the detail the core holds for it: a standard's own detail, a clause's force, an
// incorporation's edition and a body's adoption. Each answers the detail to hold, normalized, or refuses with one of
// standards' codes, which the core carries as `detail_refused`'s detail. Pure but for the core's portion read.
import { figureReading } from "@civicsmith/found-calc";
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import {
  type AdoptionJudged,
  type DeclarationJudged,
  type DetailPart,
  type DetailValidators,
  type Force,
  type ForceJudged,
  type NamedDetail,
  type Norm,
  namedDetail,
  portionOf,
  type Relation,
  type Target,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { DESIGNATION_MAX, EDITION_MAX } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { dayNumber, isObject, keysAre, passageIn, trimmedText } from "./shapes.ts";
import type { StandardsState } from "./state.ts";

type Judged = Outcome<JsonValue, ForeignCode>;

const refused = (code: C.StandardsDetailCode): Judged => refuse(code as unknown as ForeignCode);
const held = <T>(value: T): Judged => accept(value as unknown as JsonValue);

// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
const ACCESS: readonly C.Access[] = ["free", "reading_room", "paywalled", null];

// canon:9qgwr6 — A clause's force is requires, recommends or allows, read from the text and cited
const CLAUSE_FORCES: readonly Force[] = ["requires", "recommends", "allows"];

// canon:4w31cw — An adoption records who adopted which edition, by what act, from when, with which local amendments, and in which mode
const MODES: readonly C.AdoptionMode[] = ["by_reference", "voluntary", "by_accreditation"];

/** The most characters a target's words (its metric or its period as the standard words them) hold. */
const WORDS_MAX = 500;

/** The most local amendments one adoption names. */
export const AMENDMENTS_MAX = 200;

/** Whether a standard's text, held as its detail says, is kept inside the team: its access is reading room or
 *  paywalled. `null` where its access isn't recorded. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
export function keptInTeam(detail: JsonValue): boolean | null {
  if (!isObject(detail)) return false;
  if (detail.access === null) return null;
  return detail.access === "reading_room" || detail.access === "paywalled";
}

/** Whether two norms are editions of one standard: both standards, held under one designation. */
// canon:4xfetv — A standard is held at its edition, with its designation as its issuer writes it, and an edition is never defaulted
export function areEditions(one: Norm, other: Norm): boolean {
  const [own, its] = [one, other].map(({ kind, detail }) =>
    kind === "standard" && isObject(detail) && typeof detail.designation === "string" ? detail.designation : null,
  );
  return own !== null && own === its;
}

/** A detail as an object, `null` read as one holding nothing; `null` where it is neither or names a key beyond those
 *  given. */
function fields(detail: JsonValue, keys: readonly string[]): { readonly [key: string]: unknown } | null {
  if (detail === null) return {};
  if (!isObject(detail) || !keysAre(detail, [], keys)) return null;
  return detail;
}

/** An edition as written, trimmed, or `null` where none is given or it is past its limit. */
const editionOf = (value: unknown): string | null => trimmedText(value, EDITION_MAX);

/** A target set by the standard's issuer, its every passage within the standard's held text; or `null` where it is
 *  malformed. Whether it was met is never computed here. */
// canon:javr9r — A target set by another, such as an accreditor's or a code's, stays with that standard
// canon:re06jy — A target is a norm with a metric, a threshold, a period and the body's own definition of the metric
// canon:xxjdjy — Whether a target was met is a calculation, and the norm holds the target and never computes it
function targetOf(value: unknown, text: readonly CitedPassage[]): Target | null {
  if (!isObject(value) || !keysAre(value, ["metric", "threshold", "period", "definition"])) return null;
  const worded = (part: unknown) => {
    if (!isObject(part) || !keysAre(part, ["words", "cites"])) return null;
    const words = trimmedText(part.words, WORDS_MAX);
    const cites = passageIn(part.cites, text);
    return words === null || cites === null ? null : { words, cites };
  };
  const metric = worded(value.metric);
  const period = worded(value.period);
  const threshold = value.threshold;
  if (metric === null || period === null || !isObject(threshold)) return null;
  if (!keysAre(threshold, ["comparator", "figure", "cites"])) return null;
  const comparator = threshold.comparator;
  if (comparator !== "at_least" && comparator !== "at_most" && comparator !== "within") return null;
  const figure = threshold.figure;
  if (!isObject(figure) || !figureReading(figure as never).ok) return null;
  // "Within" names a range, and only a range: "at least" or "at most" a range has no one threshold.
  if ((comparator === "within") !== (figure.precision === "range")) return null;
  const thresholdCites = passageIn(threshold.cites, text);
  if (thresholdCites === null) return null;
  const definition = value.definition;
  let defined: Target["definition"];
  if (isObject(definition) && keysAre(definition, ["stated"]) && definition.stated === false)
    defined = { stated: false };
  else if (isObject(definition) && keysAre(definition, ["cites"])) {
    const cites = passageIn(definition.cites, text);
    if (cites === null) return null;
    defined = { cites };
  } else return null;
  return {
    metric,
    threshold: { comparator, figure: figure as Target["threshold"]["figure"], cites: thresholdCites },
    period,
    definition: defined,
  };
}

/** A standard's own detail: its designation as its issuer writes it, its edition (never defaulted), the edition's date
 *  with the passage of its text that states it, its access, and a target its issuer set. Every passage it names lies
 *  within the standard's held text, so a standard held cited or not found names none. */
// canon:4xfetv — A standard is held at its edition, with its designation as its issuer writes it, and an edition is never defaulted
// canon:b0cqe7 — Edition, citation, adoption and access are held whatever is held of the text
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
export function judgeStandard(
  _ctx: CallContext,
  judged: DeclarationJudged,
): Outcome<JsonValue | NamedDetail, ForeignCode> {
  const given = fields(judged.detail, ["designation", "edition", "editionDate", "access", "target"]);
  if (given === null) return refused("detail_malformed");
  const designation = trimmedText(given.designation, DESIGNATION_MAX);
  if (designation === null) return refused("designation_malformed");
  const edition = editionOf(given.edition);
  if (edition === null) return refused("edition_missing");
  const dated = given.editionDate ?? null;
  let editionDate: C.StandardDetail["editionDate"] = null;
  if (dated !== null) {
    if (!isObject(dated) || !keysAre(dated, ["date", "cites"]) || dayNumber(dated.date) === null)
      return refused("edition_date_malformed");
    const cites = passageIn(dated.cites, judged.text);
    if (cites === null) return refused("edition_date_malformed");
    editionDate = { date: dated.date as string, cites };
  }
  const access = (given.access ?? null) as C.Access;
  if (!ACCESS.includes(access)) return refused("access_unknown");
  let target: Target | null = null;
  if ((given.target ?? null) !== null) {
    target = targetOf(given.target, judged.text);
    if (target === null) return refused("target_malformed");
  }
  const detail: C.StandardDetail = { designation, edition, editionDate, access, target };
  return accept(namedDetail(detail as unknown as JsonValue, standardNames(detail)));
}

/** The parts of a standard's detail that name passages, each held or withheld whole: its edition's date, and its
 *  target. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:p80hn5 — A fact from a public document follows that document's visibility
function standardNames(detail: C.StandardDetail): DetailPart[] {
  const names: DetailPart[] = [];
  if (detail.editionDate !== null) names.push({ at: ["editionDate"], rests: [detail.editionDate.cites] });
  const aim = detail.target;
  if (aim !== null) {
    const rests = [aim.metric.cites, aim.threshold.cites, aim.period.cites];
    if ("cites" in aim.definition) rests.push(aim.definition.cites);
    names.push({ at: ["target"], rests, target: true });
  }
  return names;
}

/** A clause's force: requires, recommends or allows; a standard's force carries no detail of its own. */
// canon:9qgwr6 — A clause's force is requires, recommends or allows, read from the text and cited
export function judgeForce(_ctx: CallContext, judged: ForceJudged): Judged {
  if (!CLAUSE_FORCES.includes(judged.force)) return refused("force_not_a_clause_force");
  if (judged.detail !== null) return refused("detail_malformed");
  return held(null);
}

/** An incorporation's detail: the edition incorporated, which must be the incorporated standard's own, and whether the law
 *  takes in the whole of it, unchanged, which is never taken for granted. */
// canon:qbpx3e — Incorporation is a referential relation from a law to a standard carrying the edition, and one with no edition is refused
export function judgeIncorporation(
  _ctx: CallContext,
  judged: { readonly to: { readonly detail: JsonValue }; readonly detail: JsonValue },
): Judged {
  if (judged.detail === null) return refused("incorporation_without_edition");
  const given = fields(judged.detail, ["edition", "whole"]);
  if (given === null) return refused("detail_malformed");
  const edition = editionOf(given.edition);
  if (edition === null) return refused("incorporation_without_edition");
  if (!isObject(judged.to.detail) || judged.to.detail.edition !== edition) return refused("edition_mismatched");
  if (typeof given.whole !== "boolean") return refused("detail_malformed");
  return held({ edition, whole: given.whole });
}

/** Whether a relation by which a law takes in a standard, and that names no part of it, says that it takes in the whole. */
export const takesWhole = ({ detail }: Relation): boolean => isObject(detail) && detail.whole === true;

/** Whether an adoption's detail names local amendments, by which some clauses hold otherwise than the edition has them. */
// canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
export const isAmended = (detail: JsonValue): boolean =>
  isObject(detail) && Array.isArray(detail.localAmendments) && detail.localAmendments.length > 0;

/** Whether an event given as the adopting act is a contract's signing. */
// canon:kxdy96 — A contract's signing is not an adopting act, and a contract's commitment to a standard never puts it in force for the body
const isSigning = (act: AdoptionJudged["act"]): boolean =>
  "event" in act && act.eventKind === "signing" && act.concerns.includes("contract");

/** A body's adoption of a standard's edition: not by a contract's signing; the edition the standard's own; its local
 *  amendments portions the adopting act holds (an event holds none); and its mode. */
// canon:4w31cw — An adoption records who adopted which edition, by what act, from when, with which local amendments, and in which mode
// canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
// canon:kxdy96 — A contract's signing is not an adopting act, and a contract's commitment to a standard never puts it in force for the body
export function judgeAdoption(state: StandardsState, ctx: CallContext, judged: AdoptionJudged): Judged {
  if (isSigning(judged.act)) return refused("signing_not_adoption");
  const given = fields(judged.detail, ["edition", "localAmendments", "mode"]);
  if (given === null) return refused("detail_malformed");
  const edition = editionOf(given.edition);
  if (edition === null) return refused("edition_missing");
  const adopted = judged.adopted.detail;
  if (!isObject(adopted) || adopted.edition !== edition) return refused("edition_mismatched");
  const mode = given.mode as C.AdoptionMode;
  if (!MODES.includes(mode)) return refused("mode_unknown");
  const listed = given.localAmendments ?? [];
  if (!Array.isArray(listed) || listed.length > AMENDMENTS_MAX) return refused("detail_malformed");
  // The local amendments are a set: each portion held once, in the order first given.
  const localAmendments: PortionPath[] = [];
  for (const one of listed) {
    const path = parsePortionPath(one);
    if (!path.ok || !("norm" in judged.act)) return refused("amendment_not_in_act");
    if (localAmendments.includes(path.path)) continue;
    if (!portionOf(state.norms, ctx, judged.act.norm, path.path).ok) return refused("amendment_not_in_act");
    localAmendments.push(path.path);
  }
  const detail: C.AdoptionDetail = { edition, localAmendments, mode };
  return held(detail);
}

/** Standards' validators, as registered with the core. */
export function validators(state: StandardsState): DetailValidators {
  return {
    norm: judgeStandard,
    force: judgeForce,
    relation: judgeIncorporation,
    adoption: (ctx, judged) => judgeAdoption(state, ctx, judged),
  };
}
