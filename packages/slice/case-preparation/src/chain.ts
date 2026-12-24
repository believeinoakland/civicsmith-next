// The findings of a case and all that they come to rest on, in the case document's own form: every leg says what it
// rests on, by the fingerprints and the places the case itself gives, and never by the record's own address of a passage
// in a document that travels as a copy.
import type { DateTime } from "@civicsmith/found-civil-time";
import { type ContentAddress, contentAddress, type Extent } from "@civicsmith/found-passages";
import { passageParts } from "@civicsmith/intake-acquisition";
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { call } from "@civicsmith/kernel-ops";
import { type Actor, parseActor } from "@civicsmith/kernel-store";
import type { AppliedStatement, Author, CreditLevel, LegTarget } from "@civicsmith/slice-basis";
import { type DebtStands, debtOf, type LensStamp, type WorkProductRef } from "@civicsmith/slice-bias";
import {
  type AcceptedWork,
  CASE_FORMAT,
  type CaseIndependence,
  type CaseLeg,
  type CaseMoment,
  type ChainFinding,
  type CitedStandard,
  type ConcludedUnder,
  type Credit,
  type DividedFrom,
  type LegRests,
  type CitedPassage as QuotedPassage,
  type StandardAccess,
  writeFinding,
} from "@civicsmith/slice-case-document";
import type { Content } from "@civicsmith/slice-content";
import type { AcceptedWorkFacts, Words } from "@civicsmith/slice-import";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { findingsUnderLens } from "@civicsmith/slice-projects";
import { publicAddressOf } from "@civicsmith/slice-public-read";
import { editionsNaming } from "@civicsmith/slice-publication";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { binds, type Norm, portionOf } from "@civicsmith/substrate-norms";
import type { OccurrenceRead } from "@civicsmith/substrate-obligations";
import { readStandard } from "@civicsmith/substrate-standards";
import type { CaseWant } from "../contract.ts";
import { dayIn } from "./days.ts";
import { type FindingIn, type Gathered, heldIn, type LegHeld } from "./gather.ts";
import type { Stated } from "./materials.ts";
import type { PreparingState } from "./state.ts";
import * as W from "./wording.ts";

/** The key a finding has in a case: its question's id in the form a key takes. */
// canon:a7ncz0 — The id grammar
export function keyOfFinding(question: string): string {
  const key = question.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return key.length <= 64 ? key : `${key.slice(0, 55).replace(/-+$/, "")}-${sha256(question).slice(0, 8)}`;
}
export const statementIdOf = ({ set, statement }: { readonly set: string; readonly statement: string }): string =>
  `${set}:${statement}`;

export type ChainIn = {
  readonly state: PreparingState;
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly gathered: Gathered;
  readonly stated: ReadonlyMap<Id<string>, Stated>;
  readonly credit: (member: Actor) => Credit;
  readonly moment: (at: Instant) => CaseMoment;
  /** The questions stated as findings of this very case. */
  readonly members: ReadonlySet<QuestionId>;
  readonly standards: ReadonlyMap<Id<"STD">, StandardRead>;
};
export type StandardRead = {
  readonly access: StandardAccess;
  readonly citedAs: string;
  readonly title: string;
  readonly madeBy: string;
};

/** A finding stated, and what of it can't stand: it is concluded by nobody, or something a leg names is gone. */
export type FindingStated = {
  readonly finding: ChainFinding;
  readonly id: QuestionId;
  readonly isConcluded: boolean;
  /** The legs of which another team's acceptance is in force no more, and those whose thing can't be read. */
  readonly lapsed: readonly number[];
  readonly unread: readonly number[];
  readonly debt: DebtStands | null;
};

export async function chainOfCase(on: ChainIn): Promise<{
  readonly findings: readonly FindingStated[];
  readonly wants: readonly CaseWant[];
}> {
  const wants: CaseWant[] = [];
  const findings: FindingStated[] = [];
  const debts = debtsOf(on);
  for (const finding of on.gathered.findings.values()) findings.push(await one(on, finding, debts, wants));
  return { findings: findings.sort((a, b) => (a.finding.key < b.finding.key ? -1 : 1)), wants };
}

const memberOf = (handle: string): Actor => {
  const read = parseActor(handle);
  if (!read.ok) throw new TypeError(`case-preparation: a member's handle is none (${read.code})`);
  return read.value;
};
export const authorOf = (by: Author): Actor | null => (by.by === "member" ? memberOf(by.member) : null);

