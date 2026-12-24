// The case a draft would make, whole: the case document as this owner would sign it now, with what is wanted before it
// could be, what its owner is shown, and what each part was read from. It writes nothing. What is wanted leaves a
// stand-in where it would stand, so that everything else is judged all the same.
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import {
  type Axis,
  againstBar,
  type FrozenStrength,
  freezeStrength,
  GRADING_VERSION,
  gradeChain,
} from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CaseDay,
  type CaseDocument,
  type CaseFinding,
  type CaseLeg,
  CHECKS_VERSION,
  type ChainFinding,
  type Credit,
  chainFacts,
  type MachineDraft,
  recordsNamed,
  type ShownBy,
} from "@civicsmith/slice-case-document";
import {
  type DraftWhole,
  type EvidencePart,
  type LeftOut,
  type StatementAsked,
  statementFacts,
} from "@civicsmith/slice-case-drafts";
import type { ImportedFindingRef } from "@civicsmith/slice-import";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { weeksToOpen } from "@civicsmith/slice-network";
import type { OpenedTo } from "@civicsmith/slice-projects";
import { publicAddressOf } from "@civicsmith/slice-public-read";
import {
  type EditionRef,
  editionAsSigned,
  editionsNaming,
  findingEdition,
  nextEdition,
} from "@civicsmith/slice-publication";
import type {
  CaseNotice,
  CaseWant,
  DeterminationsForCases,
  FindingWeighed,
  RecordEvidence,
  StatedInCase,
} from "../contract.ts";
import { ackOf, askedAgainAt, OF_MATTER } from "./acks.ts";
import * as B from "./beside.ts";
import { type CalculationStated, calculationsOf } from "./calculations.ts";
import { gather, isObservation } from "./carried.ts";
import { acceptedAs, bodyOf, chainOfCase, digestOf, type FindingStated, keyOfFinding, standardsRead } from "./chain.ts";
import { asCredit, Credits, contributionsOf, creditOfKey, type InForce } from "./credit-rows.ts";
import { caseOf, editionKey } from "./editions.ts";
import { type Gathered, heldText } from "./gather.ts";
import { daysWithheld, type Materials, materialsOf, type Stated } from "./materials.ts";
import { lookNamed, searchedFor } from "./searched.ts";
import { looksCited, type Worded, worded } from "./sentences.ts";
import { momentBy } from "./sources.ts";
import type { Shelf } from "./state.ts";
import { keyOf } from "./values.ts";

/** What is composed: a draft as it was read; how far the project's thinking would be opened; who would publish it, or
 *  `null` for a copy, which names nobody; the instant it is prepared at; and the edition it was named for, or `null`
 *  where nobody has prepared it. */
export type Asked = {
  readonly shelf: Shelf;
  readonly ctx: CallContext;
  readonly draft: DraftWhole;
  readonly opens: OpenedTo;
  readonly publisher: Actor | null;
  readonly preparedAt: Instant;
  readonly named: EditionRef | null;
};

export type CreditUsed = { readonly key: string; readonly member: Actor } & InForce;
export type Composition = {
  readonly asked: Asked;
  readonly document: CaseDocument;
  readonly wants: readonly CaseWant[];
  readonly notices: readonly CaseNotice[];
  readonly gathered: Gathered;
  readonly materials: Materials;
  readonly findings: readonly FindingStated[];
  readonly weighed: readonly FindingWeighed[];
  readonly calculations: readonly CalculationStated[];
  readonly unreadCalculations: readonly Id<"CALC">[];
  readonly worded: Worded;
  readonly conflicts: readonly B.Conflict[];
  readonly unacknowledged: ReadonlySet<number>;
  readonly concerns: B.TiesStated["concerns"];
  /** Every level in force that the case came to state so far, and what credits a member and states an instant in it. */
  readonly credits: () => readonly CreditUsed[];
  readonly credit: (member: Actor) => Credit;
  readonly moment: ReturnType<typeof momentBy>;
  readonly determined: ReturnType<DeterminationsForCases["read"]>;
  readonly bodies: ReadonlyMap<Id<"STD">, Id<"ENT"> | null>;
  readonly days: ReadonlySet<CaseDay>;
  readonly unread: ReadonlySet<EvidencePart>;
  readonly statement: LeftOut;
  /** How a member's own matter is shown to its owner, `null` for any other project; and the documents of which what
   *  confirms them was asked for again. */
  readonly ownMatterShown: string | null;
  readonly askedAgain: ReadonlySet<string>;
};

