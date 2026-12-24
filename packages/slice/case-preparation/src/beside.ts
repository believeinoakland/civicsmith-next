// What a case states beside its findings and their evidence, each part read from whoever keeps it: the bias in force, the
// project's bar, the team's stakes, the conflicts in the record, the timeline, members' ties, and what the publisher
// opens of the project's own thinking.
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { type Lens, lensFor } from "@civicsmith/slice-bias";
import {
  type BiasManifest,
  type CarriedSide,
  type CaseDocument,
  type CaseMoment,
  type Cite,
  type Credit,
  type DisclosedContradiction,
  lensFingerprint,
  type OpenedThinking,
  type TieAttestation,
  type TimelineItem,
} from "@civicsmith/slice-case-document";
import {
  type CandidateId,
  conflictsToDisclose,
  type Side,
  type SideShown,
  type ToDisclose,
  tensionsOn,
} from "@civicsmith/slice-contradiction";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { barOf, type ThinkingOpened, thinkingOf } from "@civicsmith/slice-projects";
import { teamIdentityOf } from "@civicsmith/slice-public-read";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { disclosedTies, type Line, tiesConcerning } from "@civicsmith/substrate-organisations";
import {
  dateGiven,
  EVENTS_CONCERNING_MAX,
  type Event,
  eventDocuments,
  eventsConcerning,
} from "@civicsmith/substrate-time";
import type { CaseNotice, CaseWant, ConcernsShown, ConflictStated } from "../contract.ts";
import { ackOf, ofConflict } from "./acks.ts";
import { inBatches } from "./carried.ts";
import { keyOfFinding } from "./chain.ts";
import type { FindingIn, Gathered } from "./gather.ts";
import type { Stated } from "./materials.ts";
import type { PreparingState, Shelf } from "./state.ts";
import { keyOf } from "./values.ts";

type Moment = (at: Instant) => CaseMoment;

export const labelOf = (state: PreparingState, ctx: CallContext, id: string): string | null => {
  const read = entityOf(state.given.entities, ctx, id);
  return read.ok ? read.value.label : null;
};

// ---- the bias in force ----

/** The manifest as a case prints it, or `null` where it can't be computed. */
// canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
// canon:hwte1z — The revision a case's manifest names is the adopted one
// canon:wha162 — A case published with nothing adopted says "no manifest was in force"
// canon:3fwfd1 — A case published while an adoption pins a proposed revision says so
// canon:6n229v — The printed evidence cites only public material and counts what is withheld
export function manifestOf(
  state: PreparingState,
  ctx: CallContext,
  lens: Lens,
  isPublic: (document: Id<string>) => boolean,
): BiasManifest | null {
  const pinsNotAdopted: BiasManifest["pinsNotAdopted"][number][] = [];
  // A revision that a later one took the place of is in force nowhere, as one retired is: the format has the one word.
  for (const { set, revision, level, standsAt } of lens.pinsNotInForce)
    if (standsAt !== "adopted")
      pinsNotAdopted.push({ set, revision, scope: level, state: standsAt === "superseded" ? "retired" : standsAt });
  if (lens.inForce === null) return null;
  const statements = (lens.inForce ? lens.statements : []).map(
    ({ set, id, kind, subject, text, justification, citations }) => {
      const shown = citations.filter(({ document }) => isPublic(document));
      return {
        id: `${set}:${id}`,
        // A nullification is in force as nothing, so none is ever among them.
        kind: kind as "scrutiny" | "inference" | "pattern",
        subject: labelOf(state, ctx, subject) ?? subject,
        text,
        justification,
        citations: shown.map(({ document, extent }) => `${document}, ${(extent as { readonly ref: string }).ref}`),
        withheld: citations.length - shown.length,
      };
    },
  );
  return {
    sets: (lens.inForce ? lens.sets : []).map(({ set, revision, level }) => ({ set, revision, scope: level })),
    statements,
    fingerprint: lensFingerprint(statements),
    pinsNotAdopted,
  };
}
export const lensNow = (state: PreparingState, ctx: CallContext, project: Id<string>): Lens =>
  lensFor(state.given.bias, ctx, project);

// ---- the bar and the stakes ----

