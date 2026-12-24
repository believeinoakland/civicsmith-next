// What a review copy is given of a draft's evidence: the case as a publication would state it, composed under the sight
// of whoever draws the copy and judged by the very checks a preparation runs, with what is missing and who may be told.
import { documentFacts, heldDocuments } from "@civicsmith/intake-capture";
import { type Rests, restsOf, withdrawalsWaiting } from "@civicsmith/intake-sources";
import type { Id, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { statementInForce } from "@civicsmith/slice-bias";
import { CASE_LIMITS, writeCaseDocument } from "@civicsmith/slice-case-document";
import type { Composed, CopyEvidence, DraftCite, DraftComposer, EvidencePart } from "@civicsmith/slice-case-drafts";
import { observationsNamed } from "@civicsmith/slice-content";
import { contradictionsChangedAfter } from "@civicsmith/slice-contradiction";
import { basesHeld, questionOf, versionStanding } from "@civicsmith/slice-inquiry";
import { readLook } from "@civicsmith/slice-looks";
import { stancesTaken } from "@civicsmith/slice-projects";
import { publishedCases } from "@civicsmith/slice-publication";
import { gradeFactsOf } from "@civicsmith/substrate-analysis";
import { eventOf } from "@civicsmith/substrate-time";
import type { DeterminationsForCases, StatedInCase } from "../contract.ts";
import { inBatches, isObservation } from "./carried.ts";
import { faultsOf } from "./checks.ts";
import { UNREAD_AS, WANTED_AS } from "./codes.ts";
import { type Composition, compose } from "./compose.ts";
import { FEED_PAGE, FEED_PAGES } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { entered } from "./sight.ts";
import type { PreparingState } from "./state.ts";
import { plain, utf8 } from "./values.ts";

const NOWHERE = {
  finding: null,
  leg: null,
  material: null,
  calculation: null,
  determination: null,
  outcome: null,
  axis: null,
  part: null,
  sentence: null,
  hour: null,
} as const;

const PARTS: readonly EvidencePart[] = [
  "method",
  "team",
  "risk",
  "stakes",
  "previous",
  "bar",
  "findings",
  "chain",
  "materials",
  "calculations",
  "searched",
  "timeline",
  "actions",
  "determinations",
  "outcomes",
  "lens",
  "contradictions",
  "people",
];

/** The evidence as a copy holds it: what nobody has said or acknowledged yet stands as `null`, which the copy lists as
 *  missing, and a part that could not be read is left undrawn. */
function evidenceOf({ document, unread, unacknowledged, wants }: Composition): CopyEvidence {
  const unsaid = new Set(wants.flatMap((one) => (one.want === "how_they_know" ? [one.material] : [])));
  const undrawn = PARTS.filter((part) => unread.has(part) || (part === "risk" && unread.has("actions")));
  const materials = document.materials.map((one) =>
    unsaid.has(one.document) && one.source !== null && "withheld" in one.source
      ? { ...one, source: { ...one.source, knows: null } }
      : one,
  );
  const contradictions = document.contradictions.map((one, at) =>
    unacknowledged.has(at) ? { ...one, acknowledged: null } : one,
  );
  const all = { ...document, materials, contradictions };
  return {
    facts: plain<never>(Object.fromEntries(PARTS.map((part) => [part, undrawn.includes(part) ? null : all[part]]))),
    undrawn,
  };
}

/** What a copy's evidence rests on, kept with it: by it alone is told later whether it may still be shown. */
type Rested = {
  readonly project: Id<string>;
  readonly documents: readonly { readonly document: Id<string>; readonly rests: Rests | null }[];
  readonly versions: readonly { readonly question: Id<string>; readonly version: string }[];
};
function restedOn(state: PreparingState, { asked, materials, gathered }: Composition): Rested {
  return {
    project: asked.shelf.project,
    documents: [...materials.stated.keys()].map((document) => ({ document, rests: standsOn(state, document) })),
    versions: [...gathered.findings.values()].flatMap(({ id, resolved: { version } }) =>
      version === null ? [] : [{ question: id, version }],
    ),
  };
}
const standsOn = (state: PreparingState, document: Id<string>): Rests | null => {
  if (isObservation(document)) return null;
  const read = restsOf(state.given.sources, state.given.whole(), document, "public");
  return read.ok ? read.value : null;
};

/** Whether everything a copy's evidence rests on may still be shown so: held, in use, not limited since to projects this
 *  one is not among, and of a source of whom no less may be told. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function isShowable(state: PreparingState, { project, documents, versions }: Rested): boolean {
  const { capturing, contents, inquiries, sources } = state.given;
  const whole = state.given.whole();
  const ids = documents.map(({ document }) => document);
  const papers = ids.filter((id) => !isObservation(id));
  const facts = inBatches(papers, (some) => documentFacts(capturing, some));
  const held = inBatches(papers, (some) => heldDocuments(capturing, whole, some));
  const accounts = inBatches(ids.filter(isObservation), (some) => observationsNamed(contents, whole, some));
  return (
    facts.every(
      (one) => one !== null && one.state !== "retired" && (one.limitedTo === null || one.limitedTo.includes(project)),
    ) &&
    held.every((one) => one !== null && one.heldFrom === null) &&
    accounts.every(
      (one) => one !== null && one.withdrawn === null && (one.keptTo === null || one.keptTo === project),
    ) &&
    withdrawalsWaiting(sources, ids).length === 0 &&
    documents.every(({ document, rests }) => standsOn(state, document) === rests) &&
    versions.every(({ question, version }) => versionStanding(inquiries, whole, question, version).ok)
  );
}

// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const composerOf = (state: PreparingState): DraftComposer => ({
  compose: async (ctx, draft) => {
    const shelf = state.shelf(draft.project);
    const made = await compose({
      shelf,
      ctx,
      draft,
      opens: "closed",
      publisher: null,
      preparedAt: state.instant(),
      named: null,
    });
    if (utf8(writeCaseDocument(made.document)).length > CASE_LIMITS.documentBytes) return refuse("composed_too_large");
    const faults = await faultsOf(ctx, { document: made.document, now: made });
    const missing: Composed["missing"] = [
      // The person is named to the publisher alone, as the case is checked, and never in a copy.
      ...faults.map(({ name, ...fault }) => (void name, fault) as Composed["missing"][number]),
      ...made.wants.map((want) => ({
        ...NOWHERE,
        ...placeOf(made, want),
        check: want.want === "readable" ? UNREAD_AS[want.part] : WANTED_AS[want.want],
        told: want.told,
      })),
    ];
    return accept({
      evidence: evidenceOf(made),
      cites: made.worded.cites,
      missing,
      absent: made.gathered.entries.filter(({ stands }) => stands === "unseen").map(({ entry }) => entry),
      rests: plain<JsonValue>(restedOn(state, made)),
    });
  },
  // canon:8ghvb1 — Undetermined is a first-class answer
  stands: (rests) => {
    const rested = rests as unknown as Rested;
    return Array.isArray(rested?.documents) && isShowable(state, rested);
  },
  sees: (ctx, project, cites) => {
    const place = entered(state, ctx, project);
    const asking = new Seeing(state, ctx, project);
    return cites.map((cite) => (place !== null || ctx.class === "assistant") && asking.sees(cite));
  },
});

/** Where a thing wanted is, by what the case states it under. */
function placeOf(
  { materials }: Composition,
  want: Composition["wants"][number],
): { readonly material?: Sha256Hex; readonly finding?: string } {
  const document = "document" in want ? want.document : "material" in want ? want.material : null;
  const stated = document === null ? undefined : materials.stated.get(document);
  return stated === undefined ? {} : { material: stated.material.sha256 };
}

// ---- what a caller may cite ----

/** Whether a caller may see what each cite names, each thing looked up once. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
class Seeing {
  readonly #state: PreparingState;
  readonly #ctx: CallContext;
  readonly #project: Id<string>;
  #determined: readonly { readonly determinations: readonly string[]; readonly carried: readonly string[] }[] | null =
    null;

  constructor(state: PreparingState, ctx: CallContext, project: Id<string>) {
    this.#state = state;
    this.#ctx = ctx;
    this.#project = project;
  }

  sees(cite: DraftCite): boolean {
    const { given } = this.#state;
    const ctx = this.#ctx;
    switch (cite.to) {
      case "finding":
        return questionOf(given.inquiries, ctx, cite.question).ok;
      case "leg":
        return this.#hasLeg(cite.question, cite.leg);
      case "material": {
        const [held] = isObservation(cite.document)
          ? observationsNamed(given.contents, ctx, [cite.document])
          : heldDocuments(given.capturing, ctx, [cite.document]);
        return held != null && (cite.capture === null || held.capture === cite.capture);
      }
      case "calculation":
        return gradeFactsOf(given.analysis, ctx, cite.calculation).ok;
      case "timeline":
        return eventOf(given.time, ctx, cite.occurrence).ok;
      case "action": {
        const read = this.#state.outwardActs?.(ctx, this.#project, { draft: "" as never, case: null });
        return read?.named?.includes(cite.action) === true;
      }
      case "determination":
        return this.#read().some(({ determinations }) => determinations.includes(cite.determination));
      case "outcome":
        return this.#read().some(({ carried }) => carried.includes(cite.carried));
      case "look":
        return readLook(given.looks, ctx, cite.look as never).ok;
      case "lens":
        return statementInForce(given.bias, ctx, this.#project, cite.statement).inForce === true;
      case "contradiction":
        return this.#seesConflict(cite.contradiction);
      default:
        return true;
    }
  }

  #hasLeg(question: Id<string>, leg: string): boolean {
    for (let after: string | null = null; ; ) {
      const page = basesHeld(this.#state.given.inquiries, this.#ctx, question, after, 200);
      if (!page.ok) return false;
      if (page.value.items.some(({ legs }) => legs.some((one) => one.leg === leg && one.seen))) return true;
      after = page.value.next;
      if (after === null) return false;
    }
  }

  /** What stands determined on anything the project concluded, for a new case and for each it published. */
  #read() {
    if (this.#determined !== null) return this.#determined;
    const { given, determinations } = this.#state;
    const taken = stancesTaken(given.projects, this.#ctx, this.#project);
    const findings = taken.ok ? ([...taken.value.keys()] as never[]) : [];
    const cases = [null, ...publishedCases(given.publication, this.#project, null, 200).items.map((one) => one.case)];
    this.#determined = cases.flatMap((of) => {
      const read = determinations?.read(this.#ctx, this.#project, { case: of, findings }, NOTHING_STATED) ?? null;
      return read === null
        ? []
        : [{ determinations: read.determinations.map(({ determination }) => determination), carried: read.carried }];
    });
    return this.#determined;
  }

  /** Whether a conflict of that id was found, and the call may see both its sides. */
  #seesConflict(id: string): boolean {
    const { given } = this.#state;
    let after: Parameters<typeof contradictionsChangedAfter>[1] = null;
    for (let pages = 0; pages < FEED_PAGES; pages += 1) {
      const page = contradictionsChangedAfter(given.contradictions, after, FEED_PAGE);
      const found = page.changes.find(({ candidate }) => candidate === id);
      if (found !== undefined) return [found.a, found.b].every((side) => this.#seesSide(side));
      if (page.next === null || page.next === after) return false;
      after = page.next;
    }
    return false;
  }
  #seesSide(side: Parameters<typeof JSON.stringify>[0]): boolean {
    if ("claim" in side) return this.sees({ to: "finding", question: side.claim.question });
    if ("conclusion" in side)
      return (
        entered(this.#state, this.#ctx, side.conclusion.project) !== null &&
        this.sees({ to: "finding", question: side.conclusion.question })
      );
    return !("passage" in side) || this.sees({ to: "material", document: side.passage.document, capture: null });
  }
}
const NOTHING_STATED: StatedInCase = {
  shownBy: () => [{ notCarried: true }],
  finding: () => null,
  accepted: () => null,
  credit: () => ({ level: "team" }),
  moment: (at) => at,
};

export type { DeterminationsForCases };
