// What members read of the cases held here: each case and edition with how its findings recreated, whether any is accepted
// or flagged, its findings, the editions a document came with, and what was done to each case.
import type { DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, type FilesUnavailable, type Row, sql } from "@civicsmith/kernel-store";
import { capturesOf, listsOf } from "@civicsmith/slice-case-document";
import {
  armImportsHeld,
  documentInHand,
  editionInHand,
  editionPage,
  editionsWith,
  type FindingInHand,
  fileDocuments,
  type MoveNumber,
  materialsInHand,
  moveNumbered,
} from "@civicsmith/slice-import-keeping";
import type * as C from "../contract.ts";
import { acceptanceRead, acceptedBy, lastAccepted, standingAccepted } from "./acceptances.ts";
import { citedAt, seenAs } from "./accepting.ts";
import { Eyes, flagsNow } from "./flags.ts";
import {
  type Edition,
  editionAsked,
  findingHeld,
  findingsHeld,
  gapsShown,
  type Imported,
  importAsked,
  importedOf,
  isChecking,
  refOf,
} from "./held.ts";
import { drawn } from "./ids.ts";
import { MATERIALS_SHOWN } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { batches, orderAfter, pageOf, placed } from "./positions.ts";
import { actRefused, ImportState, isSession } from "./state.ts";
import { ACCEPTED, DONE } from "./tables.ts";
import { keepDone, ofEdition } from "./telling.ts";
import { keepWords, wordsOfAct } from "./texts.ts";
import { json, limitOf, numberOrNull, reasonKept, textOrNull } from "./values.ts";

type Paged = { readonly after: string | null; readonly limit: number };
type OfEdition = Paged & { readonly at: C.ImportedAsked };

// ---- cases and editions ----

function listed(state: ImportState, edition: Edition, flags: readonly C.Flag[]): C.EditionListed {
  const { imported, id, shown, title, document, manifest, broughtBy, broughtAt, from, marks, publisher } = edition;
  return {
    imported,
    edition: edition.edition,
    id,
    shown,
    title,
    document,
    manifest,
    broughtBy,
    broughtAt,
    from,
    marks,
    accepted: state.has(
      sql`SELECT 1 AS accepted FROM ${ACCEPTED} WHERE edition = ${id} AND withdrawn IS NULL AND suspended IS NULL LIMIT 1`,
    ),
    flagged: flags.some(({ cleared }) => cleared === null),
    publisher,
  };
}

// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
async function caseShown(eyes: Eyes, held: Imported): Promise<C.ImportedCase> {
  const { state } = eyes;
  const { imported, team, displayName, editions, expunged, disagreesWith } = held;
  const [newest] = editions;
  return {
    imported,
    team,
    displayName,
    case: held.case,
    newest: newest === undefined ? null : listed(state, newest, await eyes.flags(newest.id)),
    editions: editions.length,
    expunged,
    watched: state.arrivals?.watched(imported) ?? false,
    disagreesWith,
  };
}

export async function casesRun(
  state: ImportState,
  ctx: CallContext,
  { after, limit }: Paged,
): Answer<C.ImportPage<C.ImportedCase>, C.PositionMalformed> {
  const from = orderAfter(state, "cases", after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  // The history says in what order editions came, which stays though one is expunged.
  const rows = batches(from.value, (before) =>
    state.rows(
      sql`SELECT imported, max(n) AS n FROM ${DONE} WHERE did = 'brought_in' GROUP BY imported HAVING max(n) < ${before} ORDER BY n DESC LIMIT 50`,
    ),
  );
  return accept(
    await pageOf(state, "cases", rows, limitOf(limit), (row) => {
      const held = importedOf(state, String(row.imported));
      return held === null ? null : caseShown(eyes, held);
    }),
  );
}
export async function caseRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly imported: string },
): Answer<C.ImportedCase, C.ImportUnknown> {
  const held = importAsked(state, args.imported);
  return held.ok ? accept(await caseShown(new Eyes(state, ctx), held.value)) : held;
}
export async function editionsRun(
  state: ImportState,
  ctx: CallContext,
  { imported, after, limit }: Paged & { readonly imported: string },
): Answer<C.ImportPage<C.EditionListed>, C.ImportUnknown | C.PositionMalformed> {
  const held = importAsked(state, imported);
  if (!held.ok) return held;
  const list = ["editions", imported];
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const rows = held.value.editions.map((is) => ({ n: is.edition, is })).filter(({ n }) => n < from.value);
  return accept(
    await pageOf(state, list, rows, limitOf(limit), async ({ is }) => listed(state, is, await eyes.flags(is.id))),
  );
}

