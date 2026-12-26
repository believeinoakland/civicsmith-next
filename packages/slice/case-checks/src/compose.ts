// Composing a case: each part is read once, by one function, and stated from that. The order is that of the contract:
// every feed's position first; what the case reaches; whether a source is withheld, with each document (`materialOf`);
// then the parts, those a cite may name before the sentences that cite them; and last, in the turn that answers, what
// may be shown of each source again.
import { canonicalJson, type Id, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { GRADING_VERSION } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  CASE_LIMITS,
  type CaseDocument,
  CHECKS_VERSION,
  writeCaseDocument,
} from "@civicsmith/slice-case-document";
import { draftHeld } from "@civicsmith/slice-case-drafts";
import { creditOf, type EvidencePins, evidenceStill, materialOf, reachOf } from "@civicsmith/slice-case-evidence";
import type { Credit } from "@civicsmith/slice-case-facts";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { stancesTaken } from "@civicsmith/slice-project-stances";
import type { EvidencePart } from "@civicsmith/slice-review-copies";
import { tiesMark } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { calculationsStated } from "./calculations.ts";
import { chainStated } from "./chain.ts";
import { contradictionsStated } from "./conflicts.ts";
import { headsOf } from "./feeds.ts";
import { Making } from "./making.ts";
import { materialsStated } from "./materials.ts";
import { thinkingStated, tiesStated } from "./opened.ts";
import { ownMatterStated } from "./own-matter.ts";
import { type Pins, pinned } from "./pins.ts";
import { searchedStated } from "./searched.ts";
import { type SlotsRead, slotsStated } from "./slots.ts";
import { isSession, State } from "./state.ts";
import { barStated, lensStated, peopleStated, previousStated, stakesStated, teamStated } from "./team.ts";
import { timelineStated } from "./timeline.ts";
import { accept, asJson, bytesIn, refuse } from "./values.ts";
import { citesOf, commentsStated, exclusionsStated, readersStated, STATEMENTS, sentencesStated } from "./words.ts";

type Refused = Extract<Awaited<ReturnType<typeof C.composeCase>>, { readonly ok: false }>["code"];
type Facts = C.CaseComposed["evidence"]["facts"];
/** How often a case is composed again because a source's consent, or a document, moved while it was being composed. */
const ATTEMPTS = 3;
/** The wants that leave the text whole: the case could be stated, but not published. */
const STATED_STILL: ReadonlySet<C.Wanted["want"]> = new Set(["credit_asked", "own_matter_stated"]);

export async function composeCase(
  checking: C.Checking,
  ctx: Parameters<typeof C.composeCase>[1],
  asked: C.CaseAsked,
): Promise<Outcome<C.CaseComposed, Refused>> {
  const state = State.of(checking);
  for (let attempt = 1; ; attempt++) {
    const refused = doorOf(state, ctx, asked);
    if (refused !== null) return refuse(refused);
    const made = await composedOnce(state, ctx, asked);
    if (made === null) return refuse("case_too_large");
    // What each source may be shown for is asked last, in the turn that answers (rule: withheld first, consent last).
    const still = evidenceStill(state.given.evidencing, ctx, asked.draft, made.evidencePins);
    const moved = still.lapsed.some(({ why }) => why !== "withdrawal_waits");
    if (!moved || attempt === ATTEMPTS) {
      if (!moved && !still.untold) return accept(made);
      // Nothing that may be shown no more is given: the documents, and all that is made from them, are unread.
      return accept(withoutMaterial(made));
    }
  }
}
/** Who may have a draft's case composed: a member of its project, in their own session, while the draft is open. */
function doorOf(state: State, ctx: Parameters<typeof C.composeCase>[1], { draft }: C.CaseAsked): Refused | null {
  if (!isSession(ctx)) return "not_a_session";
  const position = state.given.position(ctx, draft.project);
  if (position !== "owner" && position !== "joined") return "draft_unknown";
  const held = draftHeld(state.given.caseDrafts, draft.project, draft.draft);
  if (held === null) return "draft_unknown";
  if (held.stands.as === "published") return "draft_published";
  return held.aside ? "draft_aside" : null;
}

