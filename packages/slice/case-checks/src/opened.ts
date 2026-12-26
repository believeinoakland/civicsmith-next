// What a case tells of its members' own ties, and what is opened of the project's thinking.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { CaseDocument, OpenedThinking, TieAttestation } from "@civicsmith/slice-case-document";
import type { Credit } from "@civicsmith/slice-case-facts";
import { type ThinkingOpened, thinkingOf } from "@civicsmith/slice-project-stances";
import { entityOf } from "@civicsmith/substrate-entities";
import { type DisclosedTie, disclosedTies, tieAttestation } from "@civicsmith/substrate-organisations";
import type { Making } from "./making.ts";

const creditOfTie = ({ shownAs }: DisclosedTie): Credit =>
  "team" in shownAs
    ? { level: "team" }
    : "project" in shownAs
      ? { level: "project" }
      : "cover" in shownAs
        ? { level: "cover", name: shownAs.cover }
        : { level: "name", name: shownAs.member };
/** The publisher's own attestation, dated as they gave it, or as the case is composed while they have not; and every tie
 *  disclosed to the project that stands, under the credit its member chose. `null` where one can't be read. */
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export async function tiesStated(making: Making, publisher: Credit): Promise<CaseDocument["ties"] | null> {
  const { given } = making.state;
  const { ctx, project, asked } = making;
  const disclosed = await call(given.ops, ctx, disclosedTies, { project });
  if (!disclosed.ok) return null;
  const own: string[] = [];
  const others: TieAttestation[] = [];
  for (const tie of disclosed.value as unknown as readonly DisclosedTie[]) {
    if (tie.withdrawn !== null) continue;
    const entity = entityOf(given.entities, ctx, tie.entity);
    if (!entity.ok) return null;
    // The record holds no words of the member's beside the tie: the case names whom it is to.
    if ("member" in tie.shownAs && tie.shownAs.member === ctx.caller) own.push(entity.value.label);
    else others.push({ by: creditOfTie(tie), at: making.moment(tie.at), signs: false, ties: [entity.value.label] });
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
  const why = one.did === "concluded" ? one.comment : "why" in one ? one.why : null;
  making.began("thinking", why?.drafted);
  const said = { text: about, by: making.creditOf(one.by), at: making.moment(one.at) };
  if (one.did === "concluded")
    return { is: "concluded", ...said, text: one.claim ?? about, why: one.comment?.words ?? null };
  if (one.did === "withdrawn") return { is: "taken_back", ...said, why: one.why.words };
  if (one.did === "set" && one.to === "dismissed") return { is: "ruled_out", ...said, why: one.why.words };
  return null;
}
/** What the publisher opens to the public, given what the case withholds by the record's own digests. */
export function thinkingStated(making: Making, withheld: readonly Sha256Hex[]): CaseDocument["thinking"] {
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
  return opened.flatMap((one) => openedOf(making, one, words) ?? []);
}
