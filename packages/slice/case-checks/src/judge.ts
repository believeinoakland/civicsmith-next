// Judging a case, composed just now or prepared before: every check of the one table, what the published record would
// refuse, and all an owner is shown. What must be waited for is asked first; whether each source may still be shown so
// is asked last, in the turn that answers (rule: withheld first, consent last).
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { CASE_FORMAT, type CaseDocument, CHECKS_VERSION, readCaseDocument } from "@civicsmith/slice-case-document";
import { evidenceStill } from "@civicsmith/slice-case-evidence";
import { CHECKS, checkCaseDocument, type DocumentCheck, type RecordCheck } from "@civicsmith/slice-case-judging";
import { type EditionForeseen, foreseeEdition } from "@civicsmith/slice-publication";
import type { EvidencePart, MissingToldTo } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";
import { findingKey } from "./chain.ts";
import { CHECKED, WANTED_AS } from "./checked.ts";
import { type Found, JUDGED, type Judging, unlawfulIn } from "./checks.ts";
import { type Composition, composedAgain, compositionOf } from "./compose.ts";
import { coveredTold } from "./covered.ts";
import { TOLD_WANT } from "./making.ts";
import { noticesOf, stancesOf } from "./notices.ts";
import { ownMatterStated } from "./own-matter.ts";
import { type Pins, pinsOf } from "./pins.ts";
import { concernsShown, documentsShown, findingsWeighed } from "./shown.ts";
import { isSession, State } from "./state.ts";
import { NOWHERE } from "./texts.ts";
import { accept, refuse } from "./values.ts";

type Check = DocumentCheck | RecordCheck | "not_publishable";
/** Who may be told that a check failed: whoever reads a copy, but for these. Why the first fail would tell of a person,
 *  a source or a tie; the others tell of what is inside the team. */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
const TO_OWNERS: ReadonlySet<Check> = new Set<Check>([
  "hour_told",
  "tie_unattested",
  "tie_undisclosed",
  "source_not_consented",
  "withheld_source_misstated",
  "withdrawal_waiting",
  "person_without_basis",
  "independence_misstated",
  "contradiction_undisclosed",
  "self_attested_misstated",
  "home_detail_told",
  "not_publishable",
]);
const TO_MEMBERS: ReadonlySet<Check> = new Set<Check>(["counsel_matter", "unpublished_reference"]);
const toldTo = (check: Check): MissingToldTo =>
  TO_OWNERS.has(check) ? "owners" : TO_MEMBERS.has(check) ? "members" : "readers";
const faultOf = (check: Check, { name = null, why, entry, ...at }: Omit<Found, "name"> & { name?: string | null }) =>
  ({
    ...NOWHERE,
    ...at,
    check,
    told: toldTo(check),
    name,
    hour: null,
    ...(check === "not_publishable" ? { why, entry: entry ?? null } : {}),
  }) as C.CaseFault;

// ---- the checks of the document ----

const CHAIN = ["findings", "chain"] as const;
const RESTS = [...CHAIN, "materials", "calculations"] as const;
const ENDS = ["determinations", "outcomes"] as const;
const EVERYTHING: readonly EvidencePart[] = [
  ...RESTS,
  ...ENDS,
  "timeline",
  "actions",
  "lens",
  "contradictions",
  "searched",
  "stakes",
  "people",
  "previous",
];
/** The parts each check of the document goes by. Of a case that something wanted leaves without a text, one is judged
 *  where all of these could be stated. */
