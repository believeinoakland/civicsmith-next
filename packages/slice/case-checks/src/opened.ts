// What a case tells of its members' own ties, and what is opened of the project's thinking.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { CaseDocument, OpenedThinking, TieAttestation } from "@civicsmith/slice-case-document";
import type { Credit } from "@civicsmith/slice-case-facts";
import { caseFilePath, checkStated, readStatedParts } from "@civicsmith/slice-case-judging";
import { type ThinkingOpened, thinkingOf } from "@civicsmith/slice-project-stances";
import { ruleFiles } from "@civicsmith/slice-publication";
import { entityOf } from "@civicsmith/substrate-entities";
import {
  type DisclosedTie,
  disclosedTies,
  type Line,
  tieAttestation,
  tieDisclosuresOf,
} from "@civicsmith/substrate-organisations";
import type { Making } from "./making.ts";

const creditOfTie = ({ shownAs }: DisclosedTie): Credit =>
  "team" in shownAs
    ? { level: "team" }
    : "project" in shownAs
      ? { level: "project" }
      : "cover" in shownAs
        ? { level: "cover", name: shownAs.cover }
        : { level: "name", name: shownAs.member };
/** The credit under which a tie of a member's own is to be disclosed; `null` where their cover can't be told. */
function creditFor(level: NonNullable<Line["attribution"]>, coverOf: () => unknown, member: string): Credit | null {
  if (level === "name") return { level, name: member };
  if (level !== "cover") return { level };
  const cover = coverOf();
  return cover === null ? null : { level, name: String(cover) };
}
/** The publisher's own attestation, dated as they gave it, or as the case is composed while they have not; and every tie
 *  disclosed to the project that stands, under the credit its member chose for it there, with each the publisher declared
 *  to anybody the case concerns and never disclosed there, at its own level. Which of theirs they disclosed there only
 *  they are told: what a project reads of a tie says neither whose it is nor which. `null` where one can't be read. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export async function tiesStated(
  making: Making,
  publisher: Credit,
  declared: readonly Line[],
): Promise<CaseDocument["ties"] | null> {
  const { given } = making.state;
  const { ctx, project, asked } = making;
  const disclosed = await call(given.ops, ctx, disclosedTies, { project });
  const theirs = await call(given.ops, ctx, tieDisclosuresOf, { member: null });
  if (!disclosed.ok || !theirs.ok) return null;
  const isDisclosed = new Set(theirs.value.flatMap((one) => (one.project === project ? [one.tie as string] : [])));
  const standing = (disclosed.value as unknown as readonly DisclosedTie[]).filter(
    ({ withdrawn }) => withdrawn === null,
  );
  // One to be told by name stands in the publisher's own attestation where they are named there, and else by itself.
  const isNamed = publisher.level === "name";
  const own: string[] = [];
  const others: TieAttestation[] = [];
  for (const tie of standing) {
    const entity = entityOf(given.entities, ctx, making.readAs(tie.entity));
    if (!entity.ok) return null;
    // The record holds no words of the member's beside the tie: the case names whom it is to.
    if (isNamed && "member" in tie.shownAs && tie.shownAs.member === ctx.caller) own.push(entity.value.label);
    else others.push({ by: creditOfTie(tie), at: making.moment(tie.at), signs: false, ties: [entity.value.label] });
  }
  for (const tie of declared) {
    if (isDisclosed.has(tie.id)) continue;
    const entity = entityOf(given.entities, ctx, making.readAs(tie.to.entity));
    if (!entity.ok || tie.attribution === null) return null;
    const { label } = entity.value;
    if (isNamed && tie.attribution === "name") own.push(label);
    else {
      const by = creditFor(tie.attribution, () => given.cover(ctx.caller), ctx.caller);
      if (by === null) return null;
      others.push({ by, at: making.moment(tie.at), signs: false, ties: [label] });
    }
  }
  const attested =
    asked.attested === null ? null : tieAttestation(given.organisations, ctx, asked.attested, ctx.caller);
  return [{ by: publisher, at: making.moment(attested?.at ?? asked.at), signs: true, ties: own }, ...others];
}

/** One thing of the project's thinking as a case labels it; nothing for what has no form there: a question set aside
 *  for now, one drawn on, a version chosen, a bias statement applied, or a second look. */
