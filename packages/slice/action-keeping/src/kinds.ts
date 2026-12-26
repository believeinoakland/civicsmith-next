// What the product and the active profiles say of a kind of action, as they stand at the moment asked, and what of it is
// for one office. Nothing else here compares a kind's word, or judges whose body a thing is for.
import type { GuideState, LawLevel } from "@civicsmith/found-jurisdictions";
import type { RiskTier } from "@civicsmith/slice-case-facts";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { isObject, textOf } from "./values.ts";

/** The product's own kinds, and whether each seeks evidence. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
const OWN: Readonly<Record<C.OwnActionKind, { readonly evidenceSeeking: boolean }>> = Object.freeze({
  records_request: { evidenceSeeking: true },
  request_for_comment: { evidenceSeeking: true },
  other: { evidenceSeeking: false },
});
const isOwn = (kind: string): kind is C.OwnActionKind => Object.hasOwn(OWN, kind);
/** A profile's tiers, by their number. */
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
const TIERS: Readonly<Record<string, RiskTier>> = Object.freeze({
  1: "file_freely",
  2: "file_with_caution",
  3: "not_without_counsel",
});
/** The stages that a profile's laws name in other words than an entry's stage has. A court's filing is no stage of a
 *  request. */
// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
const STAGES: Readonly<Record<string, C.SentStage | C.ReceivedStage | null>> = Object.freeze({
  extension_notice: "extension",
  appeal: "reconsideration",
  appeal_decision: "reconsideration_decision",
  court_filing: null,
});

const listOf = (value: unknown): readonly Readonly<Record<string, unknown>>[] =>
  Array.isArray(value) ? value.filter(isObject) : [];
const orNone = <T>(list: readonly T[]): readonly T[] | null => (list.length === 0 ? null : [...new Set(list)]);

type Row = Readonly<Record<string, unknown>>;
/** The entry of a kind in the profiles, and those of the records laws it names. */
const givenOf = (view: Row, kind: string): Row | undefined =>
  listOf(view.action_kinds).find((one) => one.kind === kind);
function lawsOf(view: Row, given: Row | undefined): readonly Row[] {
  const named = Array.isArray(given?.laws) ? given.laws : [];
  return listOf(view.records_laws).filter((law) => named.includes(law.name));
}

// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export function kindNow(state: State, kind: string): ReturnType<typeof C.kindNow> {
  const { view } = state.given.profiles();
  const given = givenOf(view, kind);
  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  const own = given?.shape === "records_request" ? given.shape : isOwn(kind) ? kind : null;
  if (given === undefined && own === null) return null;
  const stages = lawsOf(view, given)
    .flatMap((law) => listOf(law.stages))
    .flatMap(({ stage }) =>
      typeof stage !== "string" ? [] : Object.hasOwn(STAGES, stage) ? (STAGES[stage] ?? []) : stage,
    );
  const words = isObject(view.vocabulary) ? listOf(view.vocabulary.response_statuses) : [];
  const statuses = words
    .filter((one) => one.applies_to === undefined || one.applies_to === kind)
    .flatMap(({ status }) => (typeof status === "string" ? [status] : []));
  return {
    kind: kind as C.ActionKind,
    tier: TIERS[String(given?.tier)] ?? "undetermined",
    evidenceSeeking: own !== null && OWN[own].evidenceSeeking,
    recognition: given?.shape === "recognition",
    venue: isObject(given?.venue) ? textOf(given.venue.name) : null,
    guide: (textOf(given?.guide) as GuideState | null) ?? null,
    own,
    stages: orNone(stages),
    statuses: orNone(statuses),
  };
}

// ---- for one office ----

const LEVELS = ["state", "county", "city", "district"] as const satisfies readonly C.OfficeLevel[];
/** The level of an office's body, as the profiles name the office: by its role and body together, else by either alone,
 *  as `substrate/calendar` finds the office whose hours it counts by. `null` where none names it, or several do that
 *  aren't of one level. */