const GOES_BY: Readonly<Record<DocumentCheck, readonly EvidencePart[]>> = {
  no_relied_on_finding: ["findings"],
  finding_below_bar: ["findings", "bar"],
  strength_differs: RESTS,
  chain_incomplete: [...CHAIN, "calculations"],
  evidence_unreached: RESTS,
  grounds_malformed: ["chain"],
  finding_text_differs: CHAIN,
  hunch_uncleared: ["chain"],
  anonymous_uncorroborated: [...CHAIN, "materials"],
  independence_overstated: ["chain", "materials", "calculations"],
  material_unlisted: ["chain", "materials", "calculations"],
  passage_misstated: [...CHAIN, "materials"],
  material_not_presentable: RESTS,
  original_carried: RESTS,
  original_fingerprint_told: ["materials", "calculations"],
  cover_unexplained: ["materials"],
  extract_differs: ["chain", "materials"],
  standard_text_carried: ["chain", "materials"],
  standard_passage_unrelied: [...CHAIN, "materials", "contradictions"],
  benchmark_called_violation: [...RESTS, ...ENDS],
  office_finding_unsupported: ["chain"],
  calculation_incomplete: ["calculations"],
  custody_incomplete: ["chain", "materials"],
  withheld_source_unexplained: ["materials"],
  self_attested_undisclosed: RESTS,
  capture_grade_differs: ["chain", "materials"],
  acceptance_incomplete: ["chain"],
  determination_unsupported: [...RESTS, ...ENDS],
  determination_overstated: ENDS,
  outcome_unsupported: [...RESTS, ...ENDS],
  hour_told: EVERYTHING,
  calculation_undisclosed: RESTS,
  searched_inconsistent: ["searched"],
  lens_inconsistent: ["chain", "lens"],
  machine_drafts_inconsistent: ["chain"],
  reference_unlisted: [...RESTS, "contradictions", "people", "timeline"],
  metadata_missing: [],
  previous_edition_missing: ["previous"],
  statement_missing: [],
  tie_unattested: ["people"],
  sentence_framed: ["lens"],
  sentence_unsupported: EVERYTHING,
  sentence_fact_not_cited: EVERYTHING,
  sentence_contradicted: EVERYTHING,
};
/** Every fault of the document, but one that something wanted stands for already: that is told once. */
function documentFaults(document: CaseDocument, undrawn: ReadonlySet<EvidencePart>, wants: readonly C.CaseWant[]) {
  const wanted = wants.flatMap((one) =>
    one.want === "readable"
      ? []
      : [{ check: WANTED_AS[one.want] as Check, document: "document" in one ? one.document : null, one }],
  );
  const digestOf = (id: string | null) => document.materials.find((one) => one.document === id)?.sha256 ?? null;
  return checkCaseDocument(document).flatMap(({ check, ...at }): C.CaseFault[] => {
    if (GOES_BY[check].some((part) => undrawn.has(part))) return [];
    const isWanted = wanted.some(({ check: as, document: id, one }) => {
      const material = "material" in one ? one.material : id;
      return as === check && as !== "metadata_missing" && (material === null || digestOf(material) === at.material);
    });
    return isWanted ? [] : [{ ...at, check, told: toldTo(check), name: null } as C.CaseFault];
  });
}

// ---- what the published record would refuse ----

type Foreseen = {
  /** Whether the published record was asked everything. */
  readonly foreseen: boolean;
  readonly refused: readonly Found[];
  /** What of the text this program can't read, or takes for another team's. */
  readonly unread: EvidencePart | null;
};
/** Whoever would sign: an owner who asks. For any other member who is shown what is missing, that they are no owner
 *  is no fault of the case, so it is asked for one who is. */
function signerOf({ state, ctx, project, kept }: Pick<Judging, "state" | "ctx" | "project" | "kept">) {
  const owners = state.given.owners(project)?.owners ?? [];
  return kept !== null || owners.includes(ctx.caller) ? ctx.caller : (owners[0] ?? ctx.caller);
}
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
function foresee(
  asked: Pick<Judging, "state" | "ctx" | "project" | "kept" | "now" | "document">,
  text: string | null,
  isNew: boolean,
): Foreseen {
  const { state, now, kept, document } = asked;
  const unlawful = unlawfulIn(state, now, kept, document);
  if (text === null) return { foreseen: false, refused: unlawful, unread: null };
  const answer = foreseeEdition(state.given.publication, text, signerOf(asked));
  // A document that fails its own checks is told by those, and nothing more is asked of it until they are met.
  if (!answer.ok)
    return {
      foreseen: false,
      refused: unlawful,
      unread: answer.code === "case_checks_failed" ? null : answer.code === "team_differs" ? "team" : "method",
    };
  const told = (answer.value as EditionForeseen).flatMap(({ refused: why, detail }): Found[] => {
    // A new case has no id until it is prepared.
    if (isNew && why === "case_not_drawn") return [];
    const { finding, file, by } = detail;
    if (why === "material_unlawful" && unlawful.some((one) => one.material === (file ?? null))) return [];
    return [
      {
        why,
        entry: by ?? null,
        ...(finding === undefined ? {} : { finding: findingKey(finding) }),
        ...(file === undefined ? {} : { material: file as Sha256Hex }),
      },
    ];
  });
  return { foreseen: true, refused: [...unlawful, ...told], unread: null };
}

// ---- the whole ----

/** What a case is judged from, whichever it is. */
type Judged = {
  readonly document: CaseDocument;
  readonly text: string | null;
  readonly now: Composition;
  readonly kept: Pins | null;
  readonly undrawn: ReadonlySet<EvidencePart>;
  readonly draft: C.CaseKept["draft"];
  readonly evidencePins: C.CaseKept["evidencePins"];
  readonly isNew: boolean;
};
const NOTHING_UNDRAWN: ReadonlySet<EvidencePart> = new Set();