/** The project's bar, `null` for none; or `undefined` where it can't be read. */
// canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
export function barFor(
  state: PreparingState,
  ctx: CallContext,
  project: Id<string>,
  moment: Moment,
): CaseDocument["bar"] | undefined {
  const read = barOf(state.given.projects, ctx, project);
  if (!read.ok) return undefined;
  const held = read.value;
  return held === null ? null : { ...held.bar, declaredAt: moment(held.at), reason: held.why.words ?? "" };
}

/** The team's own stake and the one in this matter; `null` where either can't be read. */
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export function stakesFor(state: PreparingState, project: Id<string>, moment: Moment): CaseDocument["stakes"] | null {
  const matter = state.given.stake(project);
  if (matter === null) return null;
  const { team, stake } = teamIdentityOf(state.given.publicRead);
  if (typeof team === "string") return null;
  return {
    team: stake === null ? null : { says: stake.says, since: moment(stake.since) },
    matter: matter.stake === null || matter.since === null ? null : { says: matter.stake, since: moment(matter.since) },
  };
}

// ---- conflicts in the record ----

export type Conflict = {
  readonly candidate: CandidateId;
  readonly finding: QuestionId;
  readonly told: ToDisclose;
  readonly stated: ConflictStated;
  readonly shown: string;
};
/** How a conflict is stated: as a record not shown wherever the owner, or some member of the team, may not see the other
 *  side. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
const statedOf = (told: ToDisclose): ConflictStated =>
  told.standing === "unseen" || told.otherLimited ? "record_not_shown" : told.standing;

/** Every conflict each of the case's findings must disclose, and whether all were read. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
export async function conflictsOf(
  state: PreparingState,
  ctx: CallContext,
  project: Id<string>,
  members: readonly { readonly question: QuestionId; readonly version: string }[],
): Promise<{ readonly conflicts: readonly Conflict[]; readonly isWhole: boolean }> {
  const conflicts: Conflict[] = [];
  let isWhole = true;
  for (const { question, version } of members)
    for (let after: string | null = null; ; ) {
      const page = await conflictsToDisclose(state.given.contradictions, ctx, { project, question, version }, after);
      if (!page.ok || !page.value.whole) isWhole = false;
      if (!page.ok) break;
      for (const told of page.value.items) {
        const stated = statedOf(told);
        const { held } = told;
        const other =
          stated === "record_not_shown" || told.standing === "unseen"
            ? null
            : [told.other.side, told.difference?.at ?? null];
        const shown = sha256(keyOf([told.candidate, question, version, stated, held.side.side, held.leg, other]));
        conflicts.push({ candidate: told.candidate, finding: question, told, stated, shown });
      }
      after = page.value.next;
      if (after === null) break;
    }
  return { conflicts, isWhole };
}

export type ContradictionsStated = {
  readonly contradictions: readonly DisclosedContradiction[];
  readonly at: readonly CandidateId[];
  /** The places of those nobody has acknowledged. */
  readonly unacknowledged: ReadonlySet<number>;
  readonly wants: readonly CaseWant[];
  readonly notices: readonly CaseNotice[];
};