const UNNAMED = "0000000000000000";
const NO_ACT = { read: [], leftOut: { writer: 0, publisher: 0, undetermined: 0 }, draft: null } as const;

export async function compose(asked: Asked): Promise<Composition> {
  const { shelf, ctx, draft, publisher, preparedAt } = asked;
  const { state, project } = shelf;
  const { given } = state;
  const wants: CaseWant[] = [];
  const notices: CaseNotice[] = [];
  const unread = new Set<EvidencePart>();

  const gathered = await gather(shelf, ctx, draft);
  for (const { entry, stands } of gathered.entries) {
    if (stands === "unseen") wants.push({ told: "owners", want: "in_your_sight", entry });
    if (stands === "unread") unread.add("chain");
  }
  const members = gathered.entries.filter(({ stands }) => stands === "stated");

  // Whether a source is withheld is judged first: every when beside such material turns on it.
  const documents = [...gathered.documents.values()];
  const days = daysWithheld(shelf, ctx, documents);
  const moment = momentBy(days);

  // ---- how members are credited ----
  const credits = new Credits(shelf, editionKey(shelf, draft.draft, draft.stands));
  const used = new Map<string, CreditUsed>();
  const unchosen = new Set<Actor>();
  const note = (key: string, member: Actor): InForce | null => {
    const inForce = credits.of({ key, member });
    if (inForce !== null) used.set(`${key} ${member}`, { key, member, ...inForce });
    return inForce;
  };
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  const credit = (member: Actor): Credit => {
    const chosen = note("everything_else", member);
    if (chosen === null) unchosen.add(member);
    return asCredit(chosen);
  };
  const wanted = new Set<string>();
  for (const contribution of contributionsOf(state, ctx, documents)) {
    const { key } = contribution;
    const inForce = note(key, contribution.member);
    const told = key.startsWith("attested") ? ("owners" as const) : ("members" as const);
    const of = creditOfKey(key) as Extract<CaseWant, { readonly want: "credit_asked" }>["for"];
    const want: CaseWant | null =
      inForce === null
        ? { told, want: "credit", for: of }
        : inForce.kept !== null && credits.asked(contribution) === null
          ? { told, want: "credit_asked", for: of }
          : null;
    if (want !== null && !wanted.has(keyOf(want))) {
      wanted.add(keyOf(want));
      wants.push(want);
    }
  }
  const published = publisher === null ? null : note("publishing", publisher);
  if (published === null) wants.push({ told: "members", want: "credit", for: "publishing" });
  const publisherCredit = asCredit(published);

  // ---- the evidence ----
  const standards = await standardsRead(state, ctx, gathered.findings.values());
  const composing = {
    shelf,
    ctx,
    draft: draft.draft,
    credits,
    credit,
    days,
    moment,
    graded: gradedBy(gathered),
    restricted: restrictedBy(gathered, standards),
  };
  const materials = await materialsOf(composing, documents);
  wants.push(...materials.wants);
  notices.push(...materials.notices);
  if (materials.unstated.size > 0) unread.add("materials");
  const memberIds = new Set(members.map(({ question }) => question));
  const chainIn = {
    state,
    ctx,
    project,
    gathered,
    stated: materials.stated,
    credit,
    moment,
    members: memberIds,
    standards,
  };
  const chained = await chainOfCase(chainIn);
  wants.push(...chained.wants);
  const says = new Map(
    (draft.parts.disclosures.words ?? []).flatMap(({ of, says: words }) =>
      "unseen" in of ? [] : [["contradiction" in of ? of.contradiction : of.calculation, words] as const],
    ),
  );
  const calculated = await calculationsOf(
    { state, ctx, stated: materials.stated, moment, disclosed: says },
    gathered.calculations.values(),
  );
  for (const { calculation } of calculated.stated)
    if (calculation.methodNote !== null) notices.push({ notice: "method_note", calculation: calculation.calculation });

  // ---- what stands beside ----
  const lens = B.manifestOf(state, ctx, B.lensNow(state, ctx, project), (id) =>
    isPublicDocument(shelf, id, materials.stated),
  );
  if (lens === null) unread.add("lens");
  const bar = B.barFor(state, ctx, project, moment);
  if (bar === undefined) unread.add("bar");
  const stakes = B.stakesFor(state, project, moment);
  if (stakes === null) unread.add("stakes");
  const { conflicts, isWhole } = await B.conflictsOf(
    state,
    ctx,
    project,
    chained.findings
      .filter(({ id }) => memberIds.has(id))
      .map(({ id, finding }) => ({ question: id, version: finding.version })),
  );
  if (!isWhole) unread.add("contradictions");
  const disclosed = B.contradictionsFor(shelf, draft.draft, conflicts, {
    findings: gathered.findings,
    stated: materials.stated,
    credit,
    moment,
    says,
    preparedAt,
  });
  wants.push(...disclosed.wants);
  notices.push(...disclosed.notices);
  notices.push(
    ...B.foundWrong(
      state,
      ctx,
      project,
      [...gathered.findings.values()].filter(({ id }) => memberIds.has(id)),
    ),
  );
  const entities = B.concernedIn(gathered);
  const timeline = B.timelineFor(state, ctx, entities, listed(materials.stated, gathered));
  if (!timeline.isWhole) unread.add("timeline");
  if (timeline.leftOut > 0) notices.push({ notice: "timeline_left_out", events: timeline.leftOut });
  const ownCase =
    asked.named?.case ?? (draft.stands.as === "new_case" ? caseOf(shelf, draft.draft) : draft.stands.case);
  const acts = state.outwardActs?.(ctx, project, { draft: draft.draft, case: ownCase }) ?? null;
  if (acts === null) unread.add("actions");

  // ---- the document ----
  const next = ownCase === null ? null : nextEdition(given.publication, ownCase);
  const edition = asked.named?.edition ?? next?.edition ?? 1;
  const previous = next === null || next.edition !== edition ? null : next.previous;
  const looks = looksCited(draft.parts).flatMap((id) => {
    const look = lookNamed(state, ctx, id, moment);
    return look === null ? [] : [{ id, look }];
  });
  const statement = draft.parts.left_out.words ?? { sentences: [], exclusions: [] };
  const ties = await B.tiesFor(
    state,
    ctx,
    project,
    entities,
    {
      member: publisher ?? ctx.caller,
      credit: publisherCredit,
      at: preparedAt,
    },
    moment,
  );
  if (!ties.isWhole) unread.add("people");
  const team = given.team();
  const address = publicAddressOf(given.publicRead, { at: "team" });
  if (team === null) unread.add("team");
  if (address === null) wants.push({ told: "readers", want: "team_address" });
  const listedMaterials = [...listed(materials.stated, gathered).values()].map(({ material }) => material);
  const chain = chained.findings.map(({ finding }) => finding);
  const determined = determinedFor(state.determinations, {
    ctx,
    project,
    of: { case: ownCase, findings: [...memberIds] },
    stated: statedIn(
      chain,
      gathered,
      materials.stated,
      calculated.stated,
      credit,
      moment,
      await acceptedIn(shelf, ctx, gathered, moment),
    ),
  });
  if (determined === null) for (const part of ["determinations", "outcomes"] as const) unread.add(part);
  if (determined?.unseen === true)
    for (const { entry } of members.slice(0, 1)) wants.push({ told: "owners", want: "in_your_sight", entry });
  const words = worded(
    {
      findings: gathered.findings,
      stated: materials.stated,
      calculations: new Set(calculated.stated.map(({ calculation }) => calculation.calculation)),
      events: timeline.events,
      acts: acts?.named ?? [],
      determinations: determined?.determinations.map(({ determination }) => determination) ?? [],
      outcomes: determined?.carried ?? [],
      looks: looks.map(({ id }) => id),
      exclusions: statement.exclusions.map(({ key }) => key),
      statements: new Set(lens?.statements.map(({ id }) => id) ?? []),
      conflicts: disclosed.at,
      hasPrevious: previous !== null,
    },
    draft.parts,
  );
  if (!words.isFactual) wants.push({ told: "readers", want: "factual_only" });
  const facts: CaseDocument = {
    format: CASE_FORMAT,
    language: "en",
    method: { grading: GRADING_VERSION, checks: CHECKS_VERSION },
    team: { slug: team ?? ("team" as CaseDocument["team"]["slug"]), address: address ?? "" },
    case: ownCase ?? (`CASE-${preparedAt.slice(0, 4)}-${UNNAMED}` as Id<"CASE">),
    edition,
    project,
    title: draft.parts.title.words ?? "",
    addressed: draft.parts.addressed.words ?? { to: "", for: "" },
    area: draft.parts.area.words ?? "",
    risk: acts?.risk ?? "undetermined",
    stakes: stakes ?? { team: null, matter: null },
    relatedWork: draft.parts.related_work.words ?? [],
    previous,
    publisher: publisherCredit,
    preparedAt: moment(preparedAt),
    statementWriter: { undetermined: true },
    acknowledgments: NO_ACT,
    statements: words.statements,
    account: words.account,
    machineDrafts: draftedBy(draft.began, gathered, determined?.drafted ?? []),
    exclusions: statement.exclusions.map(({ what, why }) => ({ what, why })),
    bar: bar ?? null,
    findings: [],
    chain,
    // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
    materials: listedMaterials.sort((a, b) => (a.sha256 < b.sha256 ? -1 : 1)),
    calculations: calculated.stated.map(({ calculation }) => calculation),
    searched: searchedFor(
      state,
      ctx,
      documents.filter(({ isWorkbook }) => !isWorkbook),
      materials.unstated.size,
      preparedAt,
      moment,
      looks.map(({ look }) => look),
    ),
    timeline: { theyDid: timeline.theyDid, weDid: weDid(acts?.acts ?? []) },
    actions: acts?.acts ?? [],
    determinations: determined?.determinations ?? [],
    outcomes: determined?.outcomes ?? [],
    lens: lens ?? { sets: [], statements: [], fingerprint: sha256(""), pinsNotAdopted: [] },
    contradictions: disclosed.contradictions,
    people: words.people,
    ties: publisher === null ? [] : ties.ties,
    comments: draft.comments
      .filter(({ included, text }) => included && text !== null)
      .map(({ by, at, text }) => ({
        by: "member" in by ? credit(by.member) : { recipient: by.recipient ?? "A reader outside the team" },
        at: moment(at),
        text: text ?? "",
      })),
    thinking: asked.opens === "public" ? B.thinkingFor(state, project, materials.stated.values(), credit, moment) : [],
  };
  const graded = withStrengths(facts, shelf, members);
  const document: CaseDocument = {
    ...graded.document,
    ...attributedStatement(asked, statement, credit, moment),
  };

  // ---- what the owner says of a member's own matter ----
  // canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
  let ownMatterShown: string | null = null;
  if (given.ownMatter(project)) {
    const shown = sha256(
      keyOf([
        document.title,
        document.account,
        document.statements,
        document.people,
        document.chain,
        document.materials.map((one) => one.sha256),
      ]),
    );
    ownMatterShown = shown;
    if (ackOf(shelf, draft.draft, OF_MATTER)?.shown !== shown)
      wants.push({ told: "owners", want: "own_matter_stated", shown: shown as never });
  }
  for (const part of unread) wants.push({ told: "members", want: "readable", part });

  notices.push(...besideNotices(document, gathered, chained.findings, memberIds, unchosen.size, determined));
  notices.push(...toldBefore(shelf, materials.stated.values()));
  const whole = documents.flatMap(({ document: id }) => {
    const one = materials.stated.get(id);
    return one !== undefined && !isObservation(id) && one.material.travels.as === "whole" ? [id] : [];
  });
  if (whole.length > 0) notices.push({ notice: "republishes", documents: whole });
  if (publisher !== null) {
    const weeks = weeksToOpen(
      given.network,
      ctx,
      project,
      recordsNamed(document).map(({ id }) => id),
    );
    notices.push({ notice: "opens_weeks", weeks });
  }
  return {
    asked,
    document,
    wants,
    notices,
    gathered,
    materials,
    findings: chained.findings,
    weighed: graded.weighed,
    calculations: calculated.stated,
    unreadCalculations: calculated.unread,
    worded: words,
    conflicts,
    unacknowledged: disclosed.unacknowledged,
    concerns: ties.concerns,
    credits: () => [...used.values()].sort((a, b) => (keyOf([a.key, a.member]) < keyOf([b.key, b.member]) ? -1 : 1)),
    credit,
    moment,
    determined,
    bodies: new Map(
      [...gathered.findings.values()].flatMap((finding) =>
        finding.legs.flatMap((leg) =>
          leg.kind === "standard" ? [[leg.target.norm, bodyOf({ state, ctx }, finding)] as const] : [],
        ),
      ),
    ),
    days,
    unread,
    statement,
    ownMatterShown,
    askedAgain: new Set(
      documents.map(({ document: id }) => id).filter((id) => askedAgainAt(shelf, draft.draft, id) !== null),
    ),
  };
}

