// What a caller is shown of a chain: the legs they may see with what each earned, and a strength whose answers count
// everything while its parts are worked out from what they see. What is withheld is said once, with no number.

import { type GradeLetter, weakerGrade } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  AXES,
  type Axis,
  type AxisReading,
  type Bound,
  freezeStrength,
  type LegFacts,
  type LegReading,
  type SetReading,
} from "@civicsmith/slice-basis";
import type {
  AxisShown,
  BasisShown,
  Earning,
  LegCondition,
  LegReadingShown,
  LegShown,
  QuestionId,
  SetShown,
  StrengthShown,
} from "../contract.ts";
import { type Finding, groundsShown, METHOD, originsShown, type Resolved, strengthIn } from "./chain.ts";
import type { Condition, LegRead } from "./earned.ts";
import { heldOf, marksOf } from "./question.ts";
import { Eyes, startedBy, stoodOf } from "./sight.ts";
import { plain } from "./values.ts";

/** One caller's look at a chain. */
export class Look {
  readonly resolved: Resolved;
  readonly eyes: Eyes;
  readonly #seen = new Map<string, readonly boolean[] | null>();

  constructor(resolved: Resolved, ctx: CallContext) {
    this.resolved = resolved;
    this.eyes = new Eyes(resolved.state, ctx);
  }

  finding(id: string): Finding {
    const found = this.resolved.findings.get(id);
    if (found === undefined) throw new TypeError("inquiry: a finding is asked of a chain that has none of it");
    return found;
  }

  /** Whether the call may see a question of the chain. */
  sees(id: string): boolean {
    return !this.eyes.hides(id);
  }

  /** Whether the call may see what each leg of a finding names. */
  legs(id: string): readonly boolean[] {
    const known = this.#seen.get(id);
    if (known !== undefined && known !== null) return known;
    const { legs, version } = this.finding(id);
    const event = startedBy(this.resolved.state, id);
    const seen = legs.map(({ leg, key }) => this.eyes.seesTarget(leg.target, event(version, key)));
    this.#seen.set(id, seen);
    return seen;
  }

  /** What has become of what a leg names, but for what would tell of a thing the call may not see. */
  conditions(read: Pick<LegRead, "conditions">): readonly LegCondition[] {
    return read.conditions.filter(({ tells }) => tells === null || !this.eyes.hides(tells)).map(told);
  }

  /** Whether the call may see all of a chain. */
  get whole(): boolean {
    return [...this.resolved.findings.keys()].every((id) => this.sees(id) && !this.legs(id).includes(false));
  }
}

const told = ({ what, since, move }: Condition): LegCondition => ({ what, since, move });

// ---- legs ----

const LEAST = { scale: "connection", letter: "A" as GradeLetter };
/** What a leg has on one axis: its bounds, and the weakest of them. */
// canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
export function earningOf(bounds: readonly Bound[]): Earning {
  if (bounds.length === 0) return { state: "none", letter: null, bounds };
  if (bounds.some((bound) => bound.letter === null)) return { state: "undetermined", letter: null, bounds };
  const weakest = bounds.reduce(
    (so, { letter }) => weakerGrade(so, { scale: "connection", letter: letter as GradeLetter }),
    LEAST,
  );
  return { state: "earned", letter: weakest.letter, bounds };
}

/** A leg of a finding as the call reads it. */
export function legShown(look: Look, id: string, at: number): LegShown {
  const { question, version, legs } = look.finding(id);
  const { leg, key, read } = legs[at] as Finding["legs"][number];
  const { drafted, applied } = marksOf(question, version, key);
  const { inherits, beneath } = read;
  const isRead = beneath !== null && look.resolved.findings.has(beneath.question);
  const strength =
    inherits?.from === "edition"
      ? inherits.strength
      : isRead && beneath !== null
        ? freezeStrength(strengthIn(look.resolved, beneath.question))
        : null;
  return {
    leg: key,
    target: plain(leg.target),
    role: leg.role,
    ground: leg.ground,
    hunch: leg.hunch,
    stated: { capture: leg.stated.capture ?? null, connection: leg.stated.connection ?? null },
    note: leg.note,
    drafted,
    by: leg.by,
    at: leg.at,
    capture: earningOf(read.capture),
    connection: earningOf(read.connection),
    testimony: read.testimony,
    wordsWider: read.wordsWider,
    through: read.through.filter(({ subject }) => look.eyes.seesSubject(subject)),
    inherits: strength === null ? null : { version: beneath?.version ?? null, strength },
    cited: stoodOf(look.resolved.state, id)(version, key)?.cited ?? null,
    applied,
    conditions: look.conditions(read),
  };
}

