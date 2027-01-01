// What an action, and what its sentences cite, rest on. Each is read whole, by the context that sees every project, for
// what is so; and is shown to a call, or told as withheld, by what that call sees.
import { type Id, type JsonValue, parseId } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { type ActionHeld, actionOf, entryOf } from "@civicsmith/slice-action";
import {
  type ActToCall,
  type DeterminationHeld,
  type DeterminationId,
  determinationJudged,
  determinationOf,
  determinationSight,
  type FindingAsked,
  findingStands,
  type RestsOnHeld,
} from "@civicsmith/slice-determinations";
import {
  type ImportedFindingRef,
  type ImportedRef,
  importedCases,
  importedDocument,
  importedEditions,
  workNamed,
} from "@civicsmith/slice-import";
import { editionsOf, findingAt, publishedEdition } from "@civicsmith/slice-publication";
import { basesHeld } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { Eyes } from "./sight.ts";
import { State } from "./state.ts";
import { must } from "./values.ts";

/** An action as it is, whoever may see what it rests on. */
export function actionWhole(facts: C.FilingFacts | State, action: string): ActionHeld {
  const state = State.of(facts);
  return state.once(null, `action ${action}`, () =>
    must(actionOf(state.given.actions, state.given.whole(), action), "an action whose texts are held"),
  );
}
/** What an action rests on, as it is; what it only advances is none of it. */
export const restsOf = (action: ActionHeld): readonly ActionHeld["rests"][number]["on"][] =>
  action.rests.filter((one) => one.as === "rests_on").map(({ on }) => on);
/** Whether an action has ended. */
export const actionOver = ({ state }: ActionHeld): boolean => state === "resolved" || state === "abandoned";
/** A determination as a call sees it, or as it is for `null`; `null` where that is none. */
export function determinationRead(
  facts: C.FilingFacts | State,
  ctx: Eyes["ctx"] | null,
  id: string,
): DeterminationHeld | null {
  const state = State.of(facts);
  return state.once(ctx, `determination ${id}`, () => {
    const held = determinationOf(state.given.determinations, ctx ?? state.given.whole(), id);
    return held.ok ? held.value : null;
  });
}
/** A determination as it is, `null` for one that isn't held any more. */
export function determinationWhole(facts: C.FilingFacts | State, id: string): DeterminationHeld | null {
  return determinationRead(facts, null, id);
}
/** Whether the event of a determination's act was withdrawn for a call, as recorded by mistake. Whether anything of the
 *  determination reads otherwise to the whole record then tells whether a paper that the call may not see still holds the
 *  event: so nothing that a call is told of it goes by the whole record's read, and that something is withheld is said. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isActWithdrawn: typeof C.isActWithdrawn = (sight, id) =>
  determinationRead(Eyes.of(sight).state, sight.ctx, id)?.act.withdrawn === true;
/** A determination by which something is judged for a call: as it is, but for an act that nothing which the call sees attests
 *  any more, or ever did. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function determinationFor(...[sight, id]: Parameters<typeof C.determinationFor>): DeterminationHeld | null {
  const { state, ctx } = Eyes.of(sight);
  return state.once(ctx, `determination judged ${id}`, () => determinationJudged(state.given.determinations, ctx, id));
}
/** What became of a determination's act for a call; of one that it may not see, as of an act that it never knew. */
export function actToReader(sight: C.Sight, id: string): ActToCall {
  const { state, ctx } = Eyes.of(sight);
  return determinationSight(state.given.determinations, ctx, id)?.act ?? "unknown";
}
/** Whether how a determination's act stood is withheld from a call always, whatever attests that now: it never knew the
 *  event, or what it saw of it was withdrawn. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isActKept(sight: C.Sight, id: string): boolean {
  const act = actToReader(sight, id);
  return act === "unknown" || typeof act === "object";
}
export const determinationsUnder = (action: ActionHeld): readonly DeterminationId[] =>
  restsOf(action).flatMap((on) => ("determination" in on ? [on.determination] : []));

/** The findings that something citing these rests on, each as it is now, for `disclosedBy`: those cited themselves, and
 *  those under a determination that is cited. Under one that the call may not see they are withheld. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export const findingsUnder: typeof C.findingsUnder = (sight, cites) => {
  const eyes = Eyes.of(sight);
  return cites.flatMap((one) => {
    if ("finding" in one) return [findingStands(eyes.state.given.determinations, one.finding).rests];
    if (!("determination" in one) || !eyes.sees(one.determination)) return [];
    return determinationWhole(eyes.state, one.determination)?.rests ?? [];
  });
};

/** Whether a call may see what a sentence cites. A finding the team published is everybody's, whoever may see the
 *  question behind it. */
export function citeSeen(sight: C.Sight, { on, thing }: C.Cited): boolean {
  const eyes = Eyes.of(sight);
  if ("determination" in on) return eyes.sees(on.determination);
  if ("finding" in on)
    return findingStands(eyes.state.given.determinations, on.finding).rests.from === "published" || eyes.sees(thing);
  const seen = entryOf(eyes.state.given.actions, eyes.ctx, on.entry).ok;
  if (!seen) eyes.withheld = true;
  return seen && !eyes.tells(on.entry);
}