// canon:kz6rn4 — The disclosure is stated and attributed
export function contradictionsFor(
  shelf: Shelf,
  draft: string,
  conflicts: readonly Conflict[],
  on: {
    readonly findings: ReadonlyMap<QuestionId, FindingIn>;
    readonly stated: ReadonlyMap<Id<string>, Stated>;
    readonly credit: (member: Actor) => Credit;
    readonly moment: Moment;
    readonly says: ReadonlyMap<string, string>;
    readonly preparedAt: Instant;
  },
): ContradictionsStated {
  const wants: CaseWant[] = [];
  const notices: CaseNotice[] = [];
  const byCandidate = new Map<CandidateId, Conflict[]>();
  for (const one of conflicts) byCandidate.set(one.candidate, [...(byCandidate.get(one.candidate) ?? []), one]);
  const contradictions: DisclosedContradiction[] = [];
  const at: CandidateId[] = [];
  const unacknowledged = new Set<number>();
  for (const [candidate, all] of [...byCandidate].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const acks = all.map((one) => {
      const { finding, shown, stated, told } = one;
      const ack = ackOf(shelf, draft, ofConflict(candidate, finding));
      const isUnseen = told.standing === "unseen";
      if (ack === null || ack.shown !== shown) {
        wants.push({
          told: "owners",
          want: "conflict_acknowledged",
          finding,
          conflict: candidate,
          stated,
          unseen: isUnseen,
          shown: shown as never,
        });
        return null;
      }
      notices.push({
        notice: "conflict_stated",
        finding,
        conflict: candidate,
        stated,
        unseen: isUnseen,
        acknowledged: { by: ack.by, at: ack.at },
      });
      return ack;
    });
    const last = acks.includes(null)
      ? null
      : (acks
          .filter((one) => one !== null)
          .sort((a, b) => (a.at < b.at ? -1 : 1))
          .at(-1) ?? null);
    if (last === null) unacknowledged.add(contradictions.length);
    const [first] = all as [Conflict, ...Conflict[]];
    const mine = sideHeld(on.findings, first);
    const isHidden = all.some(({ stated }) => stated === "record_not_shown");
    const { told } = first;
    const common = {
      findings: [...new Set(all.map(({ finding }) => keyOfFinding(finding)))].sort(),
      acknowledged:
        last === null
          ? { by: { level: "team" as const }, at: on.moment(on.preparedAt) }
          : { by: on.credit(last.by), at: on.moment(last.at) },
      publisherSays: on.says.get(candidate) ?? null,
    };
    contradictions.push(
      isHidden || told.standing === "unseen"
        ? { ...common, standing: "not_shown", sides: [mine] }
        : { ...common, standing: told.standing, sides: [mine, sideBeside(on, told.other)] },
    );
    at.push(candidate);
  }
  return { contradictions, at, unacknowledged, wants, notices };
}
function sideHeld(findings: ReadonlyMap<QuestionId, FindingIn>, { finding, told: { held } }: Conflict): CarriedSide {
  const key = keyOfFinding(finding);
  const leg =
    held.leg === null ? -1 : (findings.get(finding)?.resolved.legs.findIndex((one) => one.leg === held.leg) ?? -1);
  const at: Cite = leg === -1 ? { to: "finding", finding: key } : { to: "leg", finding: key, leg };
  return { at, says: held.side.words ?? held.side.document?.title ?? "" };
}
// canon:dj60qc — A document's unseen side of a disclosed contradiction is a disclosure, not a basis, and stays out
function sideBeside(
  on: { readonly findings: ReadonlyMap<QuestionId, FindingIn>; readonly stated: ReadonlyMap<Id<string>, Stated> },
  side: SideShown,
): CarriedSide | { readonly notCarried: true } {
  if (side.words === null) return { notCarried: true };
  const material = side.document === null ? undefined : on.stated.get(side.document.id)?.material;
  if (material !== undefined && isTextCarried(material.travels.as))
    return { at: { to: "material", material: material.sha256 }, says: side.words };
  const held = side.side as { readonly claim?: { readonly question: QuestionId; readonly version: string } };
  const finding = held.claim === undefined ? undefined : on.findings.get(held.claim.question);
  return finding !== undefined && finding.resolved.version === held.claim?.version
    ? { at: { to: "finding", finding: keyOfFinding(finding.id) }, says: side.words }
    : { notCarried: true };
}
const isTextCarried = (as: string): boolean => as !== "fingerprint" && as !== "passages_only";

/** The findings of the case of which a side of their own was found wrong. */
export function foundWrong(
  state: PreparingState,
  ctx: CallContext,
  project: Id<string>,
  findings: readonly FindingIn[],
): readonly CaseNotice[] {
  return findings.flatMap(({ id, resolved, stance }) => {
    const conclusion = stance?.stance.conclusion;
    const sides: Side[] = [
      ...(resolved.version === null ? [] : [{ claim: { question: id, version: resolved.version } }]),
      ...(conclusion == null
        ? []
        : [{ conclusion: { question: id, project, version: conclusion.version, digest: conclusion.digest } }]),
      ...resolved.legs.flatMap(({ target }): Side[] =>
        target.kind === "content" ? [{ passage: { document: target.document, address: target.address } }] : [],
      ),
    ];
    const wrong = inBatches(sides, (some) => tensionsOn(state.given.contradictions, ctx, some)).flatMap(({ marks }) =>
      marks.filter(({ mark }) => mark === "stale" || mark === "found_wrong_unseen").map(({ candidate }) => candidate),
    );
    return [...new Set(wrong)].map(
      (conflict): CaseNotice => ({ notice: "own_side_found_wrong", finding: id, conflict }),
    );
  });
}