async function one(
  on: ChainIn,
  { id, question, resolved, facts, legs, stance }: FindingIn,
  debts: ReturnType<typeof debtsOf>,
  wants: CaseWant[],
): Promise<FindingStated> {
  const { credit, moment } = on;
  const concluded = stance?.stance.conclusion ?? null;
  const own = concluded === null ? (question?.conclusion ?? null) : null;
  const falsifier = concluded?.falsifier ?? own?.falsifier ?? null;
  const applied = stance?.reading.applied ?? [];
  const key = keyOfFinding(id);
  const lapsed: number[] = [];
  const unread: number[] = [];
  const stated: CaseLeg[] = [];
  for (const [at, held] of legs.entries()) {
    const rests = await restsOf(on, held, key, at, id, wants);
    if (rests === "lapsed") lapsed.push(at);
    if (rests === "lapsed" || rests === null) unread.push(at);
    const fact = facts[at];
    const mine = applied.filter((on_) => on_.leg !== null && on_.leg === resolved.legs[at]?.leg);
    stated.push({
      ...(rests === null || rests === "lapsed" ? missing(held) : rests),
      role: fact?.role ?? "supports",
      ground: fact?.ground ?? null,
      facts: {
        own: fact?.own ?? { capture: [], connection: [] },
        hunch: fact?.hunch ?? false,
        independentOf: fact?.independentOf ?? [],
        applied: [
          ...(fact?.applied ?? []),
          ...mine.map((one_): AppliedStatement => ({ statement: statementIdOf(one_.statement), effect: one_.effect })),
        ],
      },
    });
  }
  const debt = concluded === null ? null : (debts.get(id) ?? null);
  const finding: ChainFinding = {
    key,
    inquiry: id,
    question: resolved.words,
    version: resolved.version ?? "live",
    claim: resolved.claim ?? "",
    againstOffice: null,
    // canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
    falsifier:
      falsifier === null || !("none" in falsifier)
        ? { stated: falsifier !== null && typeof falsifier.stated === "string" ? falsifier.stated : "" }
        : { none: true, acceptedBy: credit(memberOf(falsifier.acceptedBy)), acceptedAt: moment(falsifier.acceptedAt) },
    legs: stated,
    grounds: resolved.grounds.map(({ label, assertedBy, at, statement }) => ({
      label,
      assertedBy: credit(memberOf(assertedBy)),
      at: moment(at),
      statement,
    })),
    independence: independenceOf(on, resolved, legs),
    appliedToClaim: [
      ...applied.filter(({ leg }) => leg === null).map(({ statement }) => statementIdOf(statement)),
      ...(own?.applied ?? []).map(({ statement }) => statementIdOf(statement)),
    ],
    concludedUnder: concludedUnder(debt),
    dividedFrom: dividedFrom(on, resolved.dividedFrom),
  };
  const isStated = !("stated" in finding.falsifier) || finding.falsifier.stated !== "";
  return {
    finding,
    id,
    isConcluded:
      (concluded !== null || own !== null) && resolved.version !== null && resolved.claim !== null && isStated,
    lapsed,
    unread,
    debt,
  };
}

/** What stands for a leg whose thing can't be read, so that the format's own checks find it wanting. */
const missing = (held: LegHeld): LegRests =>
  held.kind === "content"
    ? { target: held.target, version: "undetermined", passages: [] }
    : ({ target: { kind: "inquiry", inquiry: "INQ-0000-0000" as Id<"INQ"> } } as LegRests);

