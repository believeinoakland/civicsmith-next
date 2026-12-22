// A case weighed again under another lens. Its evidence and its legs are held as they are; only which statements are
// applied to a leg changes, and the grading method does the rest.

import type { Outcome } from "@civicsmith/kernel-grammar";
import {
  type AppliedStatement,
  AXES,
  type Axis,
  againstBar,
  type ChainFacts,
  DEPTH_BOUND,
  type FrozenStrength,
  type LegFacts,
} from "@civicsmith/slice-basis";
import { type CaseDocument, type ChainFinding, chainFacts } from "@civicsmith/slice-case-document";
import type {
  Lens,
  LensDifference,
  LensDoesNotFit,
  LensMade,
  LensMisfit,
  OwnApplication,
  ReweighedFinding,
  Reweighing,
  StatementRef,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { strengthsOf } from "./strengths.ts";

const keyOf = ({ of, statement }: StatementRef): string => `${of} ${statement}`;
type Strengths = (finding: string) => FrozenStrength;
/** One thing the lens does: the leg it is on, and what it does there. */
type Change = Pick<LensDifference, "by" | "change" | "effect"> & { readonly finding: string; readonly leg: number };

function misfitsOf(document: CaseDocument, lens: Lens): readonly LensMisfit[] {
  if (lens.is !== "own") return [];
  const printed = new Set(document.lens.statements.map(({ id }) => id));
  const kept = new Set(lens.keeps);
  const own = new Set(lens.statements.map(({ id }) => id));
  const legs = new Map(document.chain.map((finding) => [finding.key, finding.legs.length]));
  const misfits = new Map<string, LensMisfit>();
  const misfit = (one: LensMisfit): void => {
    const key = JSON.stringify(one);
    if (!misfits.has(key)) misfits.set(key, one);
  };
  for (const statement of lens.keeps)
    if (!printed.has(statement)) misfit({ no: "statement", statement: { of: "case", statement } });
  for (const { finding, leg, by } of lens.applications) {
    if (!(by.of === "case" ? kept : own).has(by.statement)) misfit({ no: "statement", statement: by });
    const count = legs.get(finding);
    if (count === undefined) misfit({ no: "finding", finding });
    else if (leg >= count) misfit({ no: "leg", finding, leg });
  }
  return [...misfits.values()];
}

/** Every application the lens reverses or makes, in the chain's order, the case's own first on each leg. */
function changesOf({ chain }: CaseDocument, lens: Lens): readonly Change[] {
  if (lens.is === "as_published") return [];
  const kept = new Set(lens.is === "own" ? lens.keeps : []);
  const made = new Map<string, OwnApplication[]>();
  for (const one of lens.is === "own" ? lens.applications : []) {
    const at = `${one.finding} ${one.leg}`;
    const held = made.get(at);
    if (held === undefined) made.set(at, [one]);
    else held.push(one);
  }
  return chain.flatMap(({ key: finding, legs }) =>
    legs.flatMap(({ facts }, leg): Change[] => [
      ...facts.applied
        .filter(({ statement }) => !kept.has(statement))
        .map(
          ({ statement, effect }): Change => ({
            finding,
            leg,
            by: { of: "case", statement },
            change: "reversed",
            effect,
          }),
        ),
      ...(made.get(`${finding} ${leg}`) ?? []).map(
        ({ by, effect }): Change => ({
          finding,
          leg,
          by,
          change: "applied",
          effect,
        }),
      ),
    ]),
  );
}

/** The statements the lens changes: those the case prints in its order, then any it applies and does not print, then
 *  the reader's own in theirs. */
function statementsOf(document: CaseDocument, lens: Lens, changes: readonly Change[]): readonly StatementRef[] {
  const changed = new Map(changes.map(({ by }) => [keyOf(by), by]));
  const inOrder: readonly StatementRef[] = [
    ...document.lens.statements.map(({ id }) => ({ of: "case", statement: id }) as const),
    ...[...changed.values()].filter(({ of }) => of === "case"),
    ...(lens.is === "own" ? lens.statements.map(({ id }) => ({ of: "reader", statement: id }) as const) : []),
  ];
  const seen = new Set<string>();
  return inOrder.filter((one) => {
    const key = keyOf(one);
    if (seen.has(key) || !changed.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Weighs a chain with some of a lens's changes made and the rest as published. */
class Scales {
  readonly #version: string;
  readonly #facts: ChainFacts;
  readonly #changes = new Map<string, Map<number, Change[]>>();

  constructor(document: CaseDocument, changes: readonly Change[]) {
    this.#version = document.method.grading;
    this.#facts = chainFacts(document);
    for (const one of changes) {
      const legs = this.#changes.get(one.finding) ?? new Map<number, Change[]>();
      this.#changes.set(one.finding, legs);
      const held = legs.get(one.leg);
      if (held === undefined) legs.set(one.leg, [one]);
      else held.push(one);
    }
  }

  under(statements: readonly StatementRef[]): Strengths {
    const changed = new Set(statements.map(keyOf));
    const facts = new Map(this.#facts);
    for (const [finding, legs] of this.#changes) {
      const own = facts.get(finding);
      if (own !== undefined)
        facts.set(
          finding,
          own.map((leg, place) => this.#leg(leg, legs.get(place) ?? [], changed)),
        );
    }
    return strengthsOf(this.#version, facts);
  }

  #leg(leg: LegFacts, changes: readonly Change[], changed: ReadonlySet<string>): LegFacts {
    const made = changes.filter(({ by }) => changed.has(keyOf(by)));
    if (made.length === 0) return leg;
    const reversed = new Set(made.filter(({ change }) => change === "reversed").map(({ by }) => by.statement));
    const applied: readonly AppliedStatement[] = [
      ...leg.applied.filter(({ statement }) => !reversed.has(statement)),
      ...made
        .filter(({ change }) => change === "applied")
        .map(({ by, effect }) => ({ statement: by.statement, effect })),
    ];
    return { ...leg, applied };
  }
}

const isMoved = (from: FrozenStrength, to: FrozenStrength, axis: Axis): boolean =>
  from[axis].state !== to[axis].state || from[axis].letter !== to[axis].letter;
const without = (one: StatementRef, all: readonly StatementRef[]): readonly StatementRef[] =>
  all.filter((other) => other !== one);

// Each statement is tried once for the whole chain, since weighing one finding costs what weighing them all does.
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
function madeIn(
  chain: readonly ChainFinding[],
  statements: readonly StatementRef[],
  scales: Scales,
): (finding: string) => readonly LensMade[] {
  const [published, under] = [scales.under([]), scales.under(statements)];
  const moved = new Map(
    chain.map(({ key }) => [
      key,
      AXES.filter((axis) => isMoved(published(key), under(key), axis)).map((axis) => ({
        axis,
        alone: [] as StatementRef[],
      })),
    ]),
  );
  for (const one of statements) {
    const [byItself, allButIt] = [scales.under([one]), scales.under(without(one, statements))];
    for (const [key, axes] of moved)
      for (const { axis, alone } of axes)
        if (isMoved(published(key), byItself(key), axis) || isMoved(under(key), allButIt(key), axis)) alone.push(one);
  }
  /** What is left of a set that moves the published answer once nothing more can be dropped from it. */
  const jointly = (key: string, axis: Axis): readonly StatementRef[] => {
    let together = statements;
    for (let isDropped = true; isDropped; ) {
      isDropped = false;
      for (const one of [...together].reverse()) {
        const rest = without(one, together);
        if (!isMoved(published(key), scales.under(rest)(key), axis)) continue;
        together = rest;
        isDropped = true;
      }
    }
    return together;
  };
  return (finding) =>
    (moved.get(finding) ?? []).map(({ axis, alone }) => ({
      axis,
      alone,
      together: alone.length > 0 ? [] : jointly(finding, axis),
    }));
}

/** A finding beneath another: the way down to it, and whether there is another way. */
type Reached = { readonly way: LensDifference["path"]; readonly from: string | null; otherWay: boolean };

/** The findings one comes to rest on, itself first, each by the shortest way down: as deep as a reading goes, past
 *  which nothing bears on it. */
// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
function reachOf(
  start: string,
  chain: ReadonlyMap<string, ChainFinding>,
  answering: ReadonlyMap<string, string>,
): ReadonlyMap<string, Reached> {
  const reached = new Map<string, Reached>([[start, { way: [], from: null, otherWay: false }]]);
  const isAbove = (key: string, one: string): boolean => {
    for (let at: string | null = key; at !== null; at = reached.get(at)?.from ?? null) if (at === one) return true;
    return false;
  };
  for (const [finding, { way }] of reached) {
    if (way.length + 1 >= DEPTH_BOUND) continue;
    for (const [leg, { target }] of (chain.get(finding)?.legs ?? []).entries()) {
      const on = target.kind === "inquiry" ? answering.get(target.inquiry) : undefined;
      if (on === undefined) continue;
      const held = reached.get(on);
      if (held === undefined) reached.set(on, { way: [...way, { finding, leg }], from: finding, otherWay: false });
      // Going round a circle is no other way down.
      else if (!isAbove(finding, on)) held.otherWay = true;
    }
  }
  return reached;
}

function reweighed(
  document: CaseDocument,
  changes: readonly Change[],
  statements: readonly StatementRef[],
): readonly ReweighedFinding[] {
  const { chain, bar } = document;
  const scales = new Scales(document, changes);
  const [published, under] = [scales.under([]), scales.under(statements)];
  const made = madeIn(chain, statements, scales);
  const roles = new Map(document.findings.map(({ key, role }) => [key, role]));
  const byKey = new Map(chain.map((finding) => [finding.key, finding]));
  const answering = new Map(chain.map(({ inquiry, key }) => [inquiry as string, key]));
  const changesOn = new Map<string, Change[]>();
  for (const one of changes) {
    const held = changesOn.get(one.finding);
    if (held === undefined) changesOn.set(one.finding, [one]);
    else held.push(one);
  }

  return chain.map(({ key }) => {
    const reached = reachOf(key, byKey, answering);
    const isWayOf = (at: string): boolean => {
      for (let on: string | null = at; on !== null; on = reached.get(on)?.from ?? null)
        if (reached.get(on)?.otherWay === true) return true;
      return false;
    };
    const beneath = [...reached].flatMap(([finding, { way }]) => {
      const held = byKey.get(finding);
      return held === undefined ? [] : [{ finding, way, held, otherWays: isWayOf(finding) }];
    });
    return {
      finding: key,
      role: roles.get(key) ?? "beneath",
      published: published(key),
      under: under(key),
      bar: { published: againstBar(bar, published(key)), under: againstBar(bar, under(key)) },
      made: made(key),
      differences: beneath.flatMap(({ finding, way, otherWays }) =>
        (changesOn.get(finding) ?? []).map(
          ({ by, change, effect, leg }): LensDifference => ({
            by,
            change,
            effect,
            path: [...way, { finding, leg }],
            otherWays,
          }),
        ),
      ),
      notWeighed: {
        // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
        legs: beneath.flatMap(({ finding, held }) =>
          held.legs.flatMap((one, leg) => ("published" in one || "accepted" in one ? [{ finding, leg }] : [])),
        ),
        claims: beneath.flatMap(({ finding, held }) =>
          held.appliedToClaim.map((statement) => ({ finding, statement })),
        ),
      },
    };
  });
}

// canon:jkcfra — How regrade and rerun work
// canon:y1wem8 — An importing team applies its own lens to an imported case
export function reweigh(
  document: CaseDocument,
  lens: Lens,
): Outcome<Reweighing, LensDoesNotFit, { readonly misfits: readonly LensMisfit[] }> {
  const misfits = misfitsOf(document, lens);
  if (misfits.length > 0) return refuse("lens_does_not_fit", { misfits });
  const changes = changesOf(document, lens);
  return accept({
    lens: lens.is,
    findings: reweighed(document, changes, statementsOf(document, lens, changes)),
    // canon:9bwc6m — Every regrade report states its honest limit
    limit: "reweighs_only_the_analysis_that_exists",
  });
}
