// The findings of the case and all beneath them, as the case states each; and their strength, the sources and credits of
// this case counted. What a leg is worth is `slice/question-reading`'s to resolve and `slice/basis`' to grade.
import type { Id } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import {
  type ChainFacts,
  type FrozenStrength,
  freezeStrength,
  GRADING_VERSION,
  gradeChain,
  type LegFacts,
} from "@civicsmith/slice-basis";
import { debtOf, lensFor } from "@civicsmith/slice-bias";
import { CASE_FORMAT, type CaseFinding, writeFinding } from "@civicsmith/slice-case-document";
import {
  type CaseFalsifier,
  type CaseLeg,
  type ChainFinding,
  type ConcludedUnder,
  isFindingKey,
} from "@civicsmith/slice-case-facts";
import { readVersion } from "@civicsmith/slice-citing";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { stanceOf } from "@civicsmith/slice-project-stances";
import { editionsOfFinding, findingEdition } from "@civicsmith/slice-publication";
import { type FindingResolved, originsMark, readQuestion } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { type Acts, bindingStated } from "./cited.ts";
import type { OfCase } from "./feeds.ts";
import { legRests, type Unmeasured } from "./legs.ts";
import type { Making } from "./making.ts";
import type { FindingPin, Pins } from "./pins.ts";
import { ownSightOfRules, versionHeld } from "./seen.ts";

type StanceRead = Extract<Awaited<ReturnType<typeof stanceOf>>, { readonly ok: true }>["value"];
/** A question's key in the case: its id, in the words and hyphens a key may hold. It names a folder of the file. */
export function findingKey(question: string): string {
  const key = question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return isFindingKey(key) ? key : `q-${sha256(question).slice(0, 24)}`;
}

/** Every finding of the case's chains, each once, resolved and with its facts, by its question's id. */
function gathered(making: Making) {
  const facts = new Map<string, readonly LegFacts[]>();
  const findings = new Map<string, FindingResolved>();
  let whole = true;
  for (const chain of making.reach.chains.values()) {
    whole &&= chain.whole;
    for (const [id, one] of chain.facts) facts.set(id, one);
    for (const [id, one] of chain.findings) findings.set(id, one);
  }
  return { facts, findings, whole };
}
/** The strength of every finding of the case, by its question's id, as an edition freezes it. */
export function strengths(facts: ChainFacts): ReadonlyMap<string, FrozenStrength> {
  const graded = gradeChain(GRADING_VERSION, facts);
  return new Map(graded.ok ? [...graded.value].map(([id, one]) => [id, freezeStrength(one)]) : []);
}

/** How the bias a conclusion was made under stands to the one in force: settled where a member looked again. */
// canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
function concludedUnder(making: Making, stance: StanceRead | null): ConcludedUnder {
  const conclusion = stance?.stance.conclusion;
  if (conclusion == null) return "undetermined";
  const debt = debtOf(making.state.given.bias, making.ctx, { kind: "finding" as never, id: conclusion.act });
  if (debt?.stands === "none" || debt?.stands === "settled") return "in_force";
  if (debt?.stands === "open") return "another";
  const { lens } = conclusion.lens;
  const now = lensFor(making.state.given.bias, making.ctx, making.project);
  if (lens.inForce === null || now.inForce === null) return "undetermined";
  const isSame = lens.inForce ? now.inForce && now.fingerprint === lens.fingerprint : !now.inForce;
  return isSame ? "in_force" : "another";
}
/** What would overturn a finding: by the project's own conclusion, else by the question's; `null` where nobody said, or
 *  what was said was removed for good. */
function falsifierOf(making: Making, stance: StanceRead | null, question: string): CaseFalsifier | null {
  const own = questionOf(making.state.given.inquiries, making.ctx, question);
  const kept = stance?.stance.conclusion?.falsifier ?? (own.ok ? own.value.conclusion?.falsifier : null) ?? null;
  if (kept === null) return null;
  if ("none" in kept)
    return { none: true, acceptedBy: making.creditOf(kept.acceptedBy), acceptedAt: making.moment(kept.acceptedAt) };
  return kept.stated === null ? null : { stated: kept.stated };
}
/** Whether a question stands in a published case of ours. */
const isPublished = (making: Making, question: string): boolean =>
  editionsOfFinding(making.state.given.publication, question as Id<"INQ">, null, null, 1).items.length > 0;

