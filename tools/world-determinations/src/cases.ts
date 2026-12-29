// How every test above `slice/determinations` comes to a determination: a rule in force for an office (`ruleOf`), and an
// act of that office judged by it, to the outcome that the test needs (`judged`). A test says which outcome, and never how
// it is come to: that is here alone. The rules are those of the place of tests that have a published list of questions, in
// the list's own words, and the office is the one that the list is for, since only there can what documents show decide.
import { ruleList } from "@civicsmith/found-jurisdictions";
import type { PieceAsked } from "@civicsmith/slice-content";
import {
  beginDetermination,
  type DeterminationAsked,
  type DidAsked,
  type FindingAsked,
  type NormAsked,
  type NormOutcome,
  type Reason,
  supersede,
} from "@civicsmith/slice-determinations";
import { askForMissing, readNormAnswers } from "@civicsmith/slice-norm-answers";
import { recordAdoption, withdrawBinding } from "@civicsmith/substrate-norm-binding";
import { declareNorm } from "@civicsmith/substrate-norms";
import { addParticipant, holdEventFound } from "@civicsmith/substrate-time";
import { type DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";

import { shows } from "./evidence.ts";

type Wording = NonNullable<DeterminationAsked["cause"]>["says"];
const wrote = (words: string) => ({ words, drafted: null });

/** The office whose acts the lists are for. */
export const OFFICE = "City of Port Ellery";
/** An office of that name: another at each call. */
export const officeOf = (w: World, who: Who = "ann") => entity(w, "office", OFFICE, who);

// ---- a rule in force ----

/** The rules with a list: `contracts`, that one over an amount is voted on first; `board`, the same of another board, by
 *  which one act can be judged beside it and come to something else; and `replies`, that a complaint is answered within
 *  ten days, and promptly, by which the evidence never shows that a rule was followed. */
const LISTS = {
  contracts: "port-ellery-contracts-over-50000",
  board: "port-ellery-contracts-harbour-board",
  replies: "port-ellery-answers-to-complaints",
} as const;
type Listed = { readonly citation: string; readonly rule: { readonly text: string } };

/** A rule as a test names it: the norm, and the document whose first paragraph is its text. */
export type Rule = { readonly norm: string; readonly document: string };

/** Declares a policy whose text is a document of the team's, in force over the days given, which the document itself
 *  says unless another does (`datedIn`); limited to a project where one is named. */
async function declared(
  w: World,
  [citation, words]: readonly [string, string],
  issuer: { readonly name: string } | { readonly entity: string },
  { datedIn = null, only = null }: RuleGiven = {},
): Promise<Rule> {
  const { document } = await bring(w, words);
  if (only !== null) await limit(w, document, [only]);
  const cites = { document: datedIn ?? document, extent: paragraph(0) };
  const bound = (value: string) => ({
    stated: true,
    date: { value, precision: "day", zone: "America/Halifax" },
    cites,
  });
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "policy", issuer },
    held: { state: "text", text: [{ document, extent: paragraph(0) }] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound("2019-05-01"), end: bound("2027-12-31") },
    ...{ basis: null, supersedes: null, reason: "The city measures itself by it.", inquiry: null, detail: null },
    restrictedTo: only === null ? null : [only],
  } as never);
  return { norm: String(id), document };
}
type RuleGiven = { readonly datedIn?: string | null; readonly only?: typeof DUES | null };

/** Has an office adopt a rule from 2020 on by a resolution of its own, and answers that resolution, and what withdraws
 *  the adoption. */
export async function adopts(w: World, { norm }: Pick<Rule, "norm">, office: string) {
  const by = await declared(w, ["Resolution 7", "Resolution 7: the city adopts the bylaw."], { entity: office });
  const { id: fact } = await w.done("ann", recordAdoption, {
    ...{ norm, body: null, act: { norm: by.norm }, cites: { document: by.document, extent: paragraph(0) } },
    ...{ from: { date: "2020-01-01" }, detail: null, reason: "The board adopted it." },
  });
  return { by, withdraw: () => w.done("ann", withdrawBinding, { fact, reason: "It was read wrong." }) };
}

/** The rules declared in each world. Each is declared once, since the record takes two norms of one citation for two
 *  versions of one bylaw, of which neither is then in force for certain. */
const declaredIn = new WeakMap<World, Map<keyof typeof LISTS, Rule>>();

/** A rule that has a list, in force from May 2019 to the end of 2027, and adopted by an office in 2020: with it, how it is
 *  cited, the resolution that adopts it, and what withdraws the adoption. Asked for again in the same world it is the same
 *  rule, as it was first given, adopted by a further office. */
export async function ruleOf(w: World, list: keyof typeof LISTS, office: string, given: RuleGiven = {}) {
  const held = ruleList(LISTS[list]);
  if (held === null) throw new Error(`no list is shipped as ${LISTS[list]}`);
  const { rule } = held.holds as unknown as Listed;
  const rules = declaredIn.get(w) ?? new Map<keyof typeof LISTS, Rule>();
  declaredIn.set(w, rules);
  const its = rules.get(list) ?? (await declared(w, [held.citation, rule.text], { name: "The Selectboard" }, given));
  rules.set(list, its);
  return { ...its, citation: held.citation, ...(await adopts(w, its, office)) };
}

