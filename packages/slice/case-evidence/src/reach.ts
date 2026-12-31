// What the case of a draft reaches, worked out from its findings alone and with no case composed. It is the one answer
// to what is in a case: what may be credited, looked through, left out and stated all go by it.

import { arrivalNamed, arrivalsOf, gradeOf } from "@civicsmith/intake-capture";
import { arrivalsGiven, attributionOf, restsOf } from "@civicsmith/intake-sources";
import { type Id, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type { CreditLevel, LegTarget } from "@civicsmith/slice-basis";
import type { ObservationId } from "@civicsmith/slice-content";
import { observationsNamed } from "@civicsmith/slice-content";
import { stanceOf, stancesTaken } from "@civicsmith/slice-project-stances";
import { type Chain, chainOf } from "@civicsmith/slice-question-reading";
import type { EvidencePart } from "@civicsmith/slice-review-copies";
import { gradeFactsOf } from "@civicsmith/substrate-analysis";
import { normDocuments } from "@civicsmith/substrate-norms";
import type { OccurrenceRead } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import { amountsBehind, connectionIn } from "./connections.ts";
import { heldCredit, remember, wordId } from "./credit.ts";
import { dutyIn } from "./duties.ts";
import { goneFor, isLimited } from "./gone.ts";
import { isSession, type State } from "./state.ts";
import { json, unique } from "./values.ts";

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
/** The documents behind what a leg names, and whether something of it could not be read. */
type Behind = { readonly documents: readonly Id<string>[]; readonly unread: EvidencePart | null };
const NOTHING: Behind = Object.freeze({ documents: [], unread: null });

/** The documents that a calculation's inputs were read from. An input that may rest on another that can't be told is
 *  unread; one that rests besides on somebody's word alone, in no document, is not. */
// canon:8ghvb1 — Undetermined is a first-class answer
function ofCalculation(state: State, who: CallContext, id: Id<"CALC">): Behind | null {
  const facts = gradeFactsOf(state.given.analysis, who, id);
  if (!facts.ok) return null;
  const rests = facts.value.restsOn();
  return {
    documents: unique(rests.flatMap(({ documents }) => documents)),
    unread: rests.every((one) => one.whole || one.why === "word_alone") ? null : "calculations",
  };
}
/** What a case states of an occurrence, or stands on, and a call may see wrongly: what set it running, when it was due, and
 *  whether its event lies within the limits of its duty. To whoever sees all that the project does the first two are the
 *  project's own (`dutyIn`), with the papers that show them, so that something they may not see keeps it out of nobody's sight, whether the law had ended or
 *  the event was on another day: the case itself says that a record not shown tells it otherwise. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
const daysOf = ({ occurrence: { derivation } }: OccurrenceRead): string =>
  json([derivation.triggerDate, derivation.dueDate, derivation.heldAgainst?.lies ?? null]);
/** The documents that hold an occurrence's rule, the date that set it running, and the amounts and limits by which it is
 *  one. An amount that the call can't be told of leaves the leg unread. One that its duty gives no more has
 *  none, and whoever states the leg says so. One of which the record gives other days than the call sees is `null`, as
 *  one it may not see is: the days it sees are wrong by what it may not see. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
async function ofOccurrence(
  state: State,
  who: CallContext,
  project: Id<string>,
  { obligation, occurrence }: Extract<LegTarget, { readonly kind: "occurrence" }>,
): Promise<Behind | null> {
  const asOf = instantAt(state.given.clock.now(), "second");
  const { read } = await dutyIn(state, who, project, { obligation, occurrence, asOf });
  const { read: given } = await dutyIn(state, state.given.whole(), project, { obligation, occurrence, asOf });
  if (!read.ok) return !given.ok && given.code === "occurrence_unknown" ? NOTHING : null;
  if (!given.ok || daysOf(given.value) !== daysOf(read.value)) return null;
  const passages = [...read.value.source.passages, ...(read.value.trigger?.passages ?? [])];
  const amounts = amountsBehind(state, who, read.value);
  return {
    documents: unique([...passages.map(({ document }) => document as Id<string>), ...(amounts ?? [])]),
    unread: read.value.unread.length > 0 || amounts === null ? "materials" : null,
  };
}
/** The documents that hold a derived connection. One that is derived no more has none, and whoever states the leg says so. */
function ofConnection(
  state: State,
  who: CallContext,
  project: Id<string>,
  target: Extract<LegTarget, { readonly kind: "derived_connection" }>,
): Behind | null {
  const read = connectionIn(state, who, project, target);
  if (read.ok) return { documents: read.value.documents, unread: null };
  return read.code === "connection_underived" ? NOTHING : null;
}
const BY = {
  calculation: "calculation",
  standard: "standard",
  occurrence: "occurrence",
  derived_connection: "connection",
} as const;
type Bringing = Extract<LegTarget, { readonly kind: keyof typeof BY }>;
const isBringing = (target: LegTarget): target is Bringing => target.kind in BY;
/** The documents behind a leg that names no document, as a call may see them; `null` where it may not see what the leg
 *  names, or nothing of that name is held. */
async function behindLeg(
  state: State,
  who: CallContext,
  project: Id<string>,
  target: Bringing,
): Promise<Behind | null> {
  if (target.kind === "calculation") return ofCalculation(state, who, target.calculation);
  if (target.kind === "occurrence") return ofOccurrence(state, who, project, target);
  if (target.kind === "derived_connection") return ofConnection(state, who, project, target);
  // The text of a standard, a law or a policy, or the passage that cites it.
  const documents = normDocuments(state.given.norms, who, target.norm);
  return documents.ok ? { documents: documents.value, unread: null } : null;
}

/** The members who gave their word for how a document that came off the record reached the team: those behind each
 *  arrival in which a person gave it. `null` where that can't be told. */
// canon:51xhbz — How a firsthand observation is attributed is the member's choice among four levels
export function vouching(state: State, ctx: CallContext, document: Id<string>): readonly Actor[] | null {
  const { sources, capturing } = state.given;
  const rests = restsOf(sources, ctx, document, "public");
  if (!rests.ok) return null;
  // One arrival of it at least came from no person, and nothing is told of anyone who gave it as well.
  if (rests.value === "no_source") return [];
  const given = arrivalsGiven(sources, ctx, document);
  if (!given.ok) return null;
  return unique(given.value.arrivals.flatMap(({ arrival }) => arrivalNamed(capturing, arrival)?.arrived?.by ?? []));
}

/** The members who captured a document, or what it was cut from or served with: each behind an arrival in which nobody
 *  gave it to them. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export function capturedBy(state: State, id: Id<string>, seen: readonly string[] = []): readonly Actor[] {
  if (isObservation(id) || seen.includes(id)) return [];
  return unique(
    arrivalsOf(state.given.capturing, id).flatMap(({ came, by, from }) =>
      came === "unpacked" || came === "with_page"
        ? from === null
          ? []
          : capturedBy(state, from, [...seen, id])
        : by !== null && CAPTURES.some((way) => way === came)
          ? [by]
          : [],
    ),
  );
}
const CAPTURES = ["fetched", "own_browser", "in_person", "imported"] as const;

/** Whether a member has said that they know who gave a document. */
const vouchesFor = (state: State, ctx: CallContext, document: Id<string>, member: Actor): boolean => {
  const told = attributionOf(state.given.sources, ctx, document, "public");
  return told.ok && told.value.sources.some(({ said }) => said.some(({ by, knows }) => knows && by === member));
};

/** What a case's determinations bring, each document with whether the call sees that they do: as whoever composes the case
 *  found it, or all that they could bring. That is read as the record has it too, so that a day a case may not tell the
 *  hours of is the same for whoever asks. One limited to projects is among it only for whoever composes the case, who
 *  must hold it back: no act of this package tells anybody of it. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function broughtByRules(
  state: State,
  ctx: CallContext,
  asked: C.ReachAsked,
  findings: readonly C.FindingReached[],
  isCited: (document: Id<string>) => boolean,
) {
  const { project, stands, rules } = asked;
  if (rules !== undefined && "these" in rules)
    return { documents: rules.these.map((one) => ({ ...one, seen: true })), unread: false };
  const reader = state.ruleEvidence;
  if (reader === null) return { documents: [], unread: false };
  const named = new Set(asked.findings.map(({ question }) => question));
  const of = {
    case: stands.as === "new_case" ? null : stands.case,
    // One that the project concludes no longer brings nothing in, as none of its legs does.
    findings: findings.flatMap(({ question, version }) => (named.has(question) && version !== null ? [question] : [])),
    rules: asked.chosen,
  };
  const all = reader(state.given.whole(), project, of, ctx);
  const shown = reader(ctx, project, of);
  const heldBack = rules === undefined ? null : new Set<string>(rules.allBut);
  const isLeftOut = (document: Id<string>): boolean =>
    heldBack === null ? isLimited(state, document) && !isCited(document) : heldBack.has(document);
  const sees = new Set<string>(shown?.map(({ document }) => document) ?? []);
  return {
    documents: [...(all ?? []), ...(shown ?? [])]
      .filter(({ document }) => !isLeftOut(document))
      .map((one) => ({ ...one, seen: sees.has(one.document) })),
    unread: shown === null || all === null,
  };
}

/** All that a case reaches is read as the record has it, and beside each part whether the call may see it: what it may
 *  not see brings its documents in too, unseen, since the days a case may not tell the hours of turn on them. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:enk06k — Only a concluded finding may be a member of a case
export async function reachIn(state: State, ctx: CallContext, asked: C.ReachAsked): Promise<C.CaseReach> {
  const { project, draft, stands } = asked;
  const { stances, reading, contents, whole } = state.given;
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
  const standsOn = async (who: CallContext, question: string) => {
    const stance = await stanceOf(stances, who, project, question);
    if (!stance.ok) return { at: null, seen: stance.code !== "question_unknown" };
    const { conclusion, stands: on } = stance.value.stance;
    return { at: conclusion === null ? null : (on?.version ?? null), seen: true };
  };
  type Root = C.ReachAsked["findings"][number] & { readonly at: string };
  const chainAt = (who: CallContext, one: Root, credits: Parameters<typeof chainOf>[2]["credits"]) =>
    chainOf(reading, who, { question: one.question, version: one.at, stands: standing, audience: "public", credits });
  // Each with its chain, which of a question the call may not see is read as the record has it and given to nobody.
  const roots: { readonly root: Root; readonly chain: Chain; readonly seen: boolean }[] = [];
  for (const one of asked.findings) {
    const stands = one.version === null ? await standsOn(ctx, one.question) : { at: one.version, seen: true };
    let { at, seen } = stands;
    if (!seen) ({ at } = await standsOn(whole(), one.question));
    if (at !== null) {
      const root: Root = { ...one, at };
      let chain = await chainAt(ctx, root, []);
      if (chain.ok) chains.set(one.question, chain.value);
      else if (chain.code === "question_unknown") {
        seen = false;
        chain = await chainAt(whole(), root, []);
      }
      if (chain.ok) roots.push({ root, chain: chain.value, seen });
      else unread.add("chain");
    }
    reachFinding({ question: one.question, version: at, entry: one.entry, reliedOn: one.role === "relied_on", seen });
    if (!seen) withheld = true;
  }

  // What the legs of every finding name, a finding beneath one that is relied on being relied on itself.
  const reached = new Map<string, { readonly target: LegTarget; reliedOn: boolean; seen: boolean }>();
  for (const { root, chain, seen: isSeen } of roots) {
    const { question, role } = root;
    const reliedOn = role === "relied_on";
    if (!chain.whole) unread.add("chain");
    for (const finding of chain.findings.values()) {
      const { version } = finding;
      const seen = isSeen && finding.seen;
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
    if (!isBringing(target)) continue;
    const behind = await behindLeg(state, whole(), project, target);
    const shown = seen ? await behindLeg(state, ctx, project, target) : null;
    if (target.kind === "calculation") calculations.set(target.calculation, shown !== null);
    if (behind === null) unread.add(target.kind === "calculation" ? "calculations" : "materials");
    else if (behind.unread !== null) unread.add(behind.unread);
    if (behind !== null && (shown === null || (shown.unread !== null && behind.unread === null))) withheld = true;
    // One the call sees, but not that this rests on it, is told as out of its sight.
    for (const document of unique([...(behind?.documents ?? []), ...(shown?.documents ?? [])]))
      reachMaterial(document, BY[target.kind], reliedOn, shown?.documents.includes(document) ?? false);
  }

  const cited = new Set(materials.keys());
  const brought = broughtByRules(state, ctx, asked, [...findings.values()], (document) => cited.has(document));
  if (brought.unread) unread.add("determinations");
  for (const { document, findings: of, seen } of brought.documents) {
    // One the call sees, but not that a determination brings it.
    if (!seen && !goneFor(state, ctx, document)) withheld = true;
    reachMaterial(
      document,
      "determination",
      of.some((question) => findings.get(question)?.reliedOn === true),
      seen,
    );
  }

  // Who contributed what. Of one the call may not see its author isn't told, and `withheld` says that something is.
  const contributions: C.CaseReach["contributions"][number][] = [];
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
      contributions.push({ of: { observation: id as ObservationId }, by, seen: true, attests: null });
      continue;
    }
    const members = vouching(state, ctx, id);
    if (members === null) unread.add("materials");
    for (const member of members ?? []) {
      const word = wordId(state, project, id, member);
      words.push({ id: word, document: id, member });
      contributions.push({ of: { attested: word }, by: member, seen: true, attests: id });
    }
  }
  remember(state, project, words);
  if (isSession(ctx) && state.given.position(ctx, project) === "owner")
    contributions.push({ of: { publishing: ctx.caller }, by: ctx.caller, seen: true, attests: null });
  // Everything else a case shows of a member: here the caller's own, and that of whoever captured a document.
  const capturing = [...materials].flatMap(([id, one]) => (one.seen ? capturedBy(state, id) : []));
  for (const by of unique([...(isSession(ctx) ? [ctx.caller] : []), ...capturing]))
    contributions.push({ of: { everythingElse: by }, by, seen: true, attests: null });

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
    for (const { root } of roots.filter(({ seen }) => seen)) {
      const chain = await chainAt(ctx, root, credits);
      if (chain.ok) chains.set(root.question, chain.value);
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