function ofComposed(composed: C.CaseComposed): Judged {
  const now = compositionOf(composed);
  const { asked, text, document, evidencePins } = composed;
  return {
    document: document ?? now.document,
    text,
    now,
    kept: null,
    undrawn: now.undrawn,
    draft: asked.draft,
    evidencePins,
    isNew: asked.as === null,
  };
}
/** `unread` where this program doesn't write the form the case was prepared in; `null` where its draft isn't held. */
async function ofKept(state: State, ctx: CallContext, of: C.CaseKept): Promise<Judged | "unread" | null> {
  const [pins, read] = [pinsOf(of.pins), readCaseDocument(of.text)];
  if (pins === null || !read.ok || pins.format !== CASE_FORMAT || pins.checks !== CHECKS_VERSION) return "unread";
  const now = await composedAgain(state, ctx, of, pins);
  if (now === null) return null;
  // The owner's word on a member's own matter is over the case's own words.
  ownMatterStated(now.making, read.value);
  const { draft, text, evidencePins } = of;
  return { document: read.value, text, now, kept: pins, undrawn: NOTHING_UNDRAWN, draft, evidencePins, isNew: false };
}
/** What is told of a case whose text this program can't judge. */
const UNREAD: C.CaseJudged = {
  ready: false,
  foreseen: false,
  faults: [],
  wants: [{ want: "readable", part: "method", told: TOLD_WANT.readable }],
  notices: [],
  documents: [],
  bar: null,
  findings: [],
  concerns: [],
};
const ORDER: readonly (keyof typeof JUDGED)[] = [...CHECKS.record, "not_publishable"];

export async function judgeCase(
  checking: C.Checking,
  ctx: CallContext,
  of: C.CaseComposed | C.CaseKept,
): Promise<Outcome<C.CaseJudged, "not_a_session" | "draft_unknown">> {
  const state = State.of(checking);
  const { project } = "asked" in of ? of.asked.draft : of.draft;
  if (!isSession(ctx)) return refuse("not_a_session");
  const isJoined = () => ["owner", "joined"].includes(state.given.position(ctx, project) ?? "");
  if (!isJoined()) return refuse("draft_unknown");
  const judged = "asked" in of ? ofComposed(of) : await ofKept(state, ctx, of);
  if (judged === null) return refuse("draft_unknown");
  if (judged === "unread") return accept(UNREAD);
  const { document, text, now, kept, draft, undrawn, isNew } = judged;

  const tells = await coveredTold(now, document);
  const stances = await stancesOf(now);
  if (!isJoined()) return refuse("draft_unknown");

  const asked = { state, ctx, project, draft: draft.draft, document, now, kept };
  const { foreseen, refused, unread } = foresee(asked, text, isNew);
  const still = evidenceStill(state.given.evidencing, ctx, draft, judged.evidencePins);
  const judging: Judging = { ...asked, tells: tells ?? [], refused, still };
  const parts: readonly EvidencePart[] = [
    ...(unread === null ? [] : [unread]),
    ...(tells === null || still.untold ? (["materials"] as const) : []),
  ];
  const { wants: made } = now.making;
  const isWanted = (part: EvidencePart) => made.some((one) => one.want === "readable" && one.part === part);
  const wants: readonly C.CaseWant[] = [
    ...made,
    ...[...new Set(parts)].flatMap((part): C.CaseWant[] =>
      isWanted(part) ? [] : [{ want: "readable", part, told: TOLD_WANT.readable }],
    ),
  ];
  const faults = [
    ...documentFaults(document, undrawn, wants),
    ...ORDER.flatMap((check) => recordFaults(check, judging)),
  ];
  return accept({
    ready: faults.length === 0 && wants.length === 0 && foreseen,
    foreseen,
    faults,
    wants,
    notices: noticesOf({ document, now, stances }),
    documents: documentsShown(now),
    bar:
      document.bar === null
        ? null
        : ({ capture: document.bar.capture, connection: document.bar.connection } as C.CaseJudged["bar"]),
    findings: findingsWeighed(now, document),
    concerns: concernsShown(now),
  });
}

/** What one check finds, each fault once. One that throws is that check's fault, never passed over; one that is judged
 *  of the moment a case is prepared alone has nothing to find in one prepared before. */
// canon:8ghvb1 — Undetermined is a first-class answer
function recordFaults(check: keyof typeof JUDGED, judging: Judging): readonly C.CaseFault[] {
  if (judging.kept !== null && CHECKED[check].voids.length === 0) return [];
  let found: readonly Found[];
  try {
    found = JUDGED[check](judging);
  } catch {
    found = [{}];
  }
  const faults = found.map((one) => faultOf(check, one));
  return [...new Map(faults.map((fault) => [JSON.stringify(fault), fault])).values()];
}
