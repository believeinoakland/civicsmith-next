// The published editions a finding is held against, and how it reads now as each of them read it.
import type { Id } from "@civicsmith/kernel-grammar";
import { type FrozenStrength, freezeStrength, GRADING_VERSION, gradeFinding } from "@civicsmith/slice-basis";
import { chainFacts } from "@civicsmith/slice-case-document";
import { editionAsSigned, editionsOfFinding, type FindingPublished } from "@civicsmith/slice-publication";
import { type ChainAsked, chainOf } from "@civicsmith/slice-question-reading";
import { basesOf } from "./bases.ts";
import type { State } from "./state.ts";

const PAGE = 200;

/** Every edition the question is a finding of, oldest first. */
export function editionsOf(state: State, question: string): readonly FindingPublished[] {
  const all: FindingPublished[] = [];
  let after: Parameters<typeof editionsOfFinding>[3] = null;
  for (;;) {
    const page = editionsOfFinding(state.given.publication, question as Id<"INQ">, null, after, PAGE);
    all.push(...page.items);
    if (page.next === null || page.items.length === 0) return all;
    after = page.next;
  }
}
/** Of each case the newest edition that has the finding, unless it was withdrawn. */
// canon:pjbq25 — A published finding that now reads weaker than its edition carries that as a cause
export function editionsNow(all: readonly FindingPublished[]): readonly FindingPublished[] {
  const newest = new Map<string, FindingPublished>();
  for (const one of all) {
    const before = newest.get(one.at.case);
    if (before === undefined || one.at.edition > before.at.edition) newest.set(one.at.case, one);
  }
  return [...newest.values()].filter(({ standing }) => !standing.withdrawn);
}

type Signed = { readonly chain: ReadonlyMap<string, string>; readonly levels: ReadonlyMap<string, string> };
/** What an edition's signed text says of the versions it read: of each question in its chain the version's name; and the
 *  level at which somebody is credited for each document that a leg rests on. `null` where its text is held no more. */
export function signedAt(state: State, at: FindingPublished["at"]): Signed | null {
  const signed = editionAsSigned(state.given.publication, at);
  if (!signed.ok) return null;
  const { document } = signed.value;
  const facts = chainFacts(document);
  const levels = new Map<string, string>();
  for (const { key, legs } of document.chain)
    legs.forEach(({ target }, i) => {
      const credit = facts.get(key)?.[i]?.credit ?? null;
      if (target.kind === "content" && credit !== null) levels.set(target.document, credit);
    });
  return { chain: new Map(document.chain.map(({ inquiry, version }) => [inquiry, version])), levels };
}

/** How a published finding reads now, by the versions its edition read it and everything beneath it at, and as everybody
 *  is given it, so that nothing but what moved beneath can set the two apart; and whether everything beneath it could be
 *  read. `null` where nothing of it can. It is read by the whole record: a call that may not see a question beneath would
 *  miss how somebody is credited there, and read another letter for the same finding. */
export async function readsNow(
  state: State,
  question: string,
  signed: Signed,
): Promise<{ readonly strength: FrozenStrength; readonly whole: boolean } | null> {
  const version = signed.chain.get(question);
  if (version === undefined) return null;
  const ctx = state.given.whole();
  const credits: ChainAsked["credits"][number][] = [];
  for (const [one, pinned] of signed.levels.size === 0 ? [] : signed.chain) {
    const bases = basesOf(state, ctx, one);
    const basis = bases.ok ? bases.value.find((held) => held.version === pinned) : undefined;
    for (const { target } of basis?.legs ?? []) {
      const level = target.kind === "content" ? signed.levels.get(target.document) : undefined;
      if (target.kind === "content" && level !== undefined)
        credits.push({ piece: { document: target.document, address: target.address }, level: level as never });
    }
  }
  const stands = new Map(
    [...signed.chain].filter(([one]) => one !== question).map(([one, at]) => [one as Id<string>, at]),
  );
  const asked = { question: question as Id<string>, version, stands, audience: "public", credits } as const;
  const chain = await chainOf(state.given.reading, ctx, asked);
  if (!chain.ok) return null;
  const read = gradeFinding(GRADING_VERSION, chain.value.facts, question);
  return read.ok ? { strength: freezeStrength(read.value), whole: chain.value.whole } : null;
}
