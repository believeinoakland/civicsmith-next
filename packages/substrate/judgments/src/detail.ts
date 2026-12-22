// Judgments' judgments of the detail the core holds for its kinds: a judgment's own detail (its form, the proceeding it
// was made in, its reporter citations and the agreement an order approves), a provision's force, and a relation's
// detail (a stay's end; nothing on any other treatment or on a link). Each answers the detail to hold, normalized, or
// refuses with one of judgments' detail codes, which the core carries as `detail_refused`. The passages a judgment's
// detail rests on are named to the core, which keeps them to the norm's sight; nothing here withholds one.
import { reporterFor } from "@civicsmith/found-court-citations";
import { type Passage, passageWithin } from "@civicsmith/found-passages";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type CitedPassage, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import {
  type DeclarationJudged,
  type DetailPart,
  type DetailValidators,
  type Force,
  type ForceJudged,
  type NamedDetail,
  namedDetail,
  type RelationEndJudged,
} from "@civicsmith/substrate-norms";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { JUDGMENT_FORMS, LINK_KINDS, REPORTERS_MAX } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { facetOf } from "./proceedings.ts";
import { calendarDate, isObject, keysAre, passage } from "./shapes.ts";
import type { JudgmentsState } from "./state.ts";

type Judged<T> = Outcome<T, C.JudgmentsDetailCode>;

/** A refusal in the form the core carries a layer's code. */
const foreign = (code: C.JudgmentsDetailCode): Outcome<never, ForeignCode> => ({
  ok: false,
  code: code as string as ForeignCode,
});

/** Whether a kind is one of judgments'. */
export const isJudgmentKind = (kind: string): kind is "court" | "agency" => kind === "court" || kind === "agency";

/** Whether a passage lies within the judgment's held text. */
const inText = (one: CitedPassage, text: readonly CitedPassage[]): boolean =>
  text.length > 0 && passageWithin(one as unknown as Passage, text as unknown as Passage[]);

// ---- the proceeding a judgment was made in ----

/** What the judgment was made in: a registered proceeding, whose forum must be the issuer where the issuer is a
 *  registered entity; a passage of its own text; or none, which only a court's judgment may name. */
// canon:ztny68 — A regulator's or agency's decision in a proceeding is a judgment, with the agency as its forum
// canon:dq009p — An agency's rules of general application are law or standards, not judgments
function madeIn(state: JudgmentsState, ctx: CallContext, judged: DeclarationJudged, value: unknown): Judged<C.MadeIn> {
  if (value === null) return judged.kind === "agency" ? refuse("proceeding_unstated") : accept(null);
  if (!isObject(value)) return refuse("detail_malformed");
  if (keysAre(value, ["proceeding"])) {
    const facet = typeof value.proceeding === "string" ? facetOf(state, ctx, value.proceeding) : null;
    if (facet === null) return refuse("proceeding_unknown");
    if ("entity" in judged.issuer && judged.issuer.entity !== facet.forum) return refuse("issuer_not_forum");
    return accept({ proceeding: facet.proceeding });
  }
  if (keysAre(value, ["statedBy"])) {
    const read = passage(value.statedBy);
    if (read === null || !inText(read, judged.text)) return refuse("passage_not_in_text");
    return accept({ statedBy: read });
  }
  return refuse("detail_malformed");
}

// ---- reporter citations ----

/** Whether `found/court-citations` holds the reporter with that edition: the edition's own spelling stands for it. */
// canon:dnz3wt — A court citation is "verified" only when a held capture the viewer may see states it
const reporterHeld = (reporter: string, edition: string): boolean =>
  (reporterFor(edition) ?? []).some((one) => one.reporter === reporter && one.edition === edition);

const positive = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) > 0;

/** The reporter citations given: at most `REPORTERS_MAX`, each a volume, a reporter and edition the data holds, a page,
 *  and the passage of the judgment's held text that states it or `null`; none given twice. */