/** The documents a case lists: all it rests on but a workbook, which it carries with its calculation. */
const listed = (stated: ReadonlyMap<Id<string>, Stated>, { documents }: Gathered): ReadonlyMap<Id<string>, Stated> =>
  new Map([...stated].filter(([id]) => documents.get(id)?.isWorkbook === false));

/** The letter each document's capture was graded by in the legs that rest on it. */
function gradedBy({ findings }: Gathered): ReadonlyMap<Id<string>, "A" | "B" | "C"> {
  const graded = new Map<Id<string>, "A" | "B" | "C">();
  for (const { legs, facts } of findings.values())
    for (const [at, leg] of legs.entries()) {
      if (leg.kind !== "content") continue;
      const letter = facts[at]?.own.capture.find(({ kind }) => kind === "document_capture")?.letter ?? null;
      if (letter !== null && letter !== "D") graded.set(leg.target.document, letter);
    }
  return graded;
}

/** The documents that hold the text of a standard not known to be free to publish, with how each is cited. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
function restrictedBy({ findings }: Gathered, standards: Awaited<ReturnType<typeof standardsRead>>) {
  const restricted = new Map<
    Id<string>,
    { readonly citedAs: string; readonly access: "reading_room" | "paywalled" | "undetermined" }
  >();
  for (const { legs } of findings.values())
    for (const leg of legs) {
      if (leg.kind !== "standard" || leg.norm === null || leg.norm.held.state !== "text") continue;
      const known = standards.get(leg.norm.id);
      if (known === undefined || known.access === "free") continue;
      for (const { document } of heldText(leg.norm))
        restricted.set(document, { citedAs: known.citedAs, access: known.access });
    }
  return restricted;
}

/** Whether a document may be named to the public: the case itself states it, or an edition already published does. */
// canon:6n229v — The printed evidence cites only public material and counts what is withheld
function isPublicDocument(shelf: Shelf, id: Id<string>, stated: ReadonlyMap<Id<string>, Stated>): boolean {
  const mine = stated.get(id);
  if (mine !== undefined) return !mine.isWithheld;
  return editionsNaming(shelf.state.given.publication, { id }, null, 1).items.some(({ withheld }) => withheld === null);
}