async function composedOnce(
  state: State,
  ctx: Parameters<typeof C.composeCase>[1],
  asked: C.CaseAsked,
): Promise<C.CaseComposed | null> {
  const { given } = state;
  const { draft } = asked;
  const chosen = (draft.parts.findings.words ?? []).flatMap(({ key, question, role }) =>
    typeof question === "string" ? [{ question: question as QuestionId, entry: key, role, version: null }] : [],
  );
  const of = {
    draft: draft.draft,
    case: draft.stands.as === "new_case" ? null : draft.stands.case,
    findings: chosen.map(({ question }) => question),
  };
  const heads = headsOf(state, draft.project, of);
  const reach = await reachOf(given.evidencing, ctx, {
    project: draft.project,
    draft: draft.draft,
    stands: draft.stands,
    findings: chosen,
  });
  const told = await materialOf(given.evidencing, ctx, reach, null);
  const taken = stancesTaken(given.stances, ctx, draft.project);
  const stands: ReadonlyMap<Id<string>, string> = taken.ok ? taken.value : new Map();
  const making = new Making(state, ctx, asked, reach, told);

  // What of the case is out of this member's sight is wanted by the draft's own entry, and nothing else is said of it.
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const absent = reach.findings.flatMap(({ entry, seen }) => (entry !== null && !seen ? [entry] : []));
  for (const entry of absent) making.want({ want: "in_your_sight", entry });
  if (reach.withheld && absent.length === 0)
    for (const { entry } of chosen) making.want({ want: "in_your_sight", entry });
  for (const part of reach.unread) making.unread(part);

  const chain = await chainStated(making, stands);
  const materials = await making.part("materials", () => materialsStated(making));
  const calculations = await making.part("calculations", () => calculationsStated(making));
  const contradictions = await making.part("contradictions", () => contradictionsStated(making, chain));
  const timeline = await making.part("timeline", () => timelineStated(making, chain));
  const slots: SlotsRead = await slotsStated(making, chain, of);
  const searched = await making.part("searched", () => searchedStated(making, chain, materials, calculations));
  const team = teamStated(making);
  const stakes = await making.part("stakes", () => stakesStated(making));
  const previous = await making.part("previous", () => previousStated(making));
  const bar = await making.part("bar", () => barStated(making));
  const lens = await making.part("lens", () => lensStated(making));
  const exclusions = exclusionsStated(making);
  const people = await making.part("people", () => peopleStated(making));

  const publisher = making.credit({ publishing: ctx.caller });
  // The ties have no part of their own among the evidence: one that can't be read is wanted with the persons.
  const ties = await making.part("people", () => tiesStated(making, publisher));

  const facts: Facts = {
    method: { grading: GRADING_VERSION, checks: CHECKS_VERSION },
    team,
    risk: slots.risk,
    stakes,
    previous: previous?.previous ?? null,
    bar: bar?.bar ?? null,
    findings: chain.findings,
    chain: chain.chain,
    materials,
    calculations,
    searched,
    timeline,
    actions: slots.actions,
    determinations: slots.determinations,
    outcomes: slots.outcomes,
    lens,
    contradictions,
    people,
  };
  const withheld = [
    ...new Set(
      told.materials.flatMap((one): Sha256Hex[] => {
        const stated = making.stated(one.material);
        return stated?.source.withheld ? [stated.own] : [];
      }),
    ),
  ];
  const document = documentOf(making, facts, exclusions, withheld, publisher, ties);
  ownMatterStated(making, document ?? (facts as unknown as Partial<CaseDocument>));
  const text = document === null ? null : writeCaseDocument(document);
  if (text !== null && bytesIn(text) > CASE_LIMITS.documentBytes) return null;

  const credited = making.credited();
  const evidencePins: readonly EvidencePins[] = [told.pins, creditOf(given.evidencing, draft, credited.of).pins];
  const pins: Pins = {
    ...making.rests,
    form: 1,
    format: CASE_FORMAT,
    checks: CHECKS_VERSION,
    by: ctx.caller,
    draft: draft.draft,
    case: of.case,
    heads,
    stands: [...stands],
    findings: chain.pins,
    materials: making.materialPins(),
    ties: tiesMark(given.organisations, draft.project),
    stakes: sha256(canonicalJson(asJson(stakes))),
    determinations: slots.stated,
    carried: slots.carried,
    leftOut: { ...making.rests.leftOut, ...slots.leftOut },
  };
  return {
    asked,
    document,
    text,
    evidence: { facts, undrawn: [...making.undrawn] },
    cites: citesOf(making),
    absent,
    wants: making.wants,
    withheld,
    files: making.files,
    notes: making.notes,
    pins: pinned(pins),
    evidencePins,
  };
}