// ---- the timeline ----

export type TimelineStated = {
  readonly theyDid: readonly TimelineItem[];
  /** The event each item is, by its place. */
  readonly events: readonly Id<string>[];
  readonly leftOut: number;
  readonly isWhole: boolean;
};
/** The events of the case's subjects that its own evidence states. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export function timelineFor(
  state: PreparingState,
  ctx: CallContext,
  entities: readonly EntityId[],
  stated: ReadonlyMap<Id<string>, Stated>,
): TimelineStated {
  const found = new Map<Id<string>, Event>();
  let isWhole = true;
  for (const entity of entities) {
    const read = eventsConcerning(state.given.time, ctx, entity, null, EVENTS_CONCERNING_MAX);
    if (!read.ok) isWhole = false;
    else for (const event of read.value.events) found.set(event.id, event);
  }
  const items: { readonly id: Id<string>; readonly item: TimelineItem }[] = [];
  let leftOut = 0;
  for (const event of found.values()) {
    const documents = eventDocuments(state.given.time, ctx, event.id);
    const source = documents.ok ? documents.value.flatMap((id) => stated.get(id) ?? [])[0] : undefined;
    if (source === undefined) {
      leftOut += 1;
      continue;
    }
    const when = dateGiven(event) as TimelineItem["when"];
    items.push({
      id: event.id,
      item: { when, what: whatHappened(state, ctx, event), source: { material: source.material.sha256 } },
    });
  }
  items.sort((a, b) => ((a.item.when?.value ?? "~") + a.id < (b.item.when?.value ?? "~") + b.id ? -1 : 1));
  return { theyDid: items.map(({ item }) => item), events: items.map(({ id }) => id), leftOut, isWhole };
}
/** What an event was, by its kind and status and the bodies in it. The people in it are left to the record: a case
 *  names one only with a basis its publisher gives. */
function whatHappened(state: PreparingState, ctx: CallContext, { kind, status, participants, where }: Event): string {
  const bodies = participants.flatMap(({ entity }) => {
    const read = entityOf(state.given.entities, ctx, entity);
    return read.ok && read.value.kind !== "person" ? [read.value.label] : [];
  });
  void where;
  const named = kind === "other" ? "Event" : kind.charAt(0).toUpperCase() + kind.slice(1);
  const of = bodies.length === 0 ? "" : `: ${[...new Set(bodies)].join(", ")}`;
  return status === null ? `${named}${of}` : `${named}${of} (${status.replaceAll("_", " ")})`;
}

// ---- whom it concerns, and ties ----