/** Notes whether a finding's words began as a machine's draft: its question, its claim, what would overturn it, or why
 *  a set of its reasons is enough by itself. `false` where that can't be read. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
async function draftedNoted(making: Making, one: FindingResolved, stance: StanceRead | null): Promise<boolean> {
  const { question, version } = one;
  const { ops } = making.state.given;
  const asked = await call(ops, making.ctx, readQuestion, { question });
  const adopted = await call(ops, making.ctx, readVersion, { question, version: version ?? "" });
  if (!asked.ok || !adopted.ok) return false;
  const { drafted, suggested } = adopted.value;
  // A version that a machine suggested whole began as its draft, unless the member wrote their own in its place.
  const taken = suggested === null || suggested.uptake === "own_words" ? null : suggested.uptake;
  const conclusion = stance?.stance.conclusion;
  making.began(
    { finding: findingKey(question) },
    asked.value.drafted,
    drafted,
    taken === null ? null : { edited: taken !== "as_proposed" },
    conclusion == null ? asked.value.conclusion?.drafted : conclusion.falsifierDrafted,
    ...one.grounds.map((ground) => ground.drafted),
  );
  return true;
}

type LegUnmeasured = Unmeasured & Pick<CaseLeg, "role" | "ground" | "facts">;
/** A finding as the case states it, but for whether each standard that a leg rests on binds. Its own text, which its
 *  digest is of, says nothing of that (`writeFinding`). */
type FindingUnmeasured = Omit<ChainFinding, "legs"> & { readonly legs: readonly LegUnmeasured[] };

/** One finding as the case states it, or `null` where something of it can't be stated: whoever can mend that is told all
 *  that stands in the way of it, and not the first thing. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
async function findingStated(
  making: Making,
  one: FindingResolved,
  facts: readonly LegFacts[],
  stance: StanceRead | null,
): Promise<FindingUnmeasured | null> {
  const inquiry = one.question as unknown as Id<"INQ">;
  const falsifier = falsifierOf(making, stance, one.question);
  if (falsifier === null && one.seen) making.want({ want: "falsifier_stated", finding: one.question as QuestionId });
  if (one.version === null || one.claim === null || !one.seen) return null;
  const legs: LegUnmeasured[] = [];
  for (const [at, leg] of one.legs.entries()) {
    const fact = facts[at];
    const rests = leg.seen ? await legRests(making, leg.target, { question: inquiry, leg: at }) : null;
    if (fact === undefined || rests === null) continue;
    const { own, hunch, independentOf, applied, role, ground } = fact;
    legs.push({ ...rests, role, ground, facts: { own, hunch, independentOf, applied } });
  }
  if (falsifier === null || legs.length < one.legs.length) return null;
  if (!(await draftedNoted(making, one, stance))) return null;
  const { dividedFrom } = one;
  const siblings = dividedFrom?.siblings.filter((id) => isPublished(making, id)) ?? [];
  return {
    key: findingKey(one.question),
    inquiry,
    question: one.words,
    version: one.version,
    claim: one.claim,
    // Whether a rule was broken the evidence decides, and the case states it in a determination, not of a finding.
    // canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
    againstOffice: null,
    falsifier,
    legs,
    grounds: one.grounds.map(({ label, assertedBy, at, statement }) => ({
      label,
      assertedBy: making.creditOf(assertedBy),
      at: making.moment(at),
      statement,
    })),
    independence: {
      state: one.origins.state,
      shared: one.origins.shared.map(({ first, second, through }) => ({
        first,
        second,
        // A kind that tells of a source is told already as `not_told`; one that the case itself withholds is too.
        through: through.map((kind) => (kind === "not_told" || kind === "person" ? "not_stated" : kind)),
      })),
    },
    appliedToClaim: (stance?.reading.applied ?? [])
      .filter(({ leg }) => leg === null)
      .map(({ statement }) => statement.statement),
    concludedUnder: concludedUnder(making, stance),
    dividedFrom:
      dividedFrom === null
        ? null
        : {
            parent: isPublished(making, dividedFrom.parent)
              ? (dividedFrom.parent as unknown as Id<"INQ">)
              : "not_published",
            siblings: siblings as unknown as readonly Id<"INQ">[],
            othersNotPublished: siblings.length < dividedFrom.siblings.length || !dividedFrom.seen,
          },
  };
}

/** Whose acts the case's determinations are of: the office of each, as it is read, when it acted, and the questions it
 *  rests on here; `null` where that can't be told, when what was determined is unread. */
// canon:8ghvb1 — Undetermined is a first-class answer
function officesOf(making: Making, of: OfCase, states: C.FindingStatedAs) {
  return making.part("determinations", () => {
    const { determinations } = making.state;
    const given = determinations?.offices(making.ctx, making.project, of, states);
    return given?.map((one) => ({ ...one, office: making.readAs(one.office) })) ?? null;
  });
}
/** A finding with each standard that it rests on measured against the body it is for (`bindingStated`), or `null` where
 *  that can't be read of one. */
function measuredBy(making: Making, finding: FindingUnmeasured, acts: Acts): ChainFinding | null {
  const legs = finding.legs.flatMap((one, leg): CaseLeg[] => {
    if (!("standard" in one)) return [one];
    const binding = bindingStated(making, one.target, { question: finding.inquiry, leg }, acts);
    return binding === null ? [] : [{ ...one, standard: { ...one.standard, binding } }];
  });
  return legs.length < finding.legs.length ? null : { ...finding, legs };
}

type ActsJudged = Awaited<ReturnType<typeof officesOf>>;
/** The findings and the chain, each `null` where it can't be stated; what each finding rests on; and every
 *  office whose act the case sets beside a rule, `null` where that can't be told. */