async function restsOf(
  on: ChainIn,
  held: LegHeld,
  key: string,
  at: number,
  id: QuestionId,
  wants: CaseWant[],
): Promise<LegRests | "lapsed" | null> {
  const { state, ctx } = on;
  const { publicRead } = state.given;
  const digests = (): readonly Sha256Hex[] => [
    ...new Set(heldIn(held).flatMap(({ document }) => on.stated.get(document)?.material.sha256 ?? [])),
  ];
  switch (held.kind) {
    case "content":
      return passageLeg(on, held);
    case "inquiry":
    case "calculation":
      return { target: held.target } as LegRests;
    case "published_case": {
      if (held.published === null) return null;
      const address = publicAddressOf(publicRead, { at: "case", case: held.target.case, edition: held.target.edition });
      return {
        target: held.target,
        published: { manifest: held.published.manifest, address: address ?? "", strength: held.published.strength },
      };
    }
    case "imported_finding": {
      if (held.accepted === null) return "lapsed";
      const work = acceptedAs(on, held.accepted);
      if (work.unworded) wants.push({ told: "owners", want: "acceptance_words", finding: id, leg: at });
      void key;
      return { target: held.target, accepted: work.stated };
    }
    case "standard": {
      if (held.norm === null) return null;
      return {
        target: held.target,
        standard: standardAs(on, held.norm, held.target, on.gathered.findings.get(id) ?? null, digests()),
      };
    }
    case "occurrence": {
      if (held.read === null) return null;
      const { obligation, occurrence } = held.read;
      const { fields } = obligation;
      return {
        target: held.target,
        occurrence: {
          duty: fields.performance.act,
          owedBy: nameOf(on, fields.obligor),
          owedTo: fields.obligee === null ? null : nameOf(on, fields.obligee),
          due: dueOf(occurrence.occurrence.due),
          heldIn: digests(),
        },
      };
    }
    case "derived_connection": {
      const { connection } = held;
      if (connection === null) return null;
      const by = connection.assertedBy;
      return {
        // An instant in a target is refused, since a finding's own signed text holds it.
        target: { ...held.target, asOf: held.target.asOf.slice(0, 10) } as Extract<
          LegTarget,
          { kind: "derived_connection" }
        >,
        connection: {
          from: nameOf(on, held.target.from),
          to: nameOf(on, held.target.to),
          relationship: held.target.relationship.replaceAll("_", " "),
          asserted: {
            by:
              by.by === "source"
                ? "The source"
                : by.by === "system"
                  ? "A rule of the team's Civicsmith"
                  : "A member of the team",
            says: connection.basis ?? connection.kind.replaceAll("_", " "),
          },
          heldIn: digests(),
        },
      };
    }
  }
}

/** A date an occurrence is due, or `null` where none could be told. */
function dueOf(read: OccurrenceRead["occurrence"]["due"]): DateTime | null {
  const due: unknown = "due" in read ? read.due : null;
  // One of several days it may be is no date to state.
  return typeof due === "object" && due !== null && "value" in due && "zone" in due ? (due as DateTime) : null;
}

/** The passage a leg quotes, under the fingerprint its material states, which the leg's own target takes too. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function passageLeg(on: ChainIn, held: Extract<LegHeld, { readonly kind: "content" }>): LegRests | null {
  const { content } = held;
  const material = on.stated.get(held.target.document)?.material;
  if (content === null || material === undefined) return null;
  const address = addressIn(content, material.sha256);
  const passage: QuotedPassage = {
    capture: material.sha256,
    extent: content.place,
    chain: content.chain,
    quoted: wordsOf(on, held.target.document, content),
    address,
  };
  return {
    target: { ...held.target, address },
    version: { capture: material.sha256 },
    passages: [passage],
  };
}
export const addressIn = (
  { place, chain }: { readonly place: Extent; readonly chain: string | null },
  fingerprint: Sha256Hex,
): ContentAddress => contentAddress(fingerprint, place, chain, sha256);

/** A piece's words as they stand, read again where they were too long to be kept with it. */
export function wordsOf(on: Pick<ChainIn, "state" | "ctx">, document: Id<string>, { text, place }: Content): string {
  if (text.words !== null && text.whole) return text.words;
  const parts = passageParts(on.state.given.acquiring, on.ctx, document, place);
  return parts.ok ? [...parts.value].map((one_) => one_.text).join(" ") : (text.words ?? "");
}

const nameOf = (on: ChainIn, id: string): string => {
  const read = entityOf(on.state.given.entities, on.ctx, id);
  return read.ok
    ? read.value.label
    : (on.stated.get(id as Id<string>)?.material.title ?? "A document of the team's record");
};

// ---- a standard ----