function levelOf(state: State, office: EntityId | null): C.OfficeLevel | null {
  if (office === null) return null;
  const { entities, organisations, profiles, whole } = state.given;
  const plain = (name: unknown): string => String(name).trim().toLowerCase();
  const names = new Set(
    [office, officeReadAs(organisations, office)].flatMap((id) => {
      const held = entityOf(entities, whole(), id);
      return held.ok ? [held.value.label, ...held.value.aliases].map(plain) : [];
    }),
  );
  const offices = listOf(profiles().view.counterparties);
  const both = offices.filter(({ role, body }) => names.has(plain(`${role}, ${body}`)));
  const named =
    both.length > 0 ? both : offices.filter(({ role, body }) => names.has(plain(role)) || names.has(plain(body)));
  const [level, ...others] = new Set(named.map((one) => one.level));
  return others.length === 0 ? (LEVELS.find((one) => one === level) ?? null) : null;
}
const levelsOf = (law: Row): unknown => (isObject(law.binds) ? law.binds.levels : null);
type Judge = (bodies: unknown) => ReturnType<typeof C.forOffice>;
/** Judges what a profile states of a kind for an office of a level, `null` where that isn't known. */
function judgeFor(laws: readonly Row[], isRecords: boolean, level: C.OfficeLevel | null): Judge {
  const bound = laws.map(levelsOf);
  // What some law doesn't say it binds could be any body.
  const every = bound.length > 0 && bound.every(Array.isArray) ? bound.flat() : null;
  return (bodies) => {
    if (!Array.isArray(bodies)) return isRecords || laws.length > 0 ? "bodies_untold" : "theirs";
    if (level !== null) return bodies.includes(level) ? "theirs" : "not_theirs";
    return every?.every((one) => bodies.includes(one)) ? "theirs" : "office_level_unknown";
  };
}
/** What the profiles say of a kind, with the judge of what of it is for the office. */
function readFor(state: State, kind: string, office: EntityId | null) {
  const { view } = state.given.profiles();
  const given = givenOf(view, kind);
  const laws = lawsOf(view, given);
  const level = levelOf(state, office);
  return { given, laws, level, judge: judgeFor(laws, kindNow(state, kind)?.own === "records_request", level) };
}
export const forOffice = (state: State, kind: string, office: EntityId | null, bodies: unknown) =>
  readFor(state, kind, office).judge(bodies);

function venueFor(venue: unknown, judge: Judge): C.VenueForOffice | null {
  if (!isObject(venue)) return null;
  const is = judge(venue.bodies);
  if (is === "not_theirs") return null;
  if (is !== "theirs") return { untold: is };
  const [name, why] = [textOf(venue.name), textOf(venue.undetermined)];
  if (name !== null) return { name };
  return why === null ? null : { undetermined: why, citation: textOf(venue.citation) };
}
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:8ghvb1 — Undetermined is a first-class answer
export function kindForOffice(state: State, kind: string, office: EntityId | null): ReturnType<typeof C.kindForOffice> {
  if (kindNow(state, kind) === null) return null;
  const { given, laws, level, judge } = readFor(state, kind, office);
  return {
    level,
    venue: venueFor(given?.venue, judge),
    laws: laws.flatMap((law) => {
      const is = judge(levelsOf(law));
      if (is === "not_theirs") return [];
      return {
        ...{ name: String(law.name), level: law.level as LawLevel, citation: String(law.citation) },
        binds: isObject(law.binds) ? textOf(law.binds.text) : null,
        untold: is === "theirs" ? null : is,
      };
    }),
  };
}

/** Which risk governs what is filed (`TierShown`). */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export function tierShown(ofKind: RiskTier, stated: RiskTier): C.TierShown {
  const governs = (): RiskTier => {
    const both = [ofKind, stated];
    if (both.includes("not_without_counsel")) return "not_without_counsel";
    if (stated === "undetermined") return "undetermined";
    return both.includes("file_with_caution") ? "file_with_caution" : "file_freely";
  };
  return { ofKind, stated, governs: governs() };
}
/** Whether the law gives a stage to a kind of action; `null` for an entry that is of none. */
export function stageInLaw(state: State, kind: string, stage: string | null): C.EntryShown["stageInLaw"] {
  if (stage === null) return null;
  const stages = kindNow(state, kind)?.stages ?? null;
  return stages === null ? "undetermined" : stages.includes(stage);
}