// canon:renb8p — Recreating is not endorsing
// canon:962bct — An imported finding is shown against the importing team's own bar
export async function editionRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly imported: string; readonly edition: number | null },
): Answer<C.EditionShown, C.EditionRefused> {
  const held = importAsked(state, args.imported);
  if (!held.ok) return held;
  const [newest] = held.value.editions;
  if (args.edition === null && newest === undefined) return refuse("edition_expunged");
  const at = { imported: args.imported, edition: args.edition ?? newest?.edition ?? 0 };
  const isCiting = await citedAt(state, ctx, at);
  const asked = editionAsked(state, at);
  if (!asked.ok) return asked;
  const edition = asked.value;
  const flags = flagsNow(state, ctx, edition.id, isCiting);
  return accept({
    ...listed(state, edition, flags),
    ...editionPage(state.given.held, edition.id),
    flags: flags.filter(({ finding }) => finding === null),
    checking: isChecking(state, edition),
    limit: "recreating_is_not_endorsing",
    seen: seenAs(state, ctx, edition, isCiting),
  });
}

/** When an edition was brought in, among all that was done here. */
const broughtIn = (state: ImportState, { id }: Edition): number =>
  Number(state.row(sql`SELECT n FROM ${DONE} WHERE edition = ${id} AND did = 'brought_in' LIMIT 1`)?.n ?? 0);

// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
// canon:wtjztg — The evidence stays shared, with named exceptions
export async function editionsOfDocumentRun(
  state: ImportState,
  ctx: CallContext,
  { document, after, limit }: Paged & { readonly document: string },
): Answer<C.ImportPage<C.EditionOfDocument>, DocumentUnknown | C.PositionMalformed> {
  if (!heldAndVisible(state.given.record, ctx, document as Id<string>).ok) return refuse("document_unknown");
  const list = ["editions of", document];
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const rows = editionsWith(state.given.held, document as InformationId)
    .map((is) => ({ n: broughtIn(state, is), is }))
    .filter(({ n }) => n < from.value);
  return accept(
    await pageOf(
      state,
      list,
      rows,
      limitOf(limit),
      async ({ is }): Promise<C.EditionOfDocument> => ({
        team: is.team,
        displayName: importedOf(state, is.imported)?.displayName ?? null,
        edition: listed(state, is, await eyes.flags(is.id)),
        acceptedBy: acceptedBy(standingAccepted(state, is.id)),
      }),
    ),
  );
}

// canon:hps4gm — No case file is "import-only": it always carries the complete edition
export const importedDocument: typeof C.importedDocument = async (importing, ctx, at) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const read = await textRead(ImportState.of(importing), ctx, at);
  if (!read.ok) return read;
  const { edition, document, manifest } = read.value;
  return accept({ document, sha256: edition.document, manifest });
};
/** An edition's signed text as it is read again, and which edition that is. */
async function textRead(state: ImportState, ctx: CallContext, at: C.ImportedAsked) {
  const first = editionAsked(state, at);
  if (!first.ok) return first;
  const read = await documentInHand(state.given.held, ctx, refOf(first.value));
  if (!read.ok) return read;
  // It may have been expunged meanwhile.
  const asked = editionAsked(state, at);
  return asked.ok ? accept({ ...read.value, edition: asked.value }) : asked;
}

// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export async function fileRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly at: C.ImportedAsked; readonly reason: string },
): Answer<
  { readonly at: C.ImportedRef },
  "not_a_session" | "capability_missing" | C.EditionRefused | C.NotYetChecked | C.FiledAlready | C.TextMalformed
> {
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof fileRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const asked = editionAsked(state, args.at);
    if (!asked.ok) return asked;
    const edition = asked.value;
    const reason = reasonKept(args.reason);
    if (!reason.ok) return reason;
    if (isChecking(state, edition)) return refuse("not_yet_checked");
    const filed = fileDocuments(state.given.writing, tx, edition.id, ctx.caller);
    if (!filed.ok) return filed;
    const act = drawn(state.given.randomness);
    keepWords(tx, edition.id, act, "reason", reason.value);
    keepDone(tx, ofEdition(edition), { did: "documents_filed", by: ctx.caller, at: state.instant(), act });
    return accept({ at: refOf(edition) });
  });
  if (done.ok) await armImportsHeld(state.given.writing);
  return done;
}

// ---- findings ----

function findingShown(
  state: ImportState,
  edition: Edition,
  { legs: _legs, ...shown }: FindingInHand,
  flags: readonly C.Flag[],
): C.ImportedFinding {
  const { finding } = shown.ref;
  const accepted = lastAccepted(state, edition.id, finding);
  return {
    ...shown,
    shown: edition.shown,
    gaps: gapsShown(state, edition.id, finding),
    acceptance: accepted === null ? null : acceptanceRead(state, edition, accepted),
    flags: flags.filter((flag) => flag.finding === finding),
  };
}

export async function findingsRun(
  state: ImportState,
  ctx: CallContext,
  { at, after, limit }: OfEdition,
): Answer<C.ImportPage<C.ImportedFinding>, C.EditionRefused | C.PositionMalformed> {
  const isCiting = await citedAt(state, ctx, at);
  const asked = editionAsked(state, at);
  if (!asked.ok) return asked;
  const edition = asked.value;
  const list = ["findings", edition.id];
  const from = orderAfter(state, list, after, 0);
  if (!from.ok) return from;
  const flags = flagsNow(state, ctx, edition.id, isCiting);
  const rows = placed(findingsHeld(state, edition), from.value);
  return accept(await pageOf(state, list, rows, limitOf(limit), ({ is }) => findingShown(state, edition, is, flags)));
}

// canon:cz5tcg — Leg
// canon:tnxf4b — The removal of cited material is never silent
export async function reasonsRun(
  state: ImportState,
  ctx: CallContext,
  { at, finding, after, limit }: OfEdition & { readonly finding: string },
): Answer<
  C.ImportPage<C.ImportedReason>,
  C.EditionRefused | C.ImportedFindingUnknown | C.PositionMalformed | C.TextLost | FilesUnavailable
> {
  const read = await textRead(state, ctx, at);
  if (!read.ok) return read;
  const { document, edition } = read.value;
  const lists = listsOf(document);
  const [held, stated] = [findingHeld(state, edition, finding), lists.answering.get(finding as Id<"INQ">)];
  if (held === null || stated === undefined)
    return refuse("imported_finding_unknown", { items: [finding as Id<string>] });
  const list = ["reasons", edition.id, finding];
  const from = orderAfter(state, list, after, 0);
  if (!from.ok) return from;
  return accept(
    await pageOf(state, list, placed(stated.legs, from.value), limitOf(limit), ({ n, is }): C.ImportedReason => {
      const { target } = is;
      const on = target.kind === "inquiry" ? lists.answering.get(target.inquiry) : undefined;
      const captures = capturesOf(lists, is);
      const ours = on === undefined ? null : findingHeld(state, edition, on.inquiry);
      return {
        leg: n - 1,
        states: is as C.ImportedReason["states"],
        finding: on === undefined || ours === null ? null : { ref: ours.ref, key: on.key, claim: on.claim },
        calculates:
          target.kind === "calculation" ? (lists.calculations.get(target.calculation)?.question ?? null) : null,
        materials: {
          all: captures.length,
          first: materialsInHand(state.given.held, edition.id, captures.slice(0, MATERIALS_SHOWN)),
        },
        taken: held.taken.filter(({ material }) => captures.includes(material)),
      };
    }),
  );
}

