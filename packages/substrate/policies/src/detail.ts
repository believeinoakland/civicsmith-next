// Policies' judgments of the detail the core holds for its kinds: a policy's own detail (its family read from the
// citation, the source of its force, its owner and its target), a provision's force, and where a commitment's text came
// from. Each answers the detail to hold, normalized, or refuses with one of policies' detail codes, which the core
// carries as `detail_refused`.
import { type Figure, figureReading } from "@civicsmith/found-calc";
import { instrumentKey, type Passage, passageWithin } from "@civicsmith/found-passages";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type CitedPassage, type DocumentId, type EntityKind, entityOf } from "@civicsmith/substrate-entities";
import {
  type Comparator,
  type DeclarationJudged,
  type DetailPart,
  type DetailValidators,
  type ForceJudged,
  type Issuer,
  namedDetail,
  type Target,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import {
  asSegment,
  CRITERIA_MAX,
  FAMILY_FIELD_MAX,
  isObject,
  keysAre,
  memberText,
  passage,
  WORDS_MAX,
} from "./shapes.ts";
import { PoliciesState } from "./state.ts";

type Judged<T> = Outcome<T, C.PoliciesDetailCode>;

/** A refusal in the form the core carries a layer's code. */
const foreign = (outcome: {
  readonly ok: false;
  readonly code: C.PoliciesDetailCode;
}): Outcome<never, ForeignCode> => ({
  ok: false,
  code: outcome.code as string as ForeignCode,
});

export const POLICY_KINDS = ["policy", "commitment"] as const;

/** Whether a kind is one of policies'. */
export const isPolicyKind = (kind: string): boolean => (POLICY_KINDS as readonly string[]).includes(kind);

// ---- passages a detail names ----

/** A passage of a detail, held as `readExtent` reads it, that the caller may see; `null` otherwise. */
function seenPassage(state: PoliciesState, ctx: CallContext, value: unknown): CitedPassage | null {
  const read = passage(value);
  return read !== null && state.sight(ctx, read.document) ? read : null;
}

/** A passage of a detail that lies within the norm's held text; `null` otherwise. */
function textPassage(
  state: PoliciesState,
  ctx: CallContext,
  value: unknown,
  text: readonly CitedPassage[],
): CitedPassage | null {
  const read = seenPassage(state, ctx, value);
  return read !== null && passageWithin(read as unknown as Passage, text as unknown as Passage[]) ? read : null;
}

/** An entity the caller may read, by its id from outside, with its kind; `null` otherwise. */
function heldEntity(state: PoliciesState, ctx: CallContext, value: unknown) {
  const read = entityOf(state.entities, ctx, value);
  return read.ok ? read.value : null;
}

// ---- the family ----

/** The family the profiles' series read the citation as: the issuer's, the series' and the number's segments of the
 *  instrument key `found/passages` composes for a source in a series; `null` where the citation reads as no series. */
// canon:rdrym3 — A policy is held in its family, its series with issuer and number, provision by provision
export function familyRead(state: PoliciesState, citation: string): C.Family | null {
  const composed = instrumentKey(state.jurisdiction(), citation);
  if (!composed.ok) return null;
  const segments = composed.key.split("/");
  // `/eli/<jurisdiction>/<issuer>/<series>/<number>`: six parts, the first empty, only for a source in a series.
  if (segments.length !== 6) return null;
  const [, , , issuer, series, number] = segments;
  if (issuer === undefined || series === undefined || number === undefined) return null;
  return { series, issuer, number };
}

/** A family as given, in key segments, or `null` where it is not one. */
function familyGiven(value: unknown): C.Family | null {
  if (!isObject(value) || !keysAre(value, ["series", "issuer", "number"])) return null;
  const series = memberText(value.series, FAMILY_FIELD_MAX);
  const issuer = memberText(value.issuer, FAMILY_FIELD_MAX);
  const number = memberText(value.number, FAMILY_FIELD_MAX);
  if (series === null || issuer === null || number === null) return null;
  return { series: asSegment(series), issuer: asSegment(issuer), number: asSegment(number) };
}

/** The family to hold: the one the citation reads as, a declared one only where it is that one. */
// canon:rdrym3 — A policy is held in its family, its series with issuer and number, provision by provision
function family(state: PoliciesState, citation: string, given: unknown): Judged<C.Family | null> {
  const read = familyRead(state, citation);
  if (given === null) return accept(read);
  const declared = familyGiven(given);
  if (declared === null) return refuse("detail_malformed");
  if (
    read === null ||
    read.series !== declared.series ||
    read.issuer !== declared.issuer ||
    read.number !== declared.number
  )
    return refuse("family_mismatched");
  return accept(read);
}

// ---- the source of force, the owner, the target ----

const FORCE_SOURCES = ["delegation", "resolution", "oversight_approval", "court_order", "contract"] as const;

/** The source of a policy's force, citing a passage of its own text; a contract named by its entity, of kind
 *  contract. */
// canon:06pbe4 — Where a policy's force comes from is recorded and cited
// canon:n9nhe6 — A contract is not a norm; it is held in its own dimension
function forceSource(
  state: PoliciesState,
  ctx: CallContext,
  value: unknown,
  text: readonly CitedPassage[],
): Judged<C.ForceSource | null> {
  if (value === null) return accept(null);
  const malformed = refuse("force_source_malformed");
  if (!isObject(value) || typeof value.source !== "string") return malformed;
  if (!(FORCE_SOURCES as readonly string[]).includes(value.source)) return malformed;
  const cites = textPassage(state, ctx, value.cites, text);
  if (cites === null) return malformed;
  if (value.source === "contract") {
    if (!keysAre(value, ["source", "contract", "cites"])) return malformed;
    const contract = heldEntity(state, ctx, value.contract);
    if (contract === null || contract.kind !== "contract") return malformed;
    return accept({ source: "contract", contract: contract.id, cites });
  }
  if (!keysAre(value, ["source", "cites"])) return malformed;
  return accept({ source: value.source as Exclude<C.ForceSource["source"], "contract">, cites });
}

/** An owner: a registered entity the caller may read, or a name as written. */
// canon:2kvt3h — A policy is always shown with its owner
function owner(state: PoliciesState, ctx: CallContext, value: unknown): Judged<Issuer | null> {
  if (value === null) return accept(null);
  if (isObject(value) && keysAre(value, ["entity"])) {
    const held = heldEntity(state, ctx, value.entity);
    return held === null ? refuse("owner_unknown") : accept({ entity: held.id });
  }
  if (isObject(value) && keysAre(value, ["name"])) {
    const name = memberText(value.name, WORDS_MAX);
    return name === null ? refuse("detail_malformed") : accept({ name });
  }
  return refuse("detail_malformed");
}

const COMPARATORS: readonly Comparator[] = ["at_least", "at_most", "within"];

/** Words with the passage of the norm's text that states them, or `null`. */
function cited(
  state: PoliciesState,
  ctx: CallContext,
  value: unknown,
  text: readonly CitedPassage[],
): { readonly words: string; readonly cites: CitedPassage } | null {
  if (!isObject(value) || !keysAre(value, ["words", "cites"])) return null;
  const words = memberText(value.words, WORDS_MAX);
  const cites = textPassage(state, ctx, value.cites, text);
  return words === null || cites === null ? null : { words, cites };
}

/** A target: its metric, threshold and period each cited in the norm's own text, the threshold a figure that
 *  `found/calc` reads (a range for `within`, a single figure otherwise), and the body's own definition of the metric
 *  as a passage of the norm's text, or "no definition stated". Never whether it was met. */
// canon:vnbvjn — A body's own measurable target is a policy, a commitment, carrying its metric, threshold and period
// canon:re06jy — A target is a norm with a metric, a threshold, a period and the body's own definition of the metric
// canon:xxjdjy — Whether a target was met is a calculation, and the norm holds the target and never computes it
function target(
  state: PoliciesState,
  ctx: CallContext,
  value: unknown,
  text: readonly CitedPassage[],
): Judged<Target | null> {
  if (value === null) return accept(null);
  const malformed = refuse("target_malformed");
  if (!isObject(value) || !keysAre(value, ["metric", "threshold", "period", "definition"])) return malformed;
  const metric = cited(state, ctx, value.metric, text);
  const period = cited(state, ctx, value.period, text);
  if (metric === null || period === null) return malformed;
  const threshold = value.threshold;
  if (!isObject(threshold) || !keysAre(threshold, ["comparator", "figure", "cites"])) return malformed;
  const comparator = threshold.comparator as Comparator;
  if (!COMPARATORS.includes(comparator)) return malformed;
  if (!isObject(threshold.figure)) return malformed;
  const figure = threshold.figure as unknown as Figure;
  const reading = figureReading(figure);
  if (!reading.ok) return malformed;
  if ((figure.precision === "range") !== (comparator === "within")) return malformed;
  const thresholdCites = textPassage(state, ctx, threshold.cites, text);
  if (thresholdCites === null) return malformed;
  const definition = value.definition;
  let held: Target["definition"];
  if (isObject(definition) && keysAre(definition, ["stated"]) && definition.stated === false) held = { stated: false };
  else if (isObject(definition) && keysAre(definition, ["cites"])) {
    // Within the held text, so the core's rule on confidential material, applied to the text, covers it.
    // canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
    const cites = textPassage(state, ctx, definition.cites, text);
    if (cites === null) return malformed;
    held = { cites };
  } else return malformed;
  return accept({
    metric,
    threshold: { comparator, figure: threshold.figure as Target["threshold"]["figure"], cites: thresholdCites },
    period,
    definition: held,
  });
}

// ---- where a commitment's text came from ----

const ORIGINS: readonly (C.TextOrigin & string)[] = ["body", "team_sending", "member_account"];

/** Where a document came from, as the two checks answer it: the team's own sending or a member's account where either
 *  check says so; an answer that is not an origin is read as the check's own name, so a faulty check refuses rather
 *  than admits. */
function originOf(state: PoliciesState, ctx: CallContext, document: DocumentId): C.TextOrigin {
  let found: C.TextOrigin = null;
  for (const [name, check] of state.checks) {
    const answer: unknown = check(ctx, document);
    const origin = ORIGINS.find((one) => one === answer) ?? (answer === null ? null : name);
    if (origin === "member_account") return "member_account";
    if (origin === "team_sending") found = "team_sending";
  }
  return found;
}

/** A commitment's text judged against the two checks: refused where every passage lies in a member's account or the
 *  team's own sending (`heard_only` where every one is a member's account, `own_sending_only` otherwise), and every
 *  commitment refused while either check is unregistered. A commitment held cited is judged by the passage that cites
 *  it, its only text; one not found has no text to judge. */
// canon:fdzy70 — An official's spoken commitment becomes a norm only once the body confirms it in writing or states it publicly
// canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
// canon:xjcen7 — The team's own confirming letter is not the body's confirmation
function commitmentText(state: PoliciesState, ctx: CallContext, judged: DeclarationJudged): Judged<true> {
  if (!state.checks.has("team_sending") || !state.checks.has("member_account")) return refuse("text_origin_unreadable");
  const text = judged.held === "cited" ? (judged.citedBy === null ? [] : [judged.citedBy]) : textOf(judged);
  if (text.length === 0) return accept(true);
  const origins = [...new Set(text.map((one) => one.document))].map((document) => originOf(state, ctx, document));
  if (origins.every((one) => one === "member_account")) return refuse("heard_only");
  if (origins.every((one) => one === "member_account" || one === "team_sending")) return refuse("own_sending_only");
  return accept(true);
}

// ---- the validators the core is given ----

/** The text of the declaration judged, its passages as the core gives them. */
const textOf = (judged: DeclarationJudged): readonly CitedPassage[] => judged.text;

const FIELDS = ["family", "forceSource", "owner", "target"] as const;

/** Judges a policy's or a commitment's declaration and answers its detail to hold. A detail of `null` holds the family
 *  read and nothing else; any other holds all four fields. */
export function judgeDeclaration(
  state: PoliciesState,
  ctx: CallContext,
  judged: DeclarationJudged,
): Judged<C.PolicyDetail> {
  state.serve();
  if (judged.kind === "commitment") {
    const origin = commitmentText(state, ctx, judged);
    if (!origin.ok) return origin;
  }
  const given = judged.detail === null ? { family: null, forceSource: null, owner: null, target: null } : judged.detail;
  if (!isObject(given) || !keysAre(given, FIELDS)) return refuse("detail_malformed");
  const fam = family(state, judged.citation, given.family);
  if (!fam.ok) return fam;
  const source = forceSource(state, ctx, given.forceSource, textOf(judged));
  if (!source.ok) return source;
  const own = owner(state, ctx, given.owner);
  if (!own.ok) return own;
  const aim = target(state, ctx, given.target, textOf(judged));
  if (!aim.ok) return aim;
  return accept({ family: fam.value, forceSource: source.value, owner: own.value, target: aim.value });
}

/** The kinds of entity that may hold a discretion: an office, a body or an institution. */
// canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
const HOLDER_KINDS: readonly EntityKind[] = ["office", "body", "institution"];

/** Judges a provision's force: mandatory, holding no detail, or discretionary, naming the office, body or institution
 *  that holds the discretion and its criteria as passages of the provision's own words the caller may see, or "no
 *  criteria stated". */
// canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
export function judgeProvision(
  state: PoliciesState,
  ctx: CallContext,
  judged: ForceJudged,
): Judged<C.DiscretionDetail | null> {
  state.serve();
  if (judged.force === "mandatory") return judged.detail === null ? accept(null) : refuse("detail_malformed");
  if (judged.force !== "discretionary") return refuse("force_not_a_policy_force");
  const given = judged.detail;
  if (!isObject(given) || !keysAre(given, ["criteria"], ["holder"])) return refuse("detail_malformed");
  const holder = given.holder === undefined || given.holder === null ? null : heldEntity(state, ctx, given.holder);
  if (holder === null || !HOLDER_KINDS.includes(holder.kind)) return refuse("holder_missing");
  const criteria = given.criteria;
  let held: C.DiscretionDetail["criteria"];
  if (isObject(criteria) && keysAre(criteria, ["stated"]) && criteria.stated === false) held = { stated: false };
  else if (Array.isArray(criteria) && criteria.length > 0 && criteria.length <= CRITERIA_MAX) {
    const read: CitedPassage[] = [];
    for (const one of criteria) {
      const seen = textPassage(state, ctx, one, [judged.provision]);
      if (seen === null) return refuse("detail_malformed");
      read.push(seen);
    }
    held = read;
  } else return refuse("detail_malformed");
  return accept({ holder: holder.id, criteria: held });
}

/** The parts of a policy's detail that name passages: its force source, and its target as one part, which is held
 *  or withheld whole. */
function policyNames(detail: C.PolicyDetail): DetailPart[] {
  const names: DetailPart[] = [];
  if (detail.forceSource !== null) names.push({ at: ["forceSource"], rests: [detail.forceSource.cites] });
  const aim = detail.target;
  if (aim !== null) {
    const rests = [aim.metric.cites, aim.threshold.cites, aim.period.cites];
    if ("cites" in aim.definition) rests.push(aim.definition.cites);
    names.push({ at: ["target"], rests, target: true });
  }
  return names;
}

/** The parts of a discretion's detail that name passages: each criterion. */
const discretionNames = (detail: C.DiscretionDetail | null): DetailPart[] =>
  detail === null || !Array.isArray(detail.criteria)
    ? []
    : (detail.criteria as readonly CitedPassage[]).map((one, n) => ({ at: ["criteria", n], rests: [one] }));

/** The validators the core is given: each judgment, naming the passages its detail holds so the core keeps them to
 *  the norm's sight, its refusal in the form the core carries a layer's code. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const validators = (state: PoliciesState): DetailValidators => ({
  norm: (ctx, judged) => {
    const out = judgeDeclaration(state, ctx, judged);
    return out.ok ? accept(namedDetail(out.value as unknown as JsonValue, policyNames(out.value))) : foreign(out);
  },
  force: (ctx, judged) => {
    const out = judgeProvision(state, ctx, judged);
    return out.ok ? accept(namedDetail(out.value as unknown as JsonValue, discretionNames(out.value))) : foreign(out);
  },
});

export function judgeDetail(
  policies: C.Policies,
  ctx: CallContext,
  judged: DeclarationJudged,
): Outcome<C.PolicyDetail, C.PoliciesDetailCode | C.NotAPolicy> {
  if (!isPolicyKind(judged.kind)) return refuse("not_a_policy");
  return judgeDeclaration(PoliciesState.of(policies), ctx, judged);
}

export function judgeForce(
  policies: C.Policies,
  ctx: CallContext,
  judged: ForceJudged,
): Outcome<C.DiscretionDetail | null, C.PoliciesDetailCode | C.NotAPolicy> {
  if (!isPolicyKind(judged.kind)) return refuse("not_a_policy");
  return judgeProvision(PoliciesState.of(policies), ctx, judged);
}

/** A held detail read back as a policy's detail; the core holds what `judgeDeclaration` answered. */
export function detailOf(held: JsonValue): C.PolicyDetail {
  if (!isObject(held)) return { family: null, forceSource: null, owner: null, target: null };
  return held as unknown as C.PolicyDetail;
}