function openedOf(making: Making, one: ThinkingOpened, words: ReadonlyMap<string, string>): OpenedThinking | null {
  if ("withheld" in one) return { is: "withheld", for: one.withheld };
  if ("questionState" in one) return { is: "question", text: one.words };
  const about = words.get(one.act) ?? null;
  if (about === null) return null;
  const said = { text: about, by: making.creditOf(one.by), at: making.moment(one.at) };
  if (one.did === "concluded")
    return { is: "concluded", ...said, text: one.claim ?? about, why: one.comment?.words ?? null };
  if (one.did === "withdrawn") return { is: "taken_back", ...said, why: one.why.words };
  if (one.did === "set" && one.to === "dismissed") return { is: "ruled_out", ...said, why: one.why.words };
  return null;
}
/** One thing opened, with the words of the question it is on, and what marks its reason as begun by the assistant. */
type Opened = {
  readonly item: OpenedThinking;
  readonly question: string;
  readonly began: Parameters<Making["began"]>[1];
};
const LEFT_OUT = { leftOut: "says_of_a_rule" } as const;
/** The same without the members' own words that say whether a rule was followed, by the very judgment that a case is held
 *  to (`checkStated` of `slice/case-judging`): a reason is said to be left out; and where the claim itself says it, the
 *  question's words stand for that too. Whether a rule was followed a case tells in Civicsmith's words alone, and what a
 *  member wrote inside is theirs to have written. */
// canon:c02xkd — A member's own words never say that an office or an official broke a rule
// canon:6eecha — A project's thinking stays inside, and a case opens of it what its publisher chooses
function withoutAccusing(document: CaseDocument, opened: readonly Opened[]): readonly OpenedThinking[] {
  const files = new Map(ruleFiles(document).files.map(({ as, text }) => [caseFilePath(as), text]));
  const parts = readStatedParts(document, (path) => files.get(path) ?? null);
  const said = new Map<number, Set<string>>();
  for (const { check, at } of checkStated(document, parts)) {
    const [, place, field] = check === "words_accuse" ? (/^thinking\[(\d+)\]\.(\w+)$/.exec(at ?? "") ?? []) : [];
    if (place !== undefined && field !== undefined)
      said.set(Number(place), (said.get(Number(place)) ?? new Set()).add(field));
  }
  return opened.map(({ item, question }, place): OpenedThinking => {
    const fields = said.get(place);
    if (fields === undefined || !("why" in item)) return item;
    return { ...item, ...(fields.has("text") ? { text: question } : {}), why: LEFT_OUT };
  });
}
/** What the publisher opens to the public, given what the case withholds by the record's own digests. */
export function thinkingStated(
  making: Making,
  withheld: readonly Sha256Hex[],
  document: CaseDocument,
): CaseDocument["thinking"] {
  const opened: ThinkingOpened[] = [];
  for (let after: string | null = null; ; ) {
    const page = thinkingOf(making.state.given.stances, making.project, withheld, after, 200);
    opened.push(...page.items);
    if (page.next === null) break;
    after = page.next;
  }
  // An act is told of in the words of the question it is on, which comes before it.
  const words = new Map<string, string>();
  let question = "";
  for (const one of opened) {
    if ("withheld" in one) continue;
    if ("questionState" in one) question = one.words;
    else words.set(one.act, question);
  }
  const all = opened.flatMap((one): Opened[] => {
    const item = openedOf(making, one, words);
    if (item === null) return [];
    const why = "did" in one ? (one.did === "concluded" ? one.comment : "why" in one ? one.why : null) : null;
    return [{ item, question: "act" in one ? (words.get(one.act) ?? "") : "", began: why?.drafted }];
  });
  const thinking = withoutAccusing({ ...document, thinking: all.map(({ item }) => item) }, all);
  // That it began as the assistant's draft is said of a reason that stays, and of no other.
  thinking.forEach((item, place) => {
    if ("why" in item && item.why !== LEFT_OUT) making.began("thinking", all[place]?.began);
  });
  return thinking;
}