// canon:t5sg25 — A citation names an edition, and is never silently redirected
export async function editionNamedRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly id: string; readonly finding: string | null },
): Answer<C.EditionNamed, C.EditionRefused | C.ImportedFindingUnknown> {
  const named = () => editionInHand(state.given.held, args.id as C.ImportedEditionId);
  const first = named();
  if (!first.ok) return first;
  const isCiting = await new Eyes(state, ctx).citing(first.value.id);
  // It may have been expunged meanwhile.
  const asked = named();
  if (!asked.ok) return asked;
  const edition = asked.value;
  const found = args.finding === null ? null : findingHeld(state, edition, args.finding);
  if (args.finding !== null && found === null)
    return refuse("imported_finding_unknown", { items: [args.finding as Id<string>] });
  const flags = flagsNow(state, ctx, edition.id, isCiting);
  return accept({
    team: edition.team,
    displayName: importedOf(state, edition.imported)?.displayName ?? null,
    edition: listed(state, edition, flags),
    finding: found === null ? null : findingShown(state, edition, found, flags),
  });
}

// ---- what was done ----

/** An act of a case's history as it is told, `null` for one on a flag the call may not see. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
async function actRead(eyes: Eyes, row: Row): Promise<C.ImportAct | null> {
  const { state, ctx } = eyes;
  const { edition, flag, act } = {
    edition: textOrNull(row.edition),
    flag: textOrNull(row.flag),
    act: textOrNull(row.act),
  };
  const did = String(row.did) as C.ImportAct["did"];
  const base = {
    at: String(row.at) as Instant,
    by: textOrNull<Actor>(row.by_actor),
    edition: numberOrNull(row.number),
  };
  if (flag !== null) {
    const raiser = state.row(
      sql`SELECT by_actor FROM ${DONE} WHERE imported = ${row.imported ?? null} AND flag = ${flag} AND did = 'flagged' LIMIT 1`,
    )?.by_actor;
    if (edition === null || (raiser !== ctx.caller && !(await eyes.citing(edition)))) return null;
  }
  const words = (kind: string): C.Words => wordsOfAct(state, edition ?? "", act ?? flag ?? "", kind);
  switch (did) {
    case "checked":
      return { ...base, did, marks: json(row.said) };
    case "accepted":
    case "acceptance_withdrawn":
      return { ...base, did, findings: json(row.said), reason: words("reason") };
    case "acceptance_kept":
    case "documents_filed":
      return { ...base, did, reason: words("reason") };
    case "flagged":
      return { ...base, did, flag: flag as C.FlagId, words: words("issue") };
    case "flag_cleared":
      return { ...base, did, flag: flag as C.FlagId, words: words("cleared") };
    case "publisher_moved":
      return { ...base, did, move: moveNumbered(state.given.held, Number(row.move) as MoveNumber) };
    case "expunged": {
      const { what, ground } = json<{ what: never; ground: never }>(row.said);
      return { ...base, did, what, ground };
    }
    default:
      return { ...base, did };
  }
}
export async function historyRun(
  state: ImportState,
  ctx: CallContext,
  { imported, after, limit }: Paged & { readonly imported: string },
): Answer<C.ImportPage<C.ImportAct>, C.ImportUnknown | C.PositionMalformed> {
  const held = importAsked(state, imported);
  if (!held.ok) return held;
  const list = ["history", imported, ctx.caller];
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const rows = batches(from.value, (before) =>
    state.rows(sql`SELECT * FROM ${DONE} WHERE imported = ${imported} AND n < ${before} ORDER BY n DESC LIMIT 100`),
  );
  return accept(await pageOf(state, list, rows, limitOf(limit), (row) => actRead(eyes, row)));
}