/** Everybody and everything the case concerns: what its questions are about, and whom its money facts say was paid. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export const concernedIn = ({ findings, calculations }: Gathered): readonly EntityId[] =>
  [
    ...new Set([
      ...[...findings.values()].flatMap(({ question }) =>
        (question?.about ?? []).flatMap((one) => ("entity" in one ? [one.entity] : [])),
      ),
      ...[...calculations.values()].flatMap(({ vendors }) => vendors),
    ]),
  ].sort();

export type TiesStated = {
  readonly ties: readonly TieAttestation[];
  readonly concerns: readonly ConcernsShown[];
  readonly isWhole: boolean;
};
/** What the publisher attests of their own ties, and each tie a member disclosed to the project, at the level each
 *  chose. */
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
export async function tiesFor(
  state: PreparingState,
  ctx: CallContext,
  project: Id<string>,
  entities: readonly EntityId[],
  publisher: { readonly member: Actor; readonly credit: Credit; readonly at: Instant },
  moment: Moment,
): Promise<TiesStated> {
  const { organisations, ops } = state.given;
  const own = tiesConcerning(organisations, ctx, publisher.member, entities).filter(
    ({ withdrawn }) => withdrawn === null,
  );
  const asked = await call(ops, ctx, disclosedTies, { project });
  const says = ({
    kind,
    capacity,
    entity,
  }: {
    readonly kind: string;
    readonly capacity: string | null;
    readonly entity: EntityId;
  }) =>
    `${[kind, capacity]
      .filter((one) => one !== null)
      .join(", ")
      .replaceAll("_", " ")}: ${labelOf(state, ctx, entity) ?? entity}`;
  const sayOwn = ({ kind, capacity, to, title }: Line) =>
    `${says({ kind, capacity, entity: to.entity })}${title === null ? "" : ` (${title})`}`;
  const at = moment(publisher.at);
  const creditOf = ({ attribution }: Line): Credit => {
    const name = attribution === "cover" ? state.given.cover(publisher.member) : publisher.member;
    return attribution === "cover" || attribution === "name"
      ? name === null
        ? { level: "team" }
        : { level: attribution, name }
      : { level: attribution ?? "team" };
  };
  const apart = own.filter((line) => keyOf(creditOf(line)) !== keyOf(publisher.credit));
  const ties: TieAttestation[] = [
    { by: publisher.credit, at, signs: true, ties: own.filter((line) => !apart.includes(line)).map(sayOwn) },
    ...apart.map((line) => ({ by: creditOf(line), at, signs: false, ties: [sayOwn(line)] })),
  ];
  const mine = new Set(own.map(({ to, kind }) => `${to.entity} ${kind}`));
  for (const tie of asked.ok ? asked.value : []) {
    const { shownAs } = tie;
    const isOwn = "member" in shownAs && shownAs.member === publisher.member && mine.has(`${tie.entity} ${tie.kind}`);
    if (tie.withdrawn !== null || isOwn || !entities.includes(tie.entity)) continue;
    const by: Credit =
      "team" in shownAs
        ? { level: "team" }
        : "project" in shownAs
          ? { level: "project" }
          : "cover" in shownAs
            ? { level: "cover", name: shownAs.cover }
            : { level: "name", name: shownAs.member };
    ties.push({ by, at: moment(tie.at), signs: false, ties: [says(tie)] });
  }
  const declared = new Set(own.map(({ to }) => to.entity));
  return {
    ties,
    concerns: entities.map((entity) => ({
      entity,
      name: labelOf(state, ctx, entity) ?? entity,
      declared: declared.has(entity),
    })),
    isWhole: asked.ok,
  };
}

// ---- the project's own thinking ----

/** What is opened to the public of the project's thinking, by the publisher's choice. */
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export function thinkingFor(
  state: PreparingState,
  project: Id<string>,
  stated: Iterable<Stated>,
  credit: (member: Actor) => Credit,
  moment: Moment,
): readonly OpenedThinking[] {
  // Projects knows a document by its own digest, and never by the sealed one a case states.
  const withheld = [...stated].filter((one) => one.isWithheld).map((one) => one.capture);
  const opened: OpenedThinking[] = [];
  let question = "";
  for (let after: string | null = null; ; ) {
    const page: ReturnType<typeof thinkingOf> = thinkingOf(state.given.projects, project, withheld, after, 200);
    for (const item of page.items) {
      if ("words" in item) question = item.words;
      const one = openedAs(item, question, credit, moment);
      if (one !== null) opened.push(one);
    }
    after = page.next;
    if (after === null) return opened;
  }
}
function openedAs(
  item: ThinkingOpened,
  question: string,
  credit: (member: Actor) => Credit,
  moment: Moment,
): OpenedThinking | null {
  if ("withheld" in item) return { is: "withheld", for: item.withheld };
  if ("words" in item) return { is: "question", text: item.words };
  const done = { by: credit(item.by), at: moment(item.at) };
  switch (item.did) {
    case "concluded":
      return { is: "concluded", text: item.claim ?? question, why: item.comment?.words ?? null, ...done };
    case "withdrawn":
      return { is: "taken_back", text: question, why: item.why.words, ...done };
    case "set":
      return item.to === "dismissed" ? { is: "ruled_out", text: question, why: item.why.words, ...done } : null;
    default:
      return null;
  }
}
