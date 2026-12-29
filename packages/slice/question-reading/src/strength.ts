// The strength a call is given: what the method answers of a chain, less what the call may not see, but for the one
// answer on each axis; what it would be otherwise; and what became of a question's own conclusion.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  AXES,
  type Axis,
  type AxisReading,
  GRADING_VERSION,
  gradeFinding,
  type LegFacts,
  type LegReading,
  readQuestionBasis,
  type SetReading,
  type Strength,
  supportOf,
  writeQuestionBasis,
} from "@civicsmith/slice-basis";
import type { VersionUnknown } from "@civicsmith/slice-inquiry";
import type { HeldBasis, HeldLeg, HeldQuestion, LegKey, QuestionUnknown } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { basisAsked, chainRead, type Reading } from "./chain.ts";
import { Gone } from "./gone.ts";
import { FOR_THE_TEAM } from "./legs.ts";
import { basisShown, goneIn, legsSeen } from "./show.ts";
import { State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

type Refusal<K extends string> = { readonly ok: false; readonly code: K } & OffendingItems;
const NO_STANCES: C.ChainAsked["stands"] = new Map();

// ---- what is shown of a strength ----

/** What the parts of an axis are worked out from: each leg the call may see, at what it was read to count for among
 *  all of them, so that the method combines them as it does the whole. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
function partsOf(strength: Strength, facts: readonly LegFacts[], places: readonly number[]): Strength {
  const legs = places.map((place): LegFacts => {
    const { role, ground, hunch } = facts[place] as LegFacts;
    const read = (axis: Axis) => {
      const leg = strength.axes[axis].legs.find((one) => one.leg === place);
      if (leg === undefined || leg.state === "inert") return { state: "unrated", letter: null } as const;
      if (leg.state === "undetermined") return { state: "undetermined", letter: null } as const;
      return { state: "graded", letter: leg.letter, sourceWithheld: leg.sourceWithheld } as const;
    };
    return {
      kind: "published_case",
      role,
      ground,
      hunch,
      own: { capture: [], connection: [] },
      testimony: false,
      inherits: {
        from: "edition",
        strength: { capture: read("capture"), connection: read("connection"), testimony: read("testimony") },
      },
      credit: null,
      sourceWithheld: null,
      independentOf: [],
      applied: [],
    };
  });
  return must(gradeFinding(GRADING_VERSION, new Map([["seen", legs]]), "seen"), "what the call may see of a finding");
}

/** Each axis of a finding of a chain, from the strength the method gives it, less what the call may not see. */
// canon:m3nb22 — A count is a disclosure
function axesShown(chain: C.Chain, question: string, strength: Strength): C.StrengthShown["axes"] {
  const { legs } = chain.findings.get(question) as C.FindingResolved;
  const places = legs.flatMap((one, place) => (one.seen ? [place] : []));
  const parts = partsOf(strength, chain.facts.get(question) as readonly LegFacts[], places);
  const whole = (place: number): LegKey | null => (legs[place]?.seen ? legs[place].leg : null);
  const part = (place: number): LegKey | null => whole(places[place] ?? -1);
  const axisShown = (axis: Axis): C.AxisShown => {
    const read: AxisReading = strength.axes[axis];
    const { needed, grounds } = parts.axes[axis];
    return {
      ...setShown(read, whole),
      needed: needed && setShown(needed, part),
      grounds: grounds.map(({ label, reading }) => ({ label, reading: setShown(reading, part) })),
      legs: read.legs.flatMap((one) =>
        legs[one.leg]?.seen ? [readingShown(chain, one, legs[one.leg]?.leg as LegKey)] : [],
      ),
      sourceWithheld: read.sourceWithheld,
    };
  };
  const [capture, connection, testimony] = AXES.map(axisShown) as [C.AxisShown, C.AxisShown, C.AxisShown];
  return { capture, connection, testimony };
}
const gradedIn = (chain: C.Chain, question: string): Strength =>
  must(gradeFinding(GRADING_VERSION, chain.facts, question), "a chain just read");

/** Whether anything for the finding counts, naming no leg that the call may not see. */
// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
function supportShown(chain: C.Chain, question: string, strength: Strength): C.SupportShown {
  const { legs } = chain.findings.get(question) as C.FindingResolved;
  const { state, legs: places } = supportOf(strength);
  return { state, legs: places.flatMap((place) => (legs[place]?.seen ? [legs[place].leg] : [])) };
}

export const axesRead: typeof C.axesRead = (chain, question) => axesShown(chain, question, gradedIn(chain, question));

/** The strength of the finding a chain was asked for, as the call is given it. */
// canon:m3nb22 — A count is a disclosure
// canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
export function strengthShown(
  { chain }: Pick<Reading, "chain">,
  of: Pick<C.StrengthShown, "question" | "version" | "structure" | "exploration" | "removed">,
): C.StrengthShown {
  const facts = chain.facts.get(of.question) as readonly LegFacts[];
  const { legs, origins } = chain.findings.get(of.question) as C.FindingResolved;
  const strength = gradedIn(chain, of.question);
  return {
    ...of,
    method: strength.version,
    axes: axesShown(chain, of.question, strength),
    support: supportShown(chain, of.question, strength),
    hunches: facts.filter((one, place) => one.hunch && legs[place]?.seen).length,
    ungraded: strength.ungraded.flatMap((place) => (legs[place]?.seen ? [legs[place].leg] : [])),
    origins,
    conditions: [...chain.findings.values()].flatMap((finding) =>
      finding.legs.flatMap(({ leg, seen, conditions }) =>
        seen && conditions.length > 0 ? [{ question: finding.question, leg, conditions }] : [],
      ),
    ),
    withheld: !chain.seen,
  };
}
const setShown = (read: SetReading, keyOf: (place: number) => LegKey | null): C.SetShown => ({
  state: read.state,
  letter: read.letter,
  setBy: read.state === "graded" ? keyOf(read.setBy) : null,
  undeterminedAt: read.state === "undetermined" ? read.undeterminedAt.flatMap((place) => keyOf(place) ?? []) : [],
});
/** One leg's reading, the way down to what sets it ending at the last the call may see. */
function readingShown(chain: C.Chain, read: LegReading, leg: LegKey): C.LegReadingShown {
  const { role, ground, sourceWithheld } = read;
  const said = { leg, role, ground, sourceWithheld };
  if (read.state !== "counted") return { ...said, state: read.state, why: read.why } as C.LegReadingShown;
  const beneath: { readonly question: C.StrengthShown["question"]; readonly leg: LegKey }[] = [];
  for (const step of read.beneath) {
    const finding = chain.findings.get(step.finding);
    const under = finding?.legs[step.leg];
    if (finding === undefined || !under?.seen) break;
    beneath.push({ question: finding.question, leg: under.leg });
  }
  return { ...said, state: "counted", letter: read.letter, loweredBy: read.loweredBy, beneath };
}

/** Whether a member has said how the legs belong together: whoever wrote a version did; nobody has of an account the
 *  machine only suggests. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
const structureOf = (question: HeldQuestion, basis: HeldBasis): C.StrengthShown["structure"] =>
  basis === question.live
    ? question.structure === null
      ? "not_stated"
      : "stated"
    : "proposal" in basis
      ? "not_stated"
      : "stated";

type Named = { readonly question: string; readonly version: string | null };
// canon:sj4p0p — How strength is read
export async function strengthRun(
  state: State,
  ctx: CallContext,
  asked: Named & { readonly asPublished: boolean },
): Promise<Outcome<C.StrengthShown, QuestionUnknown | VersionUnknown>> {
  const named = basisAsked(state, ctx, asked);
  if (!named.ok) return named;
  const { question, basis } = named.value;
  const { version } = asked;
  const audience = asked.asPublished ? ("public" as const) : ("team" as const);
  const read = await chainRead(state, ctx, { question, basis, version, stands: NO_STANCES, audience, credits: [] });
  return accept(
    strengthShown(read, {
      question: question.id,
      version,
      structure: structureOf(question, basis),
      exploration: false,
      removed: await goneIn(state, ctx, read.walked),
    }),
  );
}

// ---- what it would be otherwise ----

type Tried = Named & {
  readonly without: readonly string[];
  readonly grounds: readonly Pick<C.GroundAsked, "label" | "legs">[] | null;
};

// canon:nkb9cw — A "what if" over a basis is exploration, never a record value
export async function whatIfRun(
  state: State,
  ctx: CallContext,
  asked: Tried,
): Promise<
  Outcome<C.StrengthShown, QuestionUnknown | VersionUnknown | C.StructureUnstated | C.GroupingRefused, OffendingItems>
> {
  const named = basisAsked(state, ctx, asked);
  if (!named.ok) return named;
  const { question, basis } = named.value;
  const structure = structureOf(question, basis);
  if (asked.grounds !== null && structure === "not_stated") return refuse("structure_unstated");
  const seen = legsSeen(state, ctx, basis.legs);
  const known = new Map(basis.legs.flatMap((leg, place) => (seen[place] ? [[String(leg.leg), leg] as const] : [])));
  for (const leg of asked.without) if (!known.has(leg)) return refused("leg_unknown", "leg", leg);
  const grouped = asked.grounds === null ? null : grouping(question, known, asked.grounds);
  if (grouped !== null && !grouped.ok) return grouped;
  const legs = basis.legs.flatMap((leg, place): readonly HeldLeg[] => {
    if (asked.without.includes(leg.leg)) return [];
    if (grouped === null) return [leg];
    // A leg the call can't see can't be named by it: it stays in a set that keeps its label, and is needed otherwise.
    const kept = !seen[place] && leg.ground !== null && [...grouped.value.values()].includes(leg.ground);
    return [{ ...leg, ground: kept ? leg.ground : (grouped.value.get(leg.leg) ?? null) }];
  });
  const { version } = asked;
  const tried = { ...basis, legs };
  const read = await chainRead(state, ctx, { ...FOR_THE_TEAM, question, basis: tried, version, stands: NO_STANCES });
  const removed = await goneIn(state, ctx, read.walked);
  return accept(strengthShown(read, { question: question.id, version, structure, exploration: true, removed }));
}
const refused = <K extends C.GroupingRefused>(code: K, name: "leg" | "ground", value: string): Refusal<K> =>
  refuse(code, { facts: [{ name, value }] });

/** The set each leg would be in, by its key, or why the grouping cannot stand. */
function grouping(
  question: HeldQuestion,
  known: ReadonlyMap<string, HeldLeg>,
  grounds: NonNullable<Tried["grounds"]>,
): Outcome<ReadonlyMap<string, string>, C.GroupingRefused, OffendingItems> {
  const within = new Map<string, string>();
  const labels = new Set<string>();
  for (const { label, legs } of grounds) {
    if (labels.has(label) || !labelStands(question, label)) return refused("ground_label_refused", "ground", label);
    labels.add(label);
    if (legs.length === 0) return refused("ground_empty", "ground", label);
    for (const leg of legs) {
      const held = known.get(leg);
      if (held === undefined) return refused("leg_unknown", "leg", leg);
      if (within.has(leg)) return refused("leg_twice_grouped", "leg", leg);
      if (held.role !== "supports") return refused("cutting_leg_in_ground", "leg", leg);
      within.set(leg, label);
    }
  }
  return accept(within);
}
/** Whether a set of reasons may have this label, as `slice/basis` judges one that a document is to hold. */
function labelStands(question: HeldQuestion, label: string): boolean {
  // It writes no text of several lines, which no label is.
  if (/[\r\n]/.test(label)) return false;
  const ground = { label, assertedBy: "nobody", at: question.at, statement: null };
  const fields = writeQuestionBasis({ live: { legs: [], grounds: [ground] }, versions: [] });
  const read = readQuestionBasis(question.id, fields, "being_written");
  return read.ok || !read.faults.some((one) => one.code === "ground_label_refused");
}

// ---- a question as it was just written ----

export const basisRead: typeof C.basisRead = async (reading, ctx, question, asked) => {
  const state = State.of(reading);
  const basis = asked === "live" ? question.live : asked;
  const version = asked === "live" ? null : "proposal" in asked ? asked.proposal : asked.name;
  const read = await chainRead(state, ctx, { ...FOR_THE_TEAM, question, basis, version, stands: NO_STANCES });
  const structure = structureOf(question, basis);
  const gone = new Gone(state, ctx);
  const removed = await goneIn(state, ctx, read.walked, { gone });
  return {
    basis: await basisShown(state, ctx, question, read.walked, basis, gone),
    strength: strengthShown(read, { question: question.id, version, structure, exploration: false, removed }),
  };
};

// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const conclusionRead: typeof C.conclusionRead = async (reading, ctx, question) => {
  const state = State.of(reading);
  const { conclusion } = question;
  if (conclusion === null)
    throw new TypeError("question-reading: the question has no conclusion of its own that stands");
  // One older than versions stands on none, so nothing is known of its legs.
  const basis = question.versions.find((one) => one.name === conclusion.version);
  if (basis === undefined) return { ...conclusion, conditions: [], support: { state: "undetermined", legs: [] } };
  const asked = { ...FOR_THE_TEAM, question, basis, version: conclusion.version, stands: NO_STANCES };
  const { chain } = await chainRead(state, ctx, asked);
  const { legs } = chain.findings.get(question.id) as C.FindingResolved;
  const conditions = legs.flatMap(({ leg, seen, conditions: told }) =>
    seen && told.length > 0 ? [{ leg, conditions: told }] : [],
  );
  return { ...conclusion, conditions, support: supportShown(chain, question.id, gradedIn(chain, question.id)) };
};