/** The body a standard is measured against: the first thing the question is about that can be bound. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
export function bodyOf(on: Pick<ChainIn, "state" | "ctx">, finding: FindingIn | null): EntityId | null {
  for (const about of finding?.question?.about ?? []) {
    if (!("entity" in about)) continue;
    const read = entityOf(on.state.given.entities, on.ctx, about.entity);
    if (read.ok && ["office", "body", "institution"].includes(read.value.kind)) return about.entity;
  }
  return null;
}

function standardAs(
  on: ChainIn,
  norm: Norm,
  { portion }: Extract<LegTarget, { readonly kind: "standard" }>,
  finding: FindingIn | null,
  heldInDigests: readonly Sha256Hex[],
): CitedStandard {
  const { state, ctx } = on;
  const known = on.standards.get(norm.id);
  const body = bodyOf(on, finding);
  const answer =
    body === null ? null : binds(state.given.norms, ctx, { norm: norm.id, body, date: dayIn(state, state.instant()) });
  const text = portion === null ? null : portionText(on, norm, portion);
  return {
    title: known?.title ?? norm.citation,
    madeBy: known?.madeBy ?? "",
    citedAs: portion === null ? (known?.citedAs ?? norm.citation) : `${known?.citedAs ?? norm.citation}, ${portion}`,
    access: known?.access ?? "undetermined",
    binding:
      answer?.ok === true
        ? {
            answer: answer.value.answer,
            body: nameOf(on, body as EntityId),
            because: W.because(answer.value.restsOn, answer.value.answer === "undetermined" ? answer.value.why : null),
          }
        : {
            answer: "undetermined",
            body: body === null ? "The body measured" : nameOf(on, body),
            because: W.because([], "not_recorded"),
          },
    text,
    heldIn: heldInDigests,
  };
}
function portionText(
  on: ChainIn,
  norm: Norm,
  portion: NonNullable<Extract<LegTarget, { kind: "standard" }>["portion"]>,
): string | null {
  const read = portionOf(on.state.given.norms, on.ctx, norm.id, portion);
  if (!read.ok) return null;
  const { document, extent } = read.value.passage;
  const parts = passageParts(on.state.given.acquiring, on.ctx, document, extent as unknown as Extent);
  return parts.ok ? [...parts.value].map(({ text }) => text).join(" ") : null;
}

/** How each norm a leg rests on is cited and how its text may be had: a law's or a public body's own is free. */
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
export async function standardsRead(
  state: PreparingState,
  ctx: CallContext,
  findings: Iterable<FindingIn>,
): Promise<ReadonlyMap<Id<"STD">, StandardRead>> {
  const read = new Map<Id<"STD">, StandardRead>();
  for (const { legs } of findings)
    for (const leg of legs) {
      if (leg.kind !== "standard" || leg.norm === null || read.has(leg.norm.id)) continue;
      const { id, kind, citation, issuer } = leg.norm;
      const maker = "name" in issuer ? null : entityOf(state.given.entities, ctx, issuer.entity);
      const madeBy = "name" in issuer ? issuer.name : maker?.ok === true ? maker.value.label : "";
      if (kind !== "standard") {
        read.set(id, { access: "free", citedAs: citation, title: citation, madeBy });
        continue;
      }
      const detail = await call(state.given.ops, ctx, readStandard, { standard: id });
      const access: unknown = detail.ok ? detail.value.detail.access : null;
      read.set(id, {
        access: access === "free" || access === "reading_room" || access === "paywalled" ? access : "undetermined",
        citedAs: detail.ok ? `${detail.value.detail.designation}, ${detail.value.detail.edition}` : citation,
        title: citation,
        madeBy,
      });
    }
  return read;
}

// ---- another team's work ----

