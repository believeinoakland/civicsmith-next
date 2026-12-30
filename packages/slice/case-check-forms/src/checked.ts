// The one table of the checks, and what is read from it: what a want would fail, and what voids a held case. Nothing
// here says how a check is judged: `slice/case-checks` does.
import type { DocumentCheck, RecordCheck } from "@civicsmith/slice-case-judging";
import type { EvidencePart } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";

/** A line judged as things stand, by the last look too. */
const line = <const W, const V, const T>(wants: W, voids: V, told: T) => lineAs(wants, voids, told, "now", true);
const lineAs = <const W, const V, const T, const A, const L>(wants: W, voids: V, told: T, asOf: A, last: L) =>
  Object.freeze({ wants, voids, told, asOf, last }) as C.CheckedLine<W, V, T, A, L>;

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const CHECKED: typeof C.CHECKED = Object.freeze({
  counsel_matter: line([], ["counsel_matter"], ["now"]),
  finding_moved: line([], ["finding_moved", "bar_changed"], ["stances", "questions", "pinned"]),
  contradiction_undisclosed: line(["conflict_acknowledged"], ["conflict_moved"], ["conflicts", "acknowledged", "now"]),
  material_not_in_use: line([], ["material_removed"], ["file_use", "removals", "questions", "stances", "now"]),
  source_not_consented: line([], ["source_lapsed"], ["sources", "now"]),
  withheld_source_misstated: line(["knows_source", "genuine_stated"], ["source_lapsed"], ["sources", "evidence"]),
  self_attested_misstated: lineAs([], ["check_fails"], ["acknowledged"], "prepared", true),
  withdrawal_waiting: line([], ["source_lapsed"], ["now"]),
  person_without_basis: line(
    ["credit", "credit_asked", "own_matter_stated"],
    ["credit_changed", "check_fails"],
    ["evidence", "acknowledged", "now"],
  ),
  acceptance_lapsed: line([], ["acceptance_lapsed"], ["imports"]),
  statement_unconfirmed: line([], ["edition_overtaken"], ["published"]),
  copy_outdated: line([], ["copy_lapsed"], ["pinned"]),
  home_details_unchecked: line(["home_details_check", "cover"], ["copy_lapsed"], ["evidence"]),
  private_list_told: line([], ["check_fails"], ["pinned"]),
  home_detail_told: lineAs([], ["check_fails"], ["pinned", "now"], "now", false),
  person_fact_unsaid: line(["person_facts_said"], ["check_fails"], ["acknowledged", "now"]),
  unpublished_reference: line([], ["check_fails"], ["published"]),
  independence_misstated: lineAs([], ["check_fails"], ["questions", "sources", "pinned"], "now", false),
  edition_misstated: line([], ["edition_overtaken"], ["published"]),
  tie_undisclosed: line([], ["check_fails"], ["pinned"]),
  standard_misstated: line(["sold_text_check"], ["standard_changed"], ["norms", "pinned"]),
  stake_misstated: line([], ["stake_changed"], ["now"]),
  extract_misstated: line([], ["register_changed"], ["rows"]),
  calculation_misstated: line(["calculation_stated"], ["calculation_changed"], ["pinned"]),
  actions_misstated: line([], ["actions_changed"], ["outward_acts"]),
  determination_misstated: line(
    ["act_told_apart"],
    ["determination_changed"],
    ["determinations", "file_use", "removals", "now"],
  ),
  left_out_misstated: line([], ["left_out_changed"], ["sources", "file_use", "removals", "norms", "now"]),
  conclusion_contradicted: line([], ["conflict_moved", "left_out_changed"], ["conflicts", "now"]),
  outcome_misstated: line([], ["determination_changed"], ["determinations"]),
  determination_overstated: line([], ["determination_changed"], ["determinations", "now"]),
  rule_words_differ: lineAs([], ["determination_changed"], ["determinations", "now"], "now", false),
  answer_words_differ: lineAs([], ["determination_changed"], ["determinations", "pinned"], "now", false),
  list_not_ours: line([], ["determination_changed"], ["determinations", "now"]),
  words_accuse: line([], ["check_fails"], ["now"]),
  lens_misstated: line([], ["lens_changed"], ["lens"]),
  marking_unconfirmed: lineAs(["marking_confirmed"], [], [], "prepared", false),
  searched_misstated: lineAs([], [], [], "prepared", false),
  machine_drafts_misstated: lineAs([], [], [], "prepared", false),
  framing_carried: lineAs(["factual_only"], [], [], "prepared", false),
  not_publishable: line(
    [],
    ["material_deleted", "edition_overtaken", "preparer_changed", "material_removed", "check_fails"],
    ["published", "now"],
  ),
  material_not_presentable: line(["photo_check", "copy", "other_material"], ["copy_lapsed"], ["pinned"]),
  withheld_source_unexplained: line(["how_they_know"], ["source_lapsed"], ["evidence"]),
  self_attested_undisclosed: lineAs(
    ["self_attested_acknowledged"],
    ["check_fails"],
    ["acknowledged"],
    "prepared",
    true,
  ),
  chain_incomplete: line(["in_your_sight", "falsifier_stated", "cited_again"], ["preparer_changed"], ["now"]),
  acceptance_incomplete: line(["acceptance_words"], ["acceptance_lapsed"], ["imports"]),
  metadata_missing: lineAs(["team_address"], [], [], "prepared", false),
});

// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const FORESEEN_VOIDS: typeof C.FORESEEN_VOIDS = Object.freeze({
  edition_held: "edition_overtaken",
  edition_stale: "edition_overtaken",
  finding_edition_differs: "edition_overtaken",
  material_unlawful: "material_deleted",
  signer_not_owner: "preparer_changed",
  bytes_unknown: "material_removed",
  case_not_drawn: "check_fails",
  case_other_project: "check_fails",
  question_unworded: "check_fails",
  file_being_destroyed: null,
  numbers_unsure: null,
  signing_misdated: null,
});

type Checked = keyof typeof C.CHECKED;
const LINES = Object.entries(CHECKED) as readonly (readonly [
  Checked,
  { readonly wants: readonly string[]; readonly voids: readonly C.MovedCause[] },
])[];
/** Read from the table, whose type holds each want to stand in it once. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const WANTED_AS: typeof C.WANTED_AS = Object.freeze(
  Object.fromEntries(LINES.flatMap(([check, { wants }]) => wants.map((want) => [want, check]))),
) as unknown as typeof C.WANTED_AS;
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const UNREAD_AS: Readonly<Record<EvidencePart, DocumentCheck | RecordCheck>> = Object.freeze({
  method: "strength_differs",
  team: "metadata_missing",
  risk: "actions_misstated",
  stakes: "stake_misstated",
  previous: "edition_misstated",
  bar: "finding_below_bar",
  findings: "finding_moved",
  chain: "chain_incomplete",
  materials: "material_unlisted",
  calculations: "calculation_misstated",
  searched: "searched_misstated",
  timeline: "reference_unlisted",
  actions: "actions_misstated",
  determinations: "determination_misstated",
  outcomes: "outcome_misstated",
  lens: "lens_misstated",
  contradictions: "contradiction_undisclosed",
  people: "person_without_basis",
});
/** The checks that need the record, and those of what a case states of rules, have a line each; the others of the table
 *  are the document's own. */
const OF_THE_DOCUMENT: ReadonlySet<Checked> = new Set<Checked>([
  "not_publishable",
  "material_not_presentable",
  "withheld_source_unexplained",
  "self_attested_undisclosed",
  "chain_incomplete",
  "acceptance_incomplete",
  "metadata_missing",
]);
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const CHECK_VOIDS: typeof C.CHECK_VOIDS = Object.freeze(
  Object.fromEntries(LINES.flatMap(([check, { voids }]) => (OF_THE_DOCUMENT.has(check) ? [] : [[check, voids]]))),
) as unknown as typeof C.CHECK_VOIDS;