/** A basis as the call reads it, with every leg it may see. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export function basisShown(look: Look, id: string): BasisShown {
  const { question, version, basis, legs } = look.finding(id);
  const seen = look.legs(id);
  const shown = legs.flatMap((_, i) => (seen[i] ? [legShown(look, id, i)] : []));
  return {
    legs: shown,
    grounds: groundsShown(question, version, basis).filter(({ label }) => shown.some((leg) => leg.ground === label)),
    withheld: seen.includes(false),
  };
}

// ---- strength ----

/** The facts of a finding's legs the call sees, renumbered among themselves, and the places they had. */
function factsSeen(facts: readonly LegFacts[], seen: readonly boolean[]) {
  const places = facts.flatMap((_, i) => (seen[i] ? [i] : []));
  const now = new Map(places.map((place, i) => [place, i]));
  return {
    places,
    facts: places.map((place) => {
      const one = facts[place] as LegFacts;
      return { ...one, independentOf: one.independentOf.flatMap((other) => now.get(other) ?? []) };
    }),
  };
}

/** A finding's strength as the call reads it. */
// canon:fp5ec8 — Strength is one answer per axis, over two populations, reported side by side and never composed
// canon:m3nb22 — A count is a disclosure
export function strengthShown(look: Look, id: string, exploration = false): StrengthShown {
  const { resolved } = look;
  const { question, version, legs } = look.finding(id);
  const seen = look.legs(id);
  const all = strengthIn(resolved, id);
  const part = factsSeen(resolved.facts.get(id) ?? [], seen);
  const parts = strengthIn(resolved, id, part.facts);
  const key = (place: number) => (legs[place] as Finding["legs"][number]).key;
  const partKey = (place: number) => key(part.places[place] as number);

  const beneath = (path: Extract<LegReading, { readonly state: "counted" }>["beneath"]) => {
    const shown: { readonly question: QuestionId; readonly leg: ReturnType<typeof key> }[] = [];
    for (const { finding, leg } of path) {
      if (!look.sees(finding) || !look.legs(finding)[leg]) break;
      const at = look.finding(finding);
      shown.push({ question: at.question.id, leg: (at.legs[leg] as Finding["legs"][number]).key });
    }
    return shown;
  };
  const leg = (one: LegReading): LegReadingShown => {
    const base = { leg: partKey(one.leg), role: one.role, ground: one.ground, sourceWithheld: one.sourceWithheld };
    if (one.state !== "counted") return { ...base, state: one.state, why: one.why } as LegReadingShown;
    const { letter, loweredBy } = one;
    return { ...base, state: "counted", letter, loweredBy, beneath: beneath(one.beneath) };
  };
  const set = (one: SetReading): SetShown => ({
    state: one.state,
    letter: one.letter,
    setBy: one.state === "graded" ? partKey(one.setBy) : null,
    undeterminedAt: one.state === "undetermined" ? one.undeterminedAt.map(partKey) : [],
  });
  const axis = (name: Axis): AxisShown => {
    const [answer, seenPart]: readonly AxisReading[] = [all.axes[name], parts.axes[name]] as const;
    if (answer === undefined || seenPart === undefined) throw new TypeError("inquiry: an axis is graded");
    return {
      state: answer.state,
      letter: answer.letter,
      setBy: answer.state === "graded" && seen[answer.setBy] ? key(answer.setBy) : null,
      undeterminedAt: answer.state === "undetermined" ? answer.undeterminedAt.filter((one) => seen[one]).map(key) : [],
      sourceWithheld: answer.sourceWithheld,
      needed: seenPart.needed === null ? null : set(seenPart.needed),
      grounds: seenPart.grounds.map(({ label, reading }) => ({ label, reading: set(reading) })),
      legs: seenPart.legs.map(leg),
    };
  };
  const held = version === null ? null : heldOf(question, version);
  const isStated =
    version === null
      ? question.extras.structure !== null
      : question.versions.some((one) => one.name === version && one.by.by === "member") || held === null;
  return {
    question: question.id,
    version,
    method: METHOD,
    axes: Object.fromEntries(AXES.map((name) => [name, axis(name)])) as StrengthShown["axes"],
    hunches: parts.hunches,
    ungraded: parts.ungraded.map(partKey),
    origins: originsShown(
      resolved,
      id,
      (place) => seen[place] === true,
      (thing) => look.eyes.hides(thing),
    ),
    structure: isStated ? "stated" : "not_stated",
    conditions: [...resolved.findings.values()].flatMap((finding) => {
      if (!look.sees(finding.question.id)) return [];
      const visible = look.legs(finding.question.id);
      return finding.legs.flatMap(({ key: one, read }, i) => {
        const conditions = visible[i] ? look.conditions(read) : [];
        return conditions.length === 0 ? [] : [{ question: finding.question.id, leg: one, conditions }];
      });
    }),
    exploration,
    withheld: !look.whole,
  };
}