// canon:dnz3wt — A court citation is "verified" only when a held capture the viewer may see states it
function reporters(value: unknown, text: readonly CitedPassage[]): Judged<readonly C.ReporterCitation[]> {
  if (!Array.isArray(value) || value.length > REPORTERS_MAX) return refuse("reporter_malformed");
  const held: C.ReporterCitation[] = [];
  for (const one of value as unknown[]) {
    if (!isObject(one) || !keysAre(one, ["volume", "reporter", "edition", "page", "statedBy"]))
      return refuse("reporter_malformed");
    const { volume, reporter, edition, page } = one;
    if (!positive(volume) || !positive(page) || typeof reporter !== "string" || typeof edition !== "string")
      return refuse("reporter_malformed");
    if (!reporterHeld(reporter, edition)) return refuse("reporter_malformed");
    if (held.some((x) => x.volume === volume && x.edition === edition && x.page === page))
      return refuse("reporter_malformed");
    let statedBy: CitedPassage | null = null;
    if (one.statedBy !== null) {
      statedBy = passage(one.statedBy);
      if (statedBy === null || !inText(statedBy, text)) return refuse("passage_not_in_text");
    }
    held.push({ volume, reporter, edition, page, statedBy });
  }
  return accept(held);
}

// ---- the agreement an order approves ----

/** The contract entity holding the agreement an order approves, or `null`. */
// canon:gkk30m — A consent decree is a court's order, so a judgment, and the agreement it approves may also be held as a contract
function approves(
  state: JudgmentsState,
  ctx: CallContext,
  form: C.JudgmentForm,
  value: unknown,
): Judged<EntityId | null> {
  if (value === null) return accept(null);
  const held = entityOf(state.given.entities, ctx, value);
  if (form !== "order" || !held.ok || held.value.kind !== "contract") return refuse("approves_refused");
  return accept(held.value.id);
}

// ---- the validators ----

const FIELDS = ["form", "madeIn", "reporters", "approves"] as const;

/** Judges a judgment's declaration and answers its detail to hold. */
// canon:ftvw91 — A judgment is held as a norm, with its text, its period, and passages cited to the paragraph
export function judgeDeclaration(
  state: JudgmentsState,
  ctx: CallContext,
  judged: DeclarationJudged,
): Judged<C.JudgmentDetail> {
  const given = judged.detail;
  if (!isObject(given) || !keysAre(given, FIELDS)) return refuse("detail_malformed");
  const form = given.form as C.JudgmentForm;
  if (!JUDGMENT_FORMS.includes(form)) return refuse("form_unknown");
  const made = madeIn(state, ctx, judged, given.madeIn);
  if (!made.ok) return made;
  const cited = reporters(given.reporters, judged.text);
  if (!cited.ok) return cited;
  const agreement = approves(state, ctx, form, given.approves);
  if (!agreement.ok) return agreement;
  return accept({ form, madeIn: made.value, reporters: cited.value, approves: agreement.value });
}

/** The parts of a judgment's detail that name passages: the passage it was made in, and each reporter citation's. */
function judgmentNames(detail: C.JudgmentDetail): DetailPart[] {
  const names: DetailPart[] = [];
  if (detail.madeIn !== null && "statedBy" in detail.madeIn)
    names.push({ at: ["madeIn"], rests: [detail.madeIn.statedBy] });
  detail.reporters.forEach((one, n) => {
    if (one.statedBy !== null) names.push({ at: ["reporters", n, "statedBy"], rests: [one.statedBy] });
  });
  return names;
}

/** The forces a judgment's provision may hold, so a decree's paragraph can be measured against. */
// canon:1tzka4 — A determination may be made against a regulator's or agency's decision held as a judgment
const FORCES: readonly Force[] = ["requires", "recommends", "allows"];

function judgeForce(judged: ForceJudged): Judged<null> {
  if (!FORCES.includes(judged.force)) return refuse("force_not_judgments");
  return judged.detail === null ? accept(null) : refuse("detail_not_taken");
}

/** A stay's end from outside, or `null` where it is of no shape: a calendar date with a passage, an event's id, or not
 *  stated. Whether the event is held, and whether the passage lies in the later judgment's text, are judged apart. */
export function stayUntil(value: unknown): C.StayUntil | null {
  if (!isObject(value)) return null;
  if (keysAre(value, ["stated"])) return value.stated === false ? { stated: false } : null;
  if (keysAre(value, ["event"]))
    return typeof value.event === "string" ? ({ event: value.event } as C.StayUntil) : null;
  if (keysAre(value, ["date", "cites"])) {
    const cites = passage(value.cites);
    return calendarDate(value.date) && cites !== null ? { date: value.date, cites } : null;
  }
  return null;
}