/** The team's own acts with a date, as its record holds them, in the lane kept apart from what others did. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
const weDid = (acts: CaseDocument["actions"]): CaseDocument["timeline"]["weDid"] =>
  acts.flatMap(({ what, when }) => (when === null ? [] : [{ when, what, source: "team_record" as const }]));

/** The findings of the case with their strength, read from the document alone as a stranger would; and what each leg
 *  needs beside it, said only of one that can't stand by itself. */
// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
function withStrengths(
  facts: CaseDocument,
  shelf: Shelf,
  members: Gathered["entries"],
): { readonly document: CaseDocument; readonly weighed: readonly FindingWeighed[] } {
  const read = chainFacts(facts);
  const chain = facts.chain.map(
    (finding): ChainFinding => ({
      ...finding,
      legs: finding.legs.map((leg, at): CaseLeg => {
        const fact = read.get(finding.key)?.[at];
        const needs = fact?.credit === "team" || fact?.credit === "project" || fact?.sourceWithheld != null;
        return needs ? leg : { ...leg, facts: { ...leg.facts, independentOf: [] } };
      }),
    }),
  );
  const document = { ...facts, chain };
  const graded = gradeChain(GRADING_VERSION, chainFacts(document));
  const byKey = new Map(chain.map((one) => [one.key, one]));
  const findings: CaseFinding[] = [];
  const weighed: FindingWeighed[] = [];
  for (const { question, role } of members) {
    const key = keyOfFinding(question);
    const finding = byKey.get(key);
    const strength = graded.ok ? graded.value.get(key) : undefined;
    if (finding === undefined || strength === undefined) continue;
    const digest = digestOf(finding);
    const frozen: FrozenStrength = freezeStrength(strength);
    findings.push({
      key,
      role,
      edition: findingEdition(shelf.state.given.publication, question, digest),
      sha256: digest,
      strength: frozen,
    });
    const stands = againstBar(facts.bar, frozen);
    weighed.push({
      finding: question,
      key,
      role,
      strength: frozen,
      // canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
      below: role === "relied_on" && stands.stands === "short" ? stands.on : [],
    });
  }
  return { document: { ...document, findings }, weighed };
}

