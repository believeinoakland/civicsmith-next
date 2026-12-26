// What the case of a draft reaches, worked out from its findings alone and with no case composed. It is the one answer
// to what is in a case: what may be credited, looked through, left out and stated all go by it.

import { arrivalNamed, arrivalsOf, gradeOf } from "@civicsmith/intake-capture";
import { arrivalsGiven, attributionOf, restsOf } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type { CreditLevel, LegTarget } from "@civicsmith/slice-basis";
import type { ObservationId } from "@civicsmith/slice-content";
import { observationsNamed } from "@civicsmith/slice-content";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { stanceOf, stancesTaken } from "@civicsmith/slice-project-stances";
import { type Chain, chainOf } from "@civicsmith/slice-question-reading";
import type { EvidencePart } from "@civicsmith/slice-review-copies";
import { calculationForCase, gradeFactsOf } from "@civicsmith/substrate-analysis";
import { occurrenceAt } from "@civicsmith/substrate-obligations";
import { readStandard } from "@civicsmith/substrate-standards";
import { connectionFrom } from "@civicsmith/substrate-ties";
import type * as C from "../contract.ts";
import { heldCredit, remember, wordId } from "./credit.ts";
import { goneFor } from "./gone.ts";
import { isSession, type State } from "./state.ts";
import { unique } from "./values.ts";

/** From the least a reader is told of a member to the most. */
const LEVELS: readonly CreditLevel[] = ["team", "project", "cover", "name"];

export const isObservation = (id: string): boolean => id.startsWith("OBS");
/** Whether the call sees a document or an observation, asked of its owner at every read. */
export const seesMaterial = (state: State, ctx: CallContext, id: Id<string>): boolean =>
  isObservation(id)
    ? observationsNamed(state.given.contents, ctx, [id])[0] != null
    : gradeOf(state.given.capturing, ctx, id).ok;

/** What stands behind a document, however far, by which way it came from it: an archive by cutting, an original by
 *  redacting, a register's file by keeping. */
export function behindOf(state: State, id: Id<string>, by: "any" | "unpacked"): readonly Id<string>[] {
  const found = new Set<Id<string>>();
  const from = [id];
  for (let one = from.pop(); one !== undefined; one = from.pop())
    for (const arrived of isObservation(one) ? [] : arrivalsOf(state.given.capturing, one)) {
      if (arrived.from === null || arrived.from === id || found.has(arrived.from)) continue;
      if (by === "unpacked" && arrived.came !== "unpacked") continue;
      found.add(arrived.from);
      from.push(arrived.from);
    }
  return [...found];
}

type By = C.MaterialReached["by"][number];
type Found = { readonly by: Set<By>; reliedOn: boolean; seen: boolean };
type Documents = {
  readonly documents: readonly Id<string>[];
  readonly seen: boolean;
  readonly unread: EvidencePart | null;
};
const none = (seen: boolean, unread: EvidencePart | null = null): Documents => ({ documents: [], seen, unread });

/** The inputs that may rest on no document though everything of them was read: a visit or a set may name an event that
 *  a member's word attests, and another calculation may be of such a one. */
const WORD_ALONE = ["set", "draw", "calculation"] as const;

/** The documents that a calculation's inputs were read from. */
function ofCalculation(state: State, ctx: CallContext, id: Id<"CALC">): Documents {
  const facts = gradeFactsOf(state.given.analysis, ctx, id);
  if (!facts.ok) return none(false);
  const whole = calculationForCase(state.given.analysis, ctx, id);
  const inputs = whole.ok ? whole.value.calculation.inputs : [];
  const rests = facts.value.restsOn();
  const mayBeWord = (name: string) =>
    inputs.some((input) => input.name === name && WORD_ALONE.some((kind) => kind in input.ref));
  return {
    documents: unique(rests.flatMap(({ documents }) => documents)),
    seen: true,
    unread: rests.every((one) => one.whole || mayBeWord(one.name)) ? null : "calculations",
  };
}
/** The documents that hold a standard's text, or the passage that cites it. */
async function ofStandard(state: State, ctx: CallContext, norm: string): Promise<Documents> {
  const read = await call(state.given.ops, ctx, readStandard, { standard: norm });
  // What is no standard, such as a law, is held as text by the same kind of row, whose text the leg's own reading had.
  if (!read.ok) return none(true, "materials");
  const { held } = read.value.norm;
  const passages =
    held.state === "text" ? held.text : held.state === "cited" && held.citedBy !== null ? [held.citedBy] : [];
  return { documents: unique(passages.map(({ document }) => document as Id<string>)), seen: true, unread: null };
}
/** The documents that hold an occurrence's rule and the date that set it running. */
async function ofOccurrence(
  state: State,
  ctx: CallContext,
  { obligation, occurrence }: Extract<LegTarget, { readonly kind: "occurrence" }>,
): Promise<Documents> {
  const read = await occurrenceAt(state.given.obligations, ctx, { obligation, occurrence, asOf: state.instant() });
  if (!read.ok) return none(true, "materials");
  const passages = [...read.value.source.passages, ...(read.value.trigger?.passages ?? [])];
  return {
    documents: unique(passages.map(({ document }) => document as Id<string>)),
    seen: true,
    unread: read.value.unread.length > 0 ? "materials" : null,
  };
}
/** The documents that hold a derived connection: those it was read in, and those it cites. */
function ofConnection(
  state: State,
  ctx: CallContext,
  { id, from }: Extract<LegTarget, { readonly kind: "derived_connection" }>,
): Documents {
  const read = connectionFrom(state.given.ties, ctx, id, from);
  if (!read.ok) return none(true, "materials");
  const { references, cites } = read.value.connection;
  const passages = [references.from?.passage, references.to?.passage, ...cites];
  return {
    documents: unique(passages.flatMap((one) => (one == null ? [] : [one.document as Id<string>]))),
    seen: true,
    unread: null,
  };
}
const BY = {
  calculation: "calculation",
  standard: "standard",
  occurrence: "occurrence",
  derived_connection: "connection",
} as const;