/** Whether a stay's end lies within the later judgment's held text: a dated end's passage must, the others name
 *  none. The one check a stay's end meets, whether recorded by `recordTreatment` or proposed and taken up. */
export const stayWithin = (until: C.StayUntil, text: readonly CitedPassage[] | null): boolean =>
  !("date" in until) || inText(until.cites, text ?? []);

/** The parts of a stay's end that name a passage or an event: the event it ends at, or the date and the passage that
 *  states it, each resting on that passage, so a viewer who may not read the passage is told neither. */
// canon:qzdqd7 — Whether a decision still stands depends on the viewer
// canon:p80hn5 — A fact from a public document follows that document's visibility
function stayNames(until: C.StayUntil): DetailPart[] {
  if ("event" in until) return [{ at: ["event"], rests: [], events: [until.event] }];
  if ("date" in until)
    return [
      { at: ["date"], rests: [until.cites] },
      { at: ["cites"], rests: [until.cites] },
    ];
  return [];
}

/** Every link's relationship kind name. */
const LINK_NAMES: ReadonlySet<string> = new Set(LINK_KINDS.map((one) => `court_${one}`));

/** Judges a relation's detail: a stay's end, held as given where its event is one the call may see and its dated
 *  passage lies in the later judgment's (the `from` end's) held text; `null` on every other treatment; none on a link,
 *  and a link requiring a policy only from an order. */
// canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
// canon:0n8ye2 — A fourth link, requires, runs from a decree paragraph or a court's or agency's order to a portion of a held policy
function judgeRelation(
  state: JudgmentsState,
  ctx: CallContext,
  kind: RelationshipKindName,
  from: RelationEndJudged,
  detail: JsonValue,
): Judged<JsonValue | NamedDetail> {
  if (kind === "court_requires" && (!isObject(from.detail) || from.detail.form !== "order"))
    return refuse("requires_not_order");
  if (LINK_NAMES.has(kind)) return detail === null ? accept(null) : refuse("detail_not_taken");
  if (kind !== "court_stayed") return detail === null ? accept(null) : refuse("until_malformed");
  const until = stayUntil(detail);
  if (until === null) return refuse("until_malformed");
  if ("event" in until && !eventOf(state.given.time, ctx, until.event).ok) return refuse("until_malformed");
  if (!stayWithin(until, from.text)) return refuse("passage_not_in_text");
  const names = stayNames(until);
  return accept(names.length === 0 ? (until as JsonValue) : namedDetail(until as unknown as JsonValue, names));
}

/** The validators the core is given: each judgment, naming the passages a judgment's detail holds and the passage or
 *  event a stay's end rests on, so the core keeps them to the viewer's sight, its refusal in the form the core carries
 *  a layer's code. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const validators = (state: JudgmentsState): DetailValidators => ({
  norm: (ctx, judged) => {
    const out = judgeDeclaration(state, ctx, judged);
    if (!out.ok) return foreign(out.code);
    return accept(namedDetail(out.value as unknown as JsonValue, judgmentNames(out.value)));
  },
  force: (_ctx, judged) => {
    const out = judgeForce(judged);
    return out.ok ? accept(null) : foreign(out.code);
  },
  relation: (ctx, judged) => {
    const out = judgeRelation(state, ctx, judged.kind, judged.from, judged.detail);
    return out.ok ? accept(out.value) : foreign(out.code);
  },
});

/** A held detail read back as a judgment's detail; the core holds what `judgeDeclaration` answered, with each passage
 *  the call may not see withheld. */
export function detailOf(held: JsonValue): C.JudgmentDetail {
  if (!isObject(held)) throw new TypeError("judgments: a judgment's detail is held as no object");
  const reporters = Array.isArray(held.reporters) ? (held.reporters as unknown as C.ReporterCitation[]) : [];
  return {
    form: held.form as C.JudgmentForm,
    madeIn: (held.madeIn ?? null) as C.MadeIn,
    reporters,
    approves: (held.approves ?? null) as EntityId | null,
  };
}