/** Who wrote the statement of what was left out and who read it, for the edition the draft was named for. */
// canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
export function attributedStatement(
  { shelf, draft, publisher, named, ctx }: Asked,
  statement: LeftOut,
  credit: (member: Actor) => Credit,
  moment: ReturnType<typeof momentBy>,
): Pick<CaseDocument, "statementWriter" | "acknowledgments"> {
  const of: StatementAsked = {
    project: shelf.project,
    statement,
    named: named === null ? null : { draft: draft.draft, as: named },
    publisher: publisher ?? ctx.caller,
  };
  const facts = statementFacts(shelf.state.given.caseDrafts, of);
  return {
    statementWriter:
      "undetermined" in facts.writer ? facts.writer : { by: credit(facts.writer.by), from: facts.writer.from },
    acknowledgments: {
      read: facts.read.map(({ by, at }) => ({ by: "member" in by ? credit(by.member) : by, at: moment(at) })),
      leftOut: facts.leftOut,
      draft: facts.draft === null ? null : { tiedBy: credit(facts.draft.by), at: moment(facts.draft.at) },
    },
  };
}

/** The parts that began as a machine's draft: those of the draft, and each finding whose reasons or falsifier did. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function draftedBy(
  began: readonly MachineDraft[],
  { findings }: Gathered,
  determined: readonly MachineDraft[],
): readonly MachineDraft[] {
  const ofFindings = [...findings.values()].flatMap(({ id, resolved, stance }): MachineDraft[] => {
    const marks = [
      ...resolved.grounds.map(({ drafted }) => drafted),
      stance?.stance.conclusion?.falsifierDrafted ?? null,
    ].filter((mark) => mark !== null);
    return marks.length === 0
      ? []
      : [{ part: { finding: keyOfFinding(id) }, then: marks.some(({ edited }) => edited) ? "revised" : "adopted" }];
  });
  const byPart = new Map<string, MachineDraft>();
  for (const one of [...began, ...ofFindings, ...determined]) {
    const held = byPart.get(keyOf(one.part));
    byPart.set(
      keyOf(one.part),
      held === undefined || held.then === one.then ? one : { part: one.part, then: "revised" },
    );
  }
  return [...byPart.values()];
}

// ---- what the team determined ----

function determinedFor(
  given: DeterminationsForCases | null,
  on: {
    readonly ctx: CallContext;
    readonly project: Id<string>;
    readonly of: Parameters<DeterminationsForCases["read"]>[2];
    readonly stated: StatedInCase;
  },
): ReturnType<DeterminationsForCases["read"]> {
  return given === null ? null : given.read(on.ctx, on.project, on.of, on.stated);
}

/** The acceptances in force of every other team's finding the case comes to rest on, as it states them. */
async function acceptedIn(shelf: Shelf, ctx: CallContext, { findings }: Gathered, moment: ReturnType<typeof momentBy>) {
  const { state } = shelf;
  const accepted = new Map<string, ReturnType<typeof acceptedAs>["stated"]>();
  for (const { legs } of findings.values())
    for (const leg of legs)
      if (leg.kind === "imported_finding" && leg.accepted !== null)
        accepted.set(keyOf(leg.target), acceptedAs({ state, moment }, leg.accepted).stated);
  return accepted;
}