/** The members who gave their word for how a document that came off the record reached the team: those behind each
 *  arrival in which a person gave it. `null` where that can't be told. */
// canon:51xhbz — How a firsthand observation is attributed is the member's choice among four levels
function vouching(state: State, ctx: CallContext, document: Id<string>): readonly Actor[] | null {
  const { sources, capturing } = state.given;
  const rests = restsOf(sources, ctx, document, "public");
  if (!rests.ok) return null;
  // One arrival of it at least came from no person, and nothing is told of anyone who gave it as well.
  if (rests.value === "no_source") return [];
  const given = arrivalsGiven(sources, ctx, document);
  if (!given.ok) return null;
  return unique(given.value.arrivals.flatMap(({ arrival }) => arrivalNamed(capturing, arrival)?.arrived?.by ?? []));
}

/** Whether a member has said that they know who gave a document. */
const vouchesFor = (state: State, ctx: CallContext, document: Id<string>, member: Actor): boolean => {
  const told = attributionOf(state.given.sources, ctx, document, "public");
  return told.ok && told.value.sources.some(({ said }) => said.some(({ by, knows }) => knows && by === member));
};

// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:enk06k — Only a concluded finding may be a member of a case
export async function reachIn(state: State, ctx: CallContext, asked: C.ReachAsked): Promise<C.CaseReach> {
  const { project, draft, stands } = asked;
  const { stances, reading, contents } = state.given;
  const here: C.DraftHere = { project, draft, stands };
  const unread = new Set<EvidencePart>();
  const findings = new Map<string, C.FindingReached>();
  const chains = new Map<string, Chain>();
  const materials = new Map<Id<string>, Found>();
  const calculations = new Map<Id<"CALC">, boolean>();
  let withheld = false;

  const taken = stancesTaken(stances, ctx, project);
  if (!taken.ok) unread.add("findings");
  const pinned = asked.findings.flatMap(({ question, version }) =>
    version === null ? [] : [[question, version] as const],
  );
  const standing = new Map<Id<string>, string>([...(taken.ok ? taken.value : []), ...pinned]);

  const reachFinding = (one: C.FindingReached): void => {
    const held = findings.get(one.question);
    findings.set(
      one.question,
      held === undefined
        ? one
        : {
            question: one.question,
            version: held.version ?? one.version,
            entry: held.entry ?? one.entry,
            reliedOn: held.reliedOn || one.reliedOn,
            seen: held.seen || one.seen,
          },
    );
  };
  const reachMaterial = (id: Id<string>, by: By, reliedOn: boolean, seen: boolean): void => {
    const sees = seen && seesMaterial(state, ctx, id);
    const held = materials.get(id) ?? { by: new Set<By>(), reliedOn: false, seen: false };
    held.by.add(by);
    held.reliedOn ||= reliedOn;
    held.seen ||= sees;
    materials.set(id, held);
  };

  // The version each finding of the draft is asked at: what the project stands on, while its conclusion does.
  const roots: (C.ReachAsked["findings"][number] & { readonly at: string })[] = [];
  for (const one of asked.findings) {
    let at = one.version;
    let seen = true;
    if (at === null) {
      const stance = await stanceOf(stances, ctx, project, one.question);
      if (stance.ok)
        at = stance.value.stance.conclusion === null ? null : (stance.value.stance.stands?.version ?? null);
      else seen = stance.code !== "question_unknown";
    }
    reachFinding({ question: one.question, version: at, entry: one.entry, reliedOn: one.role === "relied_on", seen });
    if (!seen) withheld = true;
    else if (at !== null) roots.push({ ...one, at });
  }

  const chainAt = (one: (typeof roots)[number], credits: Parameters<typeof chainOf>[2]["credits"]) =>
    chainOf(reading, ctx, { question: one.question, version: one.at, stands: standing, audience: "public", credits });
  for (const one of roots) {
    const chain = await chainAt(one, []);
    if (chain.ok) chains.set(one.question, chain.value);
    else unread.add("chain");
  }

  // What the legs of every finding name, a finding beneath one that is relied on being relied on itself.
  const reached = new Map<string, { readonly target: LegTarget; reliedOn: boolean; seen: boolean }>();
  for (const { question, role } of roots) {
    const chain = chains.get(question);
    if (chain === undefined) continue;
    const reliedOn = role === "relied_on";
    if (!chain.whole) unread.add("chain");
    for (const finding of chain.findings.values()) {
      const { version, seen } = finding;
      if (!seen) withheld = true;
      if (finding.question !== question)
        reachFinding({ question: finding.question, version, entry: null, reliedOn, seen });
      for (const leg of finding.legs) {
        const key = JSON.stringify(leg.target);
        const held = reached.get(key);
        reached.set(key, {
          target: leg.target,
          reliedOn: reliedOn || (held?.reliedOn ?? false),
          seen: (seen && leg.seen) || (held?.seen ?? false),
        });
      }
    }
  }
  for (const { target, reliedOn, seen } of reached.values()) {
    if (target.kind === "content") {
      reachMaterial(target.document, "leg", reliedOn, seen);
      continue;
    }
    if (!seen) withheld = true;
    if (!(target.kind in BY)) continue;
    const behind =
      target.kind === "calculation"
        ? ofCalculation(state, ctx, target.calculation)
        : !seen
          ? none(false)
          : target.kind === "standard"
            ? await ofStandard(state, ctx, target.norm)
            : target.kind === "occurrence"
              ? await ofOccurrence(state, ctx, target)
              : target.kind === "derived_connection"
                ? ofConnection(state, ctx, target)
                : none(true);
    if (target.kind === "calculation") calculations.set(target.calculation, seen && behind.seen);
    if (!behind.seen) withheld = true;
    if (behind.unread !== null) unread.add(behind.unread);
    for (const document of behind.documents)
      reachMaterial(document, BY[target.kind as keyof typeof BY], reliedOn, seen);
  }

  // Who contributed what. Of one the call may not see its author isn't told, and `withheld` says that something is.
  const contributions: { of: C.ContributionIn; by: Actor; seen: boolean }[] = [];
  const words: { id: string; document: string | null; member: Actor }[] = [];
  for (const [id, one] of materials) {
    if (!one.seen) {
      // Of one removed since, that the caller could have seen, nothing is withheld from them.
      if (!goneFor(state, ctx, id)) withheld = true;
      continue;
    }
    if (isObservation(id)) {
      const by = observationsNamed(contents, ctx, [id])[0]?.by;
      if (by === undefined) continue;
      words.push({ id, document: null, member: by });
      contributions.push({ of: { observation: id as ObservationId }, by, seen: true });
      continue;
    }
    const members = vouching(state, ctx, id);
    if (members === null) unread.add("materials");
    for (const member of members ?? []) {
      const word = wordId(state, project, id, member);
      words.push({ id: word, document: id, member });
      contributions.push({ of: { attested: word }, by: member, seen: true });
    }
  }
  remember(state, project, words);
  if (isSession(ctx)) {
    if (state.given.position(ctx, project) === "owner")
      contributions.push({ of: { publishing: ctx.caller }, by: ctx.caller, seen: true });
    contributions.push({ of: { everythingElse: ctx.caller }, by: ctx.caller, seen: true });
  }

  // Each chain is read again at the levels in force, which decide what a member's word counts for: of an observation its
  // author's; of a document from a source who is not named, that of a member who knows them and vouches.
  const levels = new Map<string, CreditLevel>();
  for (const { of, by } of contributions) {
    if (!("observation" in of) && !("attested" in of)) continue;
    const level = heldCredit(state, here, of).credit?.level;
    const id = "observation" in of ? of.observation : words.find((word) => word.id === of.attested)?.document;
    if (level === undefined || id == null) continue;
    if ("attested" in of && !vouchesFor(state, ctx, id as Id<string>, by)) continue;
    const held = levels.get(id);
    if (held === undefined || LEVELS.indexOf(level) > LEVELS.indexOf(held)) levels.set(id, level);
  }
  const credits = [...reached.values()].flatMap(({ target }) => {
    const level = target.kind === "content" ? levels.get(target.document) : undefined;
    return target.kind === "content" && level !== undefined
      ? [{ piece: { document: target.document, address: target.address }, level }]
      : [];
  });
  if (credits.length > 0)
    for (const one of roots) {
      const chain = await chainAt(one, credits);
      if (chain.ok) chains.set(one.question as QuestionId, chain.value);
      else unread.add("chain");
    }

  return {
    draft: here,
    findings: [...findings.values()],
    chains,
    materials: [...materials].map(([material, one]) => ({
      material,
      by: [...one.by],
      reliedOn: one.reliedOn,
      seen: one.seen,
      behind: behindOf(state, material, "any"),
    })),
    calculations: [...calculations].map(([calculation, seen]) => ({ calculation, seen })),
    contributions,
    withheld,
    unread: [...unread],
  };
}