export type ChainMade = {
  readonly findings: readonly CaseFinding[] | null;
  readonly chain: readonly ChainFinding[] | null;
  readonly strengths: ReadonlyMap<string, FrozenStrength>;
  readonly pins: readonly FindingPin[];
  readonly concerned: Pins["concerned"];
  /** Whose act each determination of the case is of, and when that was; `null` where that can't be told. */
  readonly acts: ActsJudged;
  /** Which findings it states, in which text. */
  readonly states: C.FindingStatedAs;
};
/** The chain is stated in two passes. Which determinations are the case's turns on whether it states a finding in the
 *  text they rest on, and against whom a standard is measured, on them: so each finding is stated first, then it is asked
 *  whose acts are judged, and then each standard is measured. */
export async function chainStated(
  making: Making,
  stands: ReadonlyMap<Id<string>, string>,
  of: OfCase,
): Promise<ChainMade> {
  const { given } = making.state;
  const { facts, findings, whole } = gathered(making);
  const worth = strengths(facts);
  const chosen = new Map(
    (making.asked.draft.parts.findings.words ?? []).flatMap(({ question, role, key }) =>
      typeof question === "string" ? [[question as string, { role, entry: key }] as const] : [],
    ),
  );
  const resting: Omit<FindingPin, "offices">[] = [];
  const sight = ownSightOfRules(making.state, making.project);
  const unmeasured = new Map<string, FindingUnmeasured>();
  let isWhole = whole && making.reach.findings.every(({ version, seen }) => version !== null && seen);
  for (const [id, one] of findings) {
    if (one.version === null) continue;
    const read = await stanceOf(given.stances, making.ctx, making.project, id);
    const stance = read.ok ? read.value : null;
    const own = questionOf(given.inquiries, making.ctx, id);
    resting.push({
      question: id,
      version: one.version,
      digest: versionHeld(making.state, making.ctx, id, one.version),
      entry: chosen.get(id)?.entry ?? null,
      role: chosen.get(id)?.role ?? null,
      key: findingKey(id),
      opens: own.ok ? (own.value.limitedTo === null ? [] : [own.value.limitedTo]) : [[]],
      origins: originsMark(given.reading, { question: one.question, version: one.version, stands }, sight),
    });
    making.places.set(JSON.stringify(["finding", id]), { to: "finding", finding: findingKey(id) });
    one.legs.forEach(({ leg }, at) => {
      making.places.set(JSON.stringify(["leg", id, leg]), { to: "leg", finding: findingKey(id), leg: at });
    });
    const finding = await findingStated(making, one, facts.get(id) ?? [], stance);
    if (finding === null) isWhole = false;
    else unmeasured.set(id, finding);
  }

  // A leg's binding is all that lacks, and the text is written without it.
  const digests = new Map(
    [...unmeasured].map(([id, one]) => [id, sha256(writeFinding(one as ChainFinding, CASE_FORMAT))] as const),
  );
  const states: C.FindingStatedAs = (question, digest) => {
    if (digests.get(question) !== digest) return null;
    return chosen.has(question) ? "chosen" : "beneath";
  };
  const acts = await officesOf(making, of, states);
  const actsOn = new Map(
    resting.map(({ question }): [string, Acts] => {
      const on = acts?.filter((act) => (act.findings as readonly string[]).includes(question)) ?? [];
      const acted = on.flatMap((one) => one.acted ?? []);
      return [
        question,
        { offices: [...new Set(on.map(({ office }) => office))], acted: acted.length < on.length ? null : acted },
      ];
    }),
  );
  const pins = resting.map((pin): FindingPin => ({ ...pin, offices: actsOn.get(pin.question)?.offices ?? [] }));
  const stated = new Map<string, ChainFinding>();
  for (const [question, on] of actsOn) {
    const one = unmeasured.get(question);
    const finding = one === undefined ? null : measuredBy(making, one, on);
    if (finding === null) isWhole = false;
    else stated.set(question, finding);
  }
  const concerned = acts === null ? null : [...new Set(acts.map(({ office }) => office))];

  // Those the draft names first, in its order; then those beneath.
  const order = [...chosen.keys(), ...[...stated.keys()].filter((id) => !chosen.has(id))];
  const chain = isWhole ? order.flatMap((id) => stated.get(id) ?? []) : null;
  if (chain === null || chain.length < order.length) {
    making.unread("chain");
    making.unread("findings");
    return { findings: null, chain: null, strengths: worth, pins, concerned, acts, states };
  }
  const members = [...chosen].flatMap(([id, { role }]): CaseFinding[] => {
    const finding = stated.get(id);
    const strength = worth.get(id);
    const digest = digests.get(id);
    if (finding === undefined || strength === undefined || digest === undefined) return [];
    return [
      {
        key: finding.key,
        role,
        edition: findingEdition(given.publication, finding.inquiry, digest),
        sha256: digest,
        strength,
      },
    ];
  });
  return {
    findings: members.length === chosen.size ? members : making.unread("findings"),
    chain,
    strengths: worth,
    pins,
    concerned,
    acts,
    states,
  };
}