/** An account of one of the team's questions, by its version's name, `null` where it isn't held any more. */
export function accountOf(facts: C.FilingFacts | State, question: Id<string>, version: string) {
  const { reading, whole } = State.of(facts).given;
  let after: string | null = null;
  for (;;) {
    const page = basesHeld(reading, whole(), question, after, 100);
    if (!page.ok) return null;
    const found = page.value.items.find((one) => one.version === version);
    if (found !== undefined) return found;
    if (page.value.next === null) return null;
    after = page.value.next;
  }
}
/** The document of an edition the team published, `null` where that isn't held. */
export function documentPublished(state: State, at: Extract<RestsOnHeld, { from: "published" }>["at"]) {
  const held = publishedEdition(state.given.publication, at);
  return held.ok ? held.value.document.document : null;
}
/** The version of a question that an edition published it at. */
export const versionPublished = (
  facts: C.FilingFacts | State,
  { at, finding }: Extract<RestsOnHeld, { from: "published" }>,
) => documentPublished(State.of(facts), at)?.chain.find((one) => one.inquiry === finding)?.version ?? null;
/** What a finding of the team's own claims: a published one as its edition does, a held one as its case will. */
export function claimOf(state: State, of: Exclude<RestsOnHeld, { from: "accepted" }>): string | null {
  if (of.from === "held") return accountOf(state, of.finding, of.version)?.claim ?? null;
  const held = findingAt(state.given.publication, of.at, of.finding);
  return held.ok ? held.value.claim : null;
}
/** A finding of a published case at the edition by which a sentence may cite it now: the newest that stands, where the
 *  finding claims the same there. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export function citedNow(facts: C.FilingFacts | State, asked: FindingAsked): ReturnType<typeof C.citedNow> {
  const { publication } = State.of(facts).given;
  const as = { asked, newer: null };
  if (asked.from !== "published") return as;
  const at = { case: asked.case, edition: asked.edition } as Parameters<typeof findingAt>[1];
  const finding = asked.finding as Parameters<typeof findingAt>[2];
  const was = findingAt(publication, at, finding);
  const newest = was.ok ? editionsOf(publication, at.case).findLast(({ standing }) => !standing.withdrawn) : undefined;
  if (!was.ok || newest === undefined || newest.edition === at.edition) return as;
  const now = findingAt(publication, { case: at.case, edition: newest.edition }, finding);
  if (!now.ok) return { asked, newer: "without" };
  if (now.value.claim !== was.value.claim) return { asked, newer: "otherwise" };
  return { asked: { ...asked, edition: newest.edition }, newer: null };
}

/** By what one of another team's findings is known. */
export const importedKey = ({ imported, edition, finding }: ImportedFindingRef): string =>
  JSON.stringify([imported, edition, finding]);
/** The edition that one of another team's findings is of, as a read of it names it, `null` where it isn't held. */
export async function importedEditionOf(eyes: Eyes, of: ImportedFindingRef): Promise<ImportedRef | null> {
  const { ops, importing } = eyes.state.given;
  const work = workNamed(importing, of);
  if (work === null) return null;
  for (let after: string | null = null; ; ) {
    const cases: { readonly items: readonly CaseListed[]; readonly next: string | null } = must(
      await call(ops, eyes.ctx, importedCases, { after, limit: 200 }),
      "the imported cases",
    );
    for (const { imported } of cases.items.filter((one) => one.case === work.case))
      for (let from: string | null = null; ; ) {
        const page: { readonly items: readonly { readonly id: string }[]; readonly next: string | null } = must(
          await call(ops, eyes.ctx, importedEditions, { imported, after: from, limit: 200 }),
          "a case's editions",
        );
        if (page.items.some((one) => one.id === of.imported)) return { imported, edition: of.edition };
        if (page.next === null) break;
        from = page.next;
      }
    if (cases.next === null) return null;
    after = cases.next;
  }
}
type CaseListed = { readonly imported: ImportedRef["imported"]; readonly case: string };
/** The document of the edition that one of another team's findings is of, `null` where it can't be read. */
export async function documentImported(eyes: Eyes, of: ImportedFindingRef) {
  const at = await importedEditionOf(eyes, of);
  const read = at === null ? null : await importedDocument(eyes.state.given.importing, eyes.ctx, at);
  return read?.ok === true ? read.value.document : null;
}
/** What each of these findings of another team claims, by `importedKey`; none for one that can't be read. An edition
 *  never changes, so what was read holds in the transaction that writes. */
export async function claimsImported(
  eyes: Eyes,
  findings: readonly ImportedFindingRef[],
): Promise<ReadonlyMap<string, string>> {
  const claims = new Map<string, string>();
  for (const finding of findings) {
    const chain = (await documentImported(eyes, finding))?.chain ?? [];
    const claim = chain.find((one) => String(one.inquiry) === String(finding.finding))?.claim;
    if (claim !== undefined) claims.set(importedKey(finding), claim);
  }
  return claims;
}
/** The findings of other teams under the determinations that an action rests on. */
export const importedUnder = (state: State, action: ActionHeld): readonly ImportedFindingRef[] =>
  determinationsUnder(action).flatMap((id) =>
    (determinationWhole(state, id)?.rests ?? []).flatMap((one) => (one.from === "accepted" ? [one.finding] : [])),
  );

/** An id that another package's value states, by its kind; none for a value that states none. */
export const idsWithin = (value: unknown, prefix: Parameters<typeof parseId>[0]): readonly Id<string>[] => {
  if (typeof value === "string") {
    const id = parseId(prefix, value);
    return id.ok ? [id.value] : [];
  }
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value as Readonly<Record<string, JsonValue>>).flatMap((one) => idsWithin(one, prefix));
};
