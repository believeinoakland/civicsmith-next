// Judging a case, composed just now or prepared before: every check of the one table, what the published record would
// refuse, and all an owner is shown. What must be waited for is asked first; whether each source may still be shown so
// is asked last, in the turn that answers (rule: withheld first, consent last).

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CaseFault, type CaseWant, CHECKED, WANTED_AS } from "@civicsmith/slice-case-check-forms";
import { CASE_FORMAT, type CaseDocument, CHECKS_VERSION, readCaseDocument } from "@civicsmith/slice-case-document";
import {
  CHECKS,
  checkCaseDocument,
  checkStated,
  type DocumentCheck,
  type RecordCheck,
  type StatedCheck,
  type StatedFault,
} from "@civicsmith/slice-case-judging";
import type { EvidencePart, MissingToldTo } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";
import { type Found, JUDGED, type Judging } from "./checks.ts";
import { type Composition, composedAgain, compositionOf } from "./compose.ts";
import { coveredTold } from "./covered.ts";
import { foresee, reachedBy } from "./foreseen.ts";
import { TOLD_WANT } from "./making.ts";
import { flagsOf, noticesOf, stancesOf } from "./notices.ts";
import { observedIn } from "./observed.ts";
import { ownMatterStated } from "./own-matter.ts";
import { contactsObserved, contactsTold, personFactsSaid } from "./person-facts.ts";
import { type Pins, pinsOf } from "./pins.ts";
import { concernsShown, documentsShown, findingsWeighed } from "./shown.ts";
import { isSession, State } from "./state.ts";
import { answerWordsRead, statedParts } from "./stated.ts";
import { stillOf } from "./still.ts";
import { NOWHERE } from "./texts.ts";
import { accept, orElse, refuse } from "./values.ts";

export type Check = DocumentCheck | RecordCheck | "not_publishable";
/** Who may be told that a check failed: whoever reads a copy, but for these. Why the first fail would tell of a person,
 *  a source or a tie; the others tell of what is inside the team. */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