function statedIn(
  chain: readonly ChainFinding[],
  gathered: Gathered,
  stated: ReadonlyMap<Id<string>, Stated>,
  calculations: readonly CalculationStated[],
  credit: (member: Actor) => Credit,
  moment: ReturnType<typeof momentBy>,
  accepted: ReadonlyMap<string, ReturnType<typeof acceptedAs>["stated"]>,
): StatedInCase {
  const byKey = new Map(chain.map((one) => [one.key, one]));
  const shownBy = (evidence: RecordEvidence): ShownBy => {
    if ("question" in evidence) {
      const key = keyOfFinding(evidence.question);
      return byKey.has(key) ? { to: "finding", finding: key } : { notCarried: true };
    }
    if ("calculation" in evidence)
      return calculations.some(({ calculation }) => calculation.calculation === evidence.calculation)
        ? { to: "calculation", calculation: evidence.calculation }
        : { notCarried: true };
    const { document, address } = evidence.piece;
    // A leg that quotes the very piece shows more than the document it stands in.
    for (const { id, legs } of gathered.findings.values()) {
      const leg = legs.findIndex(
        (one) => one.kind === "content" && one.target.document === document && one.target.address === address,
      );
      if (leg !== -1 && byKey.has(keyOfFinding(id))) return { to: "leg", finding: keyOfFinding(id), leg };
    }
    const material =
      gathered.documents.get(document)?.isWorkbook === false ? stated.get(document)?.material : undefined;
    return material === undefined ? { notCarried: true } : { to: "material", material: material.sha256 };
  };
  return {
    shownBy: (evidence) => [...new Map(evidence.map(shownBy).map((one) => [keyOf(one), one])).values()],
    finding: (question, digest: Sha256Hex | null) => {
      const finding = byKey.get(keyOfFinding(question));
      return finding !== undefined && (digest === null || digestOf(finding) === digest) ? finding.key : null;
    },
    accepted: (finding: ImportedFindingRef) => accepted.get(keyOf(finding)) ?? null,
    credit,
    moment,
  };
}