// ---- an act judged ----

/** What a determination is of. The act is shown by minutes of its own, unless a test says by what (`shownBy`); each norm
 *  is set beside what shows the act, or beside what else is given (`did`), with a note where one is. The outcome comes of
 *  papers laid before the rule's questions (`evidence.ts`); of an unclear one a question is opened for what is missing,
 *  where its words are given (`asks`). A cause is shown by what shows the act, or by what is given. */
export type Judged = {
  readonly project?: string;
  readonly event: string;
  readonly office: string;
  readonly findings: readonly FindingAsked[];
  readonly rule: Rule;
  /** Further norms of the same determination, each with its own outcome. */
  readonly beside?: readonly { readonly rule: Rule; readonly outcome: NormOutcome }[];
  readonly shownBy?: readonly PieceAsked[];
  readonly did?: DidAsked;
  readonly note?: Wording;
  readonly asks?: string;
  readonly cause?: { readonly says: Wording; readonly shownBy?: readonly PieceAsked[] };
  /** The determination whose place it takes, and why. */
  readonly inPlaceOf?: string;
  readonly reason?: Reason;
};

/** Opens a question for the first thing that the outcome misses. */
async function asksOf(w: World, of: Parameters<typeof shows>[1], words: string, who: Who) {
  const { norm } = await w.done(who, readNormAnswers, of);
  const missing = "by" in norm.shows ? norm.shows.worked.states : null;
  const [needs] = missing?.is === "undetermined" ? missing.missing : [];
  if (needs === undefined) throw new Error("nothing is missing to ask for");
  await w.done(who, askForMissing, { ...of, needs: needs.needs, by: { ask: wrote(words), acknowledged: [] } } as never);
}
async function stated(w: World, its: Judged, outcome: NormOutcome, who: Who) {
  const { event, office, findings, cause } = its;
  const minutes = async () => (await bring(w, `The minutes of ${event}: the paper was signed.`, {}, who)).document;
  const shownBy = its.shownBy ?? [await passage(w, await minutes(), 0, who)];
  const [first] = shownBy;
  const did = its.did ?? (first === undefined ? null : { piece: first });
  const norms: NormAsked[] = [];
  for (const { rule, outcome: comes } of [{ rule: its.rule, outcome }, ...(its.beside ?? [])]) {
    const requires = await passage(w, rule.document, 0, who);
    const of = { project: its.project ?? TIPS, event, office, norm: rule.norm, portion: null };
    await shows(w, of, comes, who);
    if (comes === "unclear" && its.asks !== undefined) await asksOf(w, of, its.asks, who);
    norms.push({ norm: rule.norm, portion: null, rows: [{ requires, did, note: its.note ?? null }] });
  }
  const explained =
    cause === undefined ? null : { says: cause.says, shownBy: (cause.shownBy ?? shownBy).map((piece) => ({ piece })) };
  return { act: { event, office, shownBy }, findings, norms, cause: explained, comparison: null };
}

/** Has a determination made that comes to an outcome by the rule given, or made anew in another's place, and answers its
 *  id. */
export async function judged(w: World, its: Judged, outcome: NormOutcome, who: Who = "ann") {
  const asked = await stated(w, its, outcome, who);
  const { project = TIPS, inPlaceOf, reason = wrote("Anew.") } = its;
  const { determination } =
    inPlaceOf === undefined
      ? await w.done(who, beginDetermination, { project, ...asked })
      : await w.done(who, supersede, { determination: inPlaceOf, by: asked, reason });
  return determination;
}
/** Why the same is refused, or `accepted`. */
export const notJudged = async (w: World, its: Judged, outcome: NormOutcome, who: Who = "ann") =>
  w.refused(who, beginDetermination, { project: its.project ?? TIPS, ...(await stated(w, its, outcome, who)) });

// ---- an act undone ----

/** A paper by which a contract was canceled, dated a day; and, by an event that is held of it, who wrote it, where one is
 *  named, as the paper says of itself or only reports. */
export async function canceled(
  w: World,
  {
    on,
    by,
    role = "author",
    directness = "direct",
  }: { on: string; by: string | null; role?: string; directness?: string },
) {
  const { document } = await bring(w, `Of ${on}: the contract is canceled, and nothing is paid by it.`);
  const its = { document, extent: paragraph(0) };
  const held = await w.done("ann", holdEventFound, {
    ...{ kind: "termination", status: "scheduled", passage: its, directness },
    ...{
      date: {
        passage: its,
        kind: "issued",
        value: { value: on, precision: "day", zone: "America/Halifax" },
        method: "read",
      },
      where: null,
      concerns: [],
      within: null,
    },
  });
  const attestation = held.attestations[0]?.id ?? "";
  const writer =
    by === null
      ? null
      : await w.done("ann", addParticipant, { event: held.id, entity: by, role, attestation, vote: null });
  return { document, piece: await passage(w, document), writer: writer?.id ?? null };
}