const TO_OWNERS: ReadonlySet<Check> = new Set<Check>([
  // That something was left out which a conclusion conflicts with is no reader's to be told before the case says it.
  "conclusion_contradicted",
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
export const toldTo = (check: Check): MissingToldTo =>
  TO_OWNERS.has(check) ? "owners" : TO_MEMBERS.has(check) ? "members" : "readers";
/** The act that something at a determination of the text is of, and the rule, by themselves; `null` of anything else. */
export function aboutOf(
  { determinations }: Pick<CaseDocument, "determinations">,
  at: { readonly determination?: number | null; readonly rule?: number | null },
): CaseFault["about"] {
  const one = determinations[at.determination ?? -1];
  if (one === undefined) return null;
  const { norm = null, portion = null } = one.rules?.[at.rule ?? -1] ?? {};
  return { determination: one.determination, norm, portion };
}
export const faultOf = (
  check: Check,
  { name = null, why, by, isUnmade = false, ...at }: Omit<Found, "name"> & { name?: string | null },
  document: Pick<CaseDocument, "determinations"> | null = null,
) =>
  ({
    ...NOWHERE,
    ...at,
    check,
    told: toldTo(check),
    unmade: isUnmade,
    about: document === null ? null : aboutOf(document, at),
    name,
    hour: null,
    ...(check === "not_publishable" ? { why: why ?? null, by: by ?? null } : {}),
  }) as CaseFault;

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
  finding_unsupported: RESTS,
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
  private_list_told: [...RESTS, ...ENDS, "timeline", "contradictions"],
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
  left_out_inconsistent: ["chain", "materials", "timeline"],
  determination_unsupported: [...RESTS, ...ENDS],
  determination_overstated: ENDS,
  outcome_unsupported: [...RESTS, ...ENDS],
  hour_told: EVERYTHING,
  calculation_not_borne_out: RESTS,
  searched_inconsistent: ["searched"],
  lens_inconsistent: ["chain", "lens"],
  machine_drafts_inconsistent: ["chain"],
  reference_unlisted: [...RESTS, "contradictions", "people", "timeline"],
  person_fact_not_quoted: ["chain", "people"],
  metadata_missing: [],
  previous_edition_missing: ["previous"],
  statement_missing: [],
  tie_unattested: ["people"],
  sentence_framed: ["lens"],
  claim_not_shown: RESTS,
  words_not_shown: [...RESTS, "contradictions"],
  sentence_unsupported: EVERYTHING,
  sentence_fact_not_cited: EVERYTHING,
  sentence_contradicted: EVERYTHING,
};
/** The same of what a case states of its rules. Words in quotation marks are spared where a passage, or a rule's words,
 *  has them. */
const STATED_BY: Readonly<Record<StatedCheck, readonly EvidencePart[]>> = {
  determination_overstated: ["determinations", "materials"],
  rule_words_differ: ["determinations", "materials"],
  answer_words_differ: ["determinations", "materials"],
  list_not_ours: ["determinations"],
  words_accuse: ["chain", "determinations"],
};
/** What a case states of its rules or in its members' own words that isn't so, by its own places. It is judged by the
 *  document and by the lists and profiles this copy ships, so it is told though something is wanted yet or another check
 *  fails; and `read`, what the texts of its documents were found to say otherwise, is told with it, `null` for a text
 *  that couldn't be read. Words that accuse stand in what a reader of the draft reads, but for a comment, a tie and what
 *  is opened of the thinking, of which a reader outside is told nothing; the rest tells of what was determined inside the
 *  team. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:8ghvb1 — Undetermined is a first-class answer
export function statedFaults(
  document: CaseDocument,
  undrawn: ReadonlySet<EvidencePart>,
  read: readonly (StatedFault | null)[] = [],
): readonly CaseFault[] {
  const isAccusing = ({ check }: StatedFault): boolean => check === "words_accuse";
  const all = [...checkStated(document, statedParts(document)), ...read.map((one) => one ?? UNREAD)];
  return all.flatMap((one) =>
    STATED_BY[one.check].some((part) => undrawn.has(part))
      ? []
      : [
          {
            ...NOWHERE,
            check: one.check,
            of: withoutCheck(one),
            told: isAccusing(one) && !INSIDE.test(one.at ?? "") ? "readers" : "members",
            unmade: one === UNREAD,
            about: aboutOf(document, one),
            name: null,
            hour: null,
          } as CaseFault,
        ],
  );
}
/** A text that couldn't be read, so that what the rules give of it is held to nothing. */
const UNREAD: StatedFault = {
  check: "answer_words_differ",
  ...{ determination: null, rule: null, question: null, material: null, at: null, words: null },
};
/** The parts of a case that a reader outside the team is not shown in a draft (`EvidencePart` of `slice/review-copies`). */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
const INSIDE = /^(?:comments|thinking|ties)\[/;
const withoutCheck = ({ check: _, ...of }: StatedFault): Omit<StatedFault, "check"> => of;
/** Every fault of the document, but one that something wanted stands for already: that is told once. */
export function documentFaults(
  document: CaseDocument,
  undrawn: ReadonlySet<EvidencePart>,
  wants: readonly CaseWant[],
): readonly CaseFault[] {
  const wanted = wants.flatMap((one) =>
    one.want === "readable"
      ? []
      : [{ check: WANTED_AS[one.want] as Check, document: "document" in one ? one.document : null, one }],
  );
  const digestOf = (id: string | null) => document.materials.find((one) => one.document === id)?.sha256 ?? null;
  return checkCaseDocument(document).flatMap(({ check, ...at }): CaseFault[] => {
    if (GOES_BY[check].some((part) => undrawn.has(part))) return [];
    const isWanted = wanted.some(({ check: as, document: id, one }) => {
      const material = "material" in one ? one.material : id;
      return as === check && as !== "metadata_missing" && (material === null || digestOf(material) === at.material);
    });
    return isWanted
      ? []
      : [{ ...at, check, told: toldTo(check), unmade: false, about: aboutOf(document, at), name: null } as CaseFault];
  });
}

// ---- the whole ----

/** Whoever would sign: an owner who asks. For any other member who is shown what is missing, that they are no owner
 *  is no fault of the case, so it is asked for one who is. */
function signerOf({ state, ctx, project, kept }: Pick<Judging, "state" | "ctx" | "project" | "kept">) {
  const owners = state.given.owners(project)?.owners ?? [];
  return kept !== null || owners.includes(ctx.caller) ? ctx.caller : (owners[0] ?? ctx.caller);
}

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
/** The part that can't be read: `method` where this program doesn't write the form the case was prepared in, `chain` where
 *  the record couldn't be read for it; `null` where its draft isn't held. */
async function ofKept(state: State, ctx: CallContext, of: C.CaseKept): Promise<Judged | "method" | "chain" | null> {
  const [pins, read] = [pinsOf(of.pins), readCaseDocument(of.text)];
  if (pins === null || !read.ok || pins.format !== CASE_FORMAT || pins.checks !== CHECKS_VERSION) return "method";
  let now: Composition | null;
  try {
    now = await composedAgain(state, ctx, of, pins);
    // The owner's word on a member's own matter is over the case's own words.
    if (now !== null) {
      ownMatterStated(now.making, read.value);
      personFactsSaid(now.making, read.value);
    }
  } catch {
    return "chain";
  }
  if (now === null) return null;
  const { draft, text, evidencePins } = of;
  return { document: read.value, text, now, kept: pins, undrawn: NOTHING_UNDRAWN, draft, evidencePins, isNew: false };
}
/** What is told of a case whose text this program can't judge. */
const unreadIn = (part: EvidencePart): C.CaseJudged => ({
  ready: false,
  foreseen: false,
  faults: [],
  wants: [{ want: "readable", part, told: TOLD_WANT.readable }],
  notices: [],
  documents: [],
  bar: null,
  findings: [],
  concerns: [],
});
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
  if (typeof judged === "string") return accept(unreadIn(judged));
  const { document, text, now, kept, draft, undrawn, isNew } = judged;

  const tells = await coveredTold(now, document).catch(() => null);
  const isRuled = !STATED_BY.answer_words_differ.some((part) => undrawn.has(part));
  const read = isRuled ? await answerWordsRead(now, document).catch(() => [null]) : [];
  const [stances, flags] = await Promise.all([stancesOf(now), flagsOf(now).catch(() => null)]);
  if (!isJoined()) return refuse("draft_unknown");

  const asked = { state, ctx, project, draft: draft.draft, document, now, kept };
  const { foreseen, refused, unread } = foresee(
    {
      state,
      document,
      reached: reachedBy(now, kept),
      statedAs: (id) => now.making.stated(id),
      signer: orElse(() => signerOf(asked), ctx.caller),
    },
    text,
    isNew,
  );
  const still = stillOf(state, ctx, draft, judged.evidencePins);
  const offices = now.making.asked.draft.parts.offices.words ?? [];
  const contacts = orElse(
    () => [
      ...contactsTold(state.given.jurisdiction().view, document, offices),
      ...contactsObserved(state, ctx, observedIn(now.making), offices),
    ],
    [{ isUnmade: true }],
  );
  const judging: Judging = { ...asked, tells: toldOnce(tells ?? [], contacts), refused, still };
  // What an owner is shown beside the faults is as much of the answer: what can't be read of it is wanted too.
  const shown = noticesOf({ document, now, stances, flags });
  const unshown = new Set<EvidencePart>(shown.unread);
  const show = <T>(part: EvidencePart, of: () => readonly T[] | null): readonly T[] =>
    orElse<readonly T[] | null>(of, null) ?? (unshown.add(part), []);
  const documents = show("materials", () => documentsShown(now));
  const findings = show("findings", () => findingsWeighed(now, document));
  const concerns = show("people", () => concernsShown(now));
  const parts: readonly EvidencePart[] = [
    ...unshown,
    ...(unread === null ? [] : [unread]),
    ...(tells === null || still.untold ? (["materials"] as const) : []),
  ];
  const { wants: made } = now.making;
  const isWanted = (part: EvidencePart) => made.some((one) => one.want === "readable" && one.part === part);
  const wants: readonly CaseWant[] = [
    ...made,
    ...[...new Set(parts)].flatMap((part): CaseWant[] =>
      isWanted(part) ? [] : [{ want: "readable", part, told: TOLD_WANT.readable }],
    ),
  ];
  const faults = [
    ...documentFaults(document, undrawn, wants),
    ...statedFaults(document, undrawn, read),
    ...ORDER.flatMap((check) => recordFaults(check, judging)),
  ];
  return accept({
    ready: faults.length === 0 && wants.length === 0 && foreseen,
    foreseen,
    faults,
    wants,
    notices: shown.notices,
    documents,
    bar:
      document.bar === null
        ? null
        : ({ capture: document.bar.capture, connection: document.bar.connection } as C.CaseJudged["bar"]),
    findings,
    concerns,
  });
}

/** Where a case tells what a copy covers, and what its own words hold: a place that is both is told with the words. */
function toldOnce(tells: readonly Found[], contacts: readonly Found[]): readonly Found[] {
  const places = new Set(contacts.map(({ name: _, ...at }) => JSON.stringify(at)));
  return [...tells.filter((at) => !places.has(JSON.stringify(at))), ...contacts];
}

/** What one check finds, each fault once. One that throws is that check's fault, never passed over; one that is judged
 *  of the moment a case is prepared alone has nothing to find in one prepared before. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function recordFaults(check: keyof typeof JUDGED, judging: Judging): readonly CaseFault[] {
  if (judging.kept !== null && CHECKED[check].voids.length === 0) return [];
  let found: readonly Found[];
  try {
    found = JUDGED[check](judging);
  } catch {
    found = [{ isUnmade: true }];
  }
  const faults = found.map((one) => faultOf(check, one, judging.document));
  return [...new Map(faults.map((fault) => [JSON.stringify(fault), fault])).values()];
}