// ---- what the owner is shown ----

/** What an earlier edition told of a source that this case withholds, which nothing takes back. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
function toldBefore(shelf: Shelf, stated: Iterable<Stated>): readonly CaseNotice[] {
  const { publication } = shelf.state.given;
  return [...stated].flatMap(({ document, isWithheld }) => {
    if (!isWithheld) return [];
    return editionsNaming(publication, { id: document }, null, 200).items.flatMap(({ at }): CaseNotice[] => {
      const signed = editionAsSigned(publication, at);
      const material = signed.ok ? signed.value.document.materials.find((one) => one.document === document) : undefined;
      if (material === undefined) return [];
      const isNamed = material.source !== null && "named" in material.source;
      const isTold = material.attestations.some((one) => one.by === "timestamp" && "at" in one);
      return isNamed || isTold ? [{ notice: "told_before", document, at }] : [];
    });
  });
}

function besideNotices(
  document: CaseDocument,
  { findings }: Gathered,
  stated: readonly FindingStated[],
  members: ReadonlySet<QuestionId>,
  unchosen: number,
  determined: ReturnType<DeterminationsForCases["read"]>,
): readonly CaseNotice[] {
  const notices: CaseNotice[] = [];
  for (const { id, debt } of stated) {
    const look = findings.get(id)?.stance?.lookAgain;
    if (members.has(id) && look !== undefined && (look.causes.length > 0 || look.unread.length > 0 || look.withheld))
      notices.push({ notice: "look_again", finding: id, lookAgain: look as never });
    // canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
    if (debt === "open" || debt === "not_compared" || debt === "undetermined")
      notices.push({ notice: "bias_debt", finding: id, stands: debt });
  }
  for (const { inquiry, legs } of document.chain)
    for (const [leg, one] of legs.entries())
      if ("accepted" in one)
        notices.push({
          notice: "rests_on_another_team",
          finding: inquiry,
          leg,
          shownTheirs: one.accepted.shownTheirs,
          openIssues: one.accepted.openIssues.length,
        });
  for (const id of determined?.undetermined ?? [])
    notices.push({ notice: "determination_left_out", determination: id });
  for (const carried of determined?.ended ?? []) notices.push({ notice: "outcome_left_out", carried });
  for (const what of determined?.waiting ?? []) notices.push({ notice: "waits_for_publication", what });
  for (const axis of ["capture", "connection"] as const satisfies readonly Axis[])
    if (document.bar === null || document.bar[axis] === null) notices.push({ notice: "bar_not_set", axis });
  if (document.machineDrafts.length > 0) notices.push({ notice: "machine_drafted", parts: document.machineDrafts });
  if (unchosen > 0) notices.push({ notice: "credited_to_the_team", members: unchosen });
  if (document.materials.some(({ source }) => source !== null && "withheld" in source)) {
    // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
    notices.push(
      { notice: "judge_by_reading", what: { in: "case_title" } },
      { notice: "judge_by_reading", what: { in: "searches" } },
    );
    for (const id of members) notices.push({ notice: "judge_by_reading", what: { in: "claim", finding: id } });
    for (const item of document.timeline.theyDid.keys())
      notices.push({ notice: "judge_by_reading", what: { in: "timeline", item } });
    for (const item of document.determinations.keys())
      notices.push({ notice: "judge_by_reading", what: { in: "determination", item } });
  }
  return notices;
}