/** The document whole, or `null` where something wanted leaves a part that can't be stated. The sentences come first:
 *  one that no case can carry is itself wanted. */
function documentOf(
  making: Making,
  facts: Facts,
  exclusions: CaseDocument["exclusions"],
  withheld: readonly Sha256Hex[],
  publisher: Credit,
  ties: CaseDocument["ties"] | null,
): CaseDocument | null {
  const { draft, as, at, opens } = making.asked;
  const { title, addressed, area, related_work: related } = draft.parts;
  const statements = Object.fromEntries(
    STATEMENTS.map((part) => [part, sentencesStated(making, part)]),
  ) as CaseDocument["statements"];
  const account = sentencesStated(making, "account");
  const readers = readersStated(making);
  const comments = commentsStated(making);
  const thinking = opens === "public" ? thinkingStated(making, withheld) : [];
  for (const part of draft.began) making.draftedPart(part);
  if (ties === null || making.undrawn.size > 0 || making.wants.some(({ want }) => !STATED_STILL.has(want))) return null;
  // Nothing is left out of `facts` here: every part that is `null` for want of reading is in `undrawn`.
  const whole = facts as unknown as Pick<CaseDocument, EvidencePart>;
  return {
    ...whole,
    format: CASE_FORMAT,
    language: "en",
    // A new case is composed as though it had an id already: whoever asked knows by `asked` that it has none.
    case: as?.case ?? NO_CASE_YET,
    edition: as?.edition ?? (draft.stands.as === "new_case" ? 1 : draft.stands.edition),
    project: making.project,
    // What a member hasn't written yet stands empty, and the document's own checks tell of it.
    title: title.words ?? "",
    addressed: addressed.words ?? { to: "", for: "" },
    area: area.words ?? "",
    relatedWork: related.words ?? [],
    publisher,
    preparedAt: making.moment(at),
    ...readers,
    statements,
    account,
    machineDrafts: making.drafted(),
    exclusions,
    ties,
    comments,
    thinking,
  };
}
/** The id that a case composed before it has one is written with, of the form every case's has. */
const NO_CASE_YET = "CASE-2000-0000000000000000" as Id<"CASE">;

/** A case composed whose documents may not be shown: what is made from them is unread. */
function withoutMaterial(made: C.CaseComposed): C.CaseComposed {
  const gone: readonly EvidencePart[] = [
    "chain",
    "findings",
    "materials",
    "calculations",
    "timeline",
    "contradictions",
  ];
  const { facts, undrawn } = made.evidence;
  return {
    ...made,
    document: null,
    text: null,
    evidence: {
      facts: { ...facts, ...Object.fromEntries(gone.map((part) => [part, null])) } as Facts,
      undrawn: [...new Set([...undrawn, ...gone])],
    },
    wants: [
      ...made.wants.filter((one) => one.want !== "readable" || one.part !== "materials"),
      { want: "readable", part: "materials", told: "readers" },
    ],
    files: [],
    notes: [],
  };
}
