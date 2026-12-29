// What the cases do again and again: a finding a project concluded on, resting on accounts and documents; a draft whose
// case would rest on it; and an edition published from a draft, closed as the package above closes it.
import { pullItem } from "@civicsmith/intake-inbox";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type Attribution, projectStore, run, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import { type CaseDraftId, draftHeld, draftWasPublished, nameDraft } from "@civicsmith/slice-case-drafts";
import { recordObservation } from "@civicsmith/slice-content";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { drawCaseId } from "@civicsmith/slice-publication";
import { actor, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import type { Brought } from "@civicsmith/world/intake-capture";
import { knocks } from "@civicsmith/world/intake-sources";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { caseDraftsOf } from "@civicsmith/world-drafts";
import { concludedFor } from "@civicsmith/world-stances/cases";
import * as C from "../../contract.ts";
import { LOOK } from "../../src/tables.ts";
import { evidenceOf, PREPARING } from "./world.ts";

export const PAGE = { after: null, limit: 100 } as const;
export const on = (draft: string) => ({ project: TIPS, draft });

/** Ends one storage operation, which the platform allows thirty seconds, as requests in production are apart. */
export const pause = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

/** Has a member tell what they saw, and answers the account's id. */
export const account = async (
  w: World,
  who: Who,
  words: string,
  given: Partial<{ readonly relays: "unnamed" | null; readonly project: string | null }> = {},
): Promise<string> =>
  (
    await w.done(who, recordObservation, {
      words,
      observedAt: "2026-12-01",
      where: null,
      basis: "I stood there.",
      relays: null,
      project: null,
      draft: null,
      ...given,
    } as never)
  ).observation;

/** A question that rests on what is named, a document or an account, on which the project draws and concludes; asked in
 *  a project of its own, it is seen there alone, and so may rest on what is limited to it. */
export async function finding(
  w: World,
  rests: readonly string[],
  words = "Was the lease put to a vote?",
  project: Id<string> | null = null,
) {
  await pause();
  const question = await opened(w, words, { project });
  for (const document of rests) await cited(w, question, { document, place: null });
  await accepted(w, question, "The lease was approved without a vote");
  await pause();
  await concludedFor(w, TIPS, question);
  await w.settle();
  return question as string;
}

/** The draft as it stands, for the items that take one. */
export function hereOf(w: World, draft: string): C.DraftHere {
  const held = draftHeld(caseDraftsOf(w), TIPS, draft);
  if (held === null) throw new Error("no such draft");
  return { project: held.project, draft: held.draft, stands: held.stands };
}
/** What the case of a draft reaches, in a member's sight. */
export async function reachOf(w: World, draft: string, who: Who = "ann"): Promise<C.CaseReach> {
  const held = draftHeld(caseDraftsOf(w), TIPS, draft);
  const findings = (held?.parts.findings.words ?? []).flatMap(({ key, question, role }) =>
    typeof question === "string" ? [{ question: question as Id<"INQ">, entry: key, role, version: null }] : [],
  );
  return C.reachOf(evidenceOf(w), await w.as(who), {
    ...hereOf(w, draft),
    findings,
    chosen: [],
  } as C.ReachAsked);
}
/** What a prepared case of a draft would pin of its evidence and of its credits. */
export async function pinned(w: World, draft: string, who: Who = "ann") {
  await pause();
  const reach = await reachOf(w, draft, who);
  const { pins, materials, days } = await C.materialOf(evidenceOf(w), await w.as(who), reach, null);
  const credited = C.creditOf(
    evidenceOf(w),
    hereOf(w, draft),
    reach.contributions.map(({ of }) => of),
  );
  return { reach, materials, days, credits: credited.credits, pins: [pins, credited.pins] as const };
}
/** Why what was pinned of a draft's case stands no longer. */
export const lapsed = async (
  w: World,
  draft: string,
  pins: readonly C.EvidencePins[],
  who: Who | null = "ann",
): Promise<readonly string[]> =>
  C.evidenceStill(evidenceOf(w), who === null ? null : await w.as(who), hereOf(w, draft), pins)
    .lapsed.map(({ why }) => why)
    .sort();

/** Has somebody with no account hand words over at the doorbell, and a member pull them in as a document, at once or later. */
export async function pulled(w: World, words: string, who: Who, limitedTo: readonly Id<string>[] | null, waits = 0) {
  const { receipt } = await knocks(w, words);
  await w.settle();
  if (waits > 0) await w.pass(waits);
  const { filed } = await w.done(who, pullItem, {
    item: receipt,
    stated: {
      evidence: "document",
      letter: "C",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo,
    },
    reason: "It bears on the lease.",
  } as never);
  await w.settle();
  return filed as { readonly document: string };
}

/** Looks through a document for a draft, all that is found said to be no person's or covered, and covers what is marked. */
export async function lookThrough(w: World, draft: string, document: string, notPersonal: "all" | "none" = "all") {
  await pause();
  const { shown, found } = await w.done("ann", C.homeDetails, { ...on(draft), document });
  return await w.done("ann", C.checkHomeDetails, {
    ...on(draft),
    document,
    shown,
    notPersonal: notPersonal === "all" ? found.map(({ key }) => key) : [],
    marked: [],
    lists: false,
    publicAt: null,
  });
}

/** Leaves the look through a document as the release before kept one in which an area was marked, or a place on a PDF's
 *  page covered, and brings the looks to what this one keeps. */
export function lookedBefore(w: World, document: string, is: "area" | "page"): void {
  const { name } = C.CASE_EVIDENCE_PACKAGE;
  const by = { producedBy: { component: name, version: "0.0.1" }, actor: actor("ann") } as Attribution;
  const area = [{ what: "phone_number", place: { at: "area", page: 0, box: [0, 0, 90, 20] } }];
  const extent = { kind: "pdf-page", ref: "page 1", page: 0, rect: [0, 0, 90, 20] };
  const covers = JSON.stringify(is === "area" ? area : [{ what: "phone_number", place: { at: "extent", extent } }]);
  const marked = JSON.stringify(is === "area" ? area : []);
  const store = projectStore(w.holds(C.CASE_EVIDENCE_PACKAGE).store, TIPS);
  value(
    transact(store, by, (tx) => {
      value(
        run(
          tx,
          sql`UPDATE ${LOOK} SET marked = ${marked}, covers = ${covers} WHERE project = ${TIPS} AND document = ${document}`,
        ),
      );
      for (const statement of LOOK.migrations[1]?.statements(LOOK as never) ?? []) value(run(tx, statement));
      return { ok: true, value: true } as const;
    }),
  );
}

/** Runs what the package above does in a transaction of its own in the project's scope. */
function above<T, K extends string>(w: World, work: (tx: Transaction) => Outcome<T, K>): T {
  const by = { producedBy: { component: PREPARING.name, version: "0.0.1" }, actor: actor("ann") } as Attribution;
  return value(transact(projectStore(w.holds(PREPARING).store, TIPS), by, work));
}
/** Has ann publish an edition from a draft, as it was pinned, and closes it: answers which. `closes` is `false` for one
 *  that is out and not yet closed. */
export async function publish(w: World, draft: string, paper: Brought, closes = true): Promise<EditionRef> {
  const { pins } = await pinned(w, draft);
  const here = hereOf(w, draft);
  const { stands } = here;
  const of = stands.as === "next_edition" ? stands.case : value(drawCaseId(publicationOf(w)));
  const as: EditionRef = { case: of, edition: stands.as === "next_edition" ? stands.edition : 1 };
  const ctx = await w.as("ann");
  const drafts = caseDraftsOf(w);
  const seen = draftHeld(drafts, TIPS, draft)?.seen as never;
  above(w, (tx) => nameDraft(drafts, tx, ctx, TIPS, draft as CaseDraftId, seen, as));
  await published(w, { project: TIPS, question: "INQ-2026-aaaaaaaaaaaaaaaa", papers: [paper] }, { of });
  value(draftWasPublished(drafts, TIPS, draft as CaseDraftId, as));
  if (closes)
    above(w, (tx) => {
      C.creditsPublished(evidenceOf(w), tx, here, as, pins);
      return { ok: true, value: true };
    });
  await w.pass(SECOND);
  return as;
}

/** Has documents that were fetched stand as fetched while signed in, so that nothing shows that they were public. */
export function asSignedIn(state: DurableObjectState, ...documents: readonly string[]): void {
  const tables = state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%arrival'");
  for (const { name } of tables.toArray())
    if (
      state.storage.sql.exec(`SELECT 1 FROM pragma_table_info('${name}') WHERE name = 'signed_in'`).toArray().length > 0
    )
      for (const document of documents)
        state.storage.sql.exec(`UPDATE "${name}" SET signed_in = 1 WHERE document = ?`, document);
}