const said = (words: Words | null): string | null => (typeof words === "string" ? words : null);
/** Another team's finding as the case states it, and whether something of it has no words yet from this team. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export function acceptedAs(
  on: Pick<ChainIn, "state" | "moment">,
  facts: AcceptedWorkFacts,
): { readonly stated: AcceptedWork; readonly unworded: boolean } {
  const { shown, missing: lacking, caveats, accepted, openIssues, raised, says, ...rest } = facts;
  void raised;
  const words = (all: readonly { readonly is: { readonly code: string }; readonly says: Words | null }[]) =>
    all.map((one_) => said(one_.says) ?? W.lacksWord(one_.is as never));
  // That the publisher's own identity or stake was expunged here is disclosed with what could not be confirmed.
  const expunged =
    says !== null && [says.identity, says.matterStake].some((one_) => typeof one_ === "object" && "expungedBy" in one_)
      ? ["What the publisher says of itself, or of its stake, was removed from this team's record."]
      : [];
  return {
    stated: {
      ...rest,
      shownTheirs: W.isShown(shown),
      missing: words(lacking),
      unconfirmed: [...words(caveats), ...expunged],
      accepted: {
        by: creditAt(on.state, accepted.by, accepted.credit),
        at: on.moment(accepted.at),
        reason: said(accepted.reason) ?? "",
      },
      openIssues: openIssues.map(({ issue }) => said(issue) ?? "An issue whose words were removed."),
    },
    unworded: [...lacking, ...caveats].some((one_) => said(one_.says) === null),
  };
}
/** How a member appears at the level they chose as they accepted: by the cover the roster has, or by their handle. */
// canon:31kwke — Attribution level
function creditAt(state: PreparingState, member: Actor, level: CreditLevel): Credit {
  const name = level === "cover" ? state.given.cover(member) : member;
  return level === "team" || level === "project" ? { level } : name === null ? { level: "team" } : { level, name };
}

// ---- what is said beside a finding ----

/** Whether a finding's grounds share an origin, saying nothing of a person where a withheld source or a member the case
 *  doesn't name stands behind one of the two. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
function independenceOf(on: ChainIn, { origins }: FindingIn["resolved"], legs: readonly LegHeld[]): CaseIndependence {
  const isGuarded = legs.some((leg) =>
    heldIn(leg).some(({ document }) => {
      const stated = on.stated.get(document);
      return (
        stated !== undefined &&
        (stated.isWithheld ||
          stated.material.attestations.some(
            (at) => at.by === "member" && ["team", "project"].includes(at.credit.level),
          ))
      );
    }),
  );
  return {
    state: origins.state,
    shared: origins.shared.map(({ first, second, through }) => ({
      first,
      second,
      through: [
        ...new Set(
          through.map((kind) =>
            kind === "not_told" || (isGuarded && kind !== "standard" && kind !== "obligation" && kind !== "calculation")
              ? ("not_stated" as const)
              : kind,
          ),
        ),
      ],
    })),
  };
}

/** The question a finding's own was divided from and those beside it, each by id only where it is published. */
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
function dividedFrom(on: ChainIn, from: FindingIn["resolved"]["dividedFrom"]): DividedFrom | null {
  if (from === null) return null;
  const isPublic = (id: QuestionId): boolean => on.members.has(id) || isPublishedFinding(on.state, id);
  const siblings = from.siblings.filter(isPublic);
  return {
    parent: isPublic(from.parent) ? from.parent : "not_published",
    siblings: [...siblings].sort(),
    othersNotPublished: siblings.length < from.siblings.length,
  };
}
export const isPublishedFinding = (state: PreparingState, id: Id<string>): boolean =>
  editionsNaming(state.given.publication, { id }, null, 200).items.some(
    ({ as, withheld }) => as === "finding" && withheld === null,
  );

// ---- the bias it was concluded under ----

/** How each of the project's findings stands to the bias now in force, by its question. */
// canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
function debtsOf(on: ChainIn): ReadonlyMap<string, DebtStands> {
  const { state, ctx, project } = on;
  const source = findingsUnderLens(state.given.projects);
  const latest = new Map<string, { readonly id: string; readonly lens: LensStamp | null }>();
  for (let after: string | null = null; ; ) {
    const page: ReturnType<typeof source.page> = source.page(after, 200);
    for (const { id, over, project: of, lens } of page.products) if (of === project) latest.set(over, { id, lens });
    if (page.products.length === 0 || page.next === null) break;
    after = page.next;
  }
  return new Map(
    [...latest].map(([over, { id, lens }]) => {
      const debt = debtOf(state.given.bias, ctx, { kind: "finding", id } as WorkProductRef);
      return [
        over,
        debt?.stands ?? (lens === null || lens.lens.inForce === null ? "undetermined" : "not_compared"),
      ] as const;
    }),
  );
}
function concludedUnder(debt: DebtStands | null): ConcludedUnder {
  if (debt === null) return "in_force";
  if (debt === "none" || debt === "settled") return "in_force";
  return debt === "open" ? "another" : "undetermined";
}

/** The digest a finding's own signature is over. */
// canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
export const digestOf = (finding: ChainFinding): Sha256Hex => sha256(writeFinding(finding, CASE_FORMAT));
