// A case checked, and a case prepared: composed under the sight of the owner who would sign it, judged whole, and, only
// where nothing fails and nothing is wanted, recorded with its check in one commit.
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import { CASE_LIMITS, type CaseDocument, checkCaseDocument, writeCaseDocument } from "@civicsmith/slice-case-document";
import { type DraftWhole, nameDraft } from "@civicsmith/slice-case-drafts";
import { drawCaseId, type EditionRef, nextEdition } from "@civicsmith/slice-publication";
import { attestTies } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { faultsOf } from "./checks.ts";
import { attributedStatement, type Composition, compose } from "./compose.ts";
import { caseOf, editionKey } from "./editions.ts";
import { PREPARATION_ID } from "./ids.ts";
import { accept, must, refuse } from "./outcome.ts";
import { overOf, pinsOf } from "./pinning.ts";
import type { Pins } from "./pins.ts";
import { shownOf } from "./reads.ts";
import type { RunOf } from "./runs.ts";
import { OWNERS, type Reached, reach } from "./sight.ts";
import { digestsNow, type Prepared, placesNow, preparedAt, preparedOf, settle, standsNow } from "./standing.ts";
import { putText, runIn, type Shelf } from "./state.ts";
import { CASE_OF, PREPARATION } from "./tables.ts";
import { keyOf, utf8 } from "./values.ts";

/** The edition a draft's case would be, `null` for a new case with no id yet. */
export function editionFor(shelf: Shelf, draft: DraftWhole): EditionRef | null {
  if (draft.stands.as !== "new_case") return { case: draft.stands.case, edition: draft.stands.edition };
  const of = caseOf(shelf, draft.draft);
  return of === null ? null : { case: of, edition: nextEdition(shelf.state.given.publication, of).edition };
}

/** The prepared cases of an edition whose check may still stand, the newest first. */
const heldFor = (shelf: Shelf, at: EditionRef | null): readonly Prepared[] =>
  at === null
    ? []
    : shelf
        .rows(
          sql`SELECT * FROM ${PREPARATION} WHERE project = ${shelf.project} AND case_id = ${at.case} AND edition = ${at.edition} AND stands = 'held' ORDER BY n DESC`,
        )
        .map(preparedOf);
const replacedBy = (shelf: Shelf, draft: DraftWhole): C.PreparationId | null =>
  heldFor(shelf, editionFor(shelf, draft)).find((one) => {
    const { is } = standsNow(shelf, one);
    return is === "held" || is === "undetermined";
  })?.id ?? null;

type Checked = {
  readonly made: Composition;
  readonly faults: readonly C.CaseFault[];
  readonly replaces: C.PreparationId | null;
  readonly over: C.CheckedOver;
  readonly isReady: boolean;
  readonly isTooLarge: boolean;
};
/** The case as the owner would sign it now, judged whole. */
async function checked(
  ctx: CallContext,
  { shelf, draft, seen }: Reached,
  opens: C.PreparedShown["opens"],
  at: Instant,
): Promise<Checked> {
  const made = await compose({ shelf, ctx, draft, opens, publisher: ctx.caller, preparedAt: at, named: null });
  const faults = await faultsOf(ctx, { document: made.document, now: made });
  const replaces = replacedBy(shelf, draft);
  return {
    made,
    faults,
    replaces,
    over: overOf(made, seen, faults, replaces),
    isReady: faults.length === 0 && made.wants.length === 0,
    isTooLarge: isTooLarge(made.document),
  };
}
const isTooLarge = (document: CaseDocument): boolean =>
  utf8(writeCaseDocument(document)).length > CASE_LIMITS.documentBytes;

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:cg6zej — Publication ceremony
export const checkCaseRun: RunOf<typeof C.checkCase> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, OWNERS);
  if (!reached.ok) return reached;
  const {
    made,
    faults,
    replaces,
    over,
    isReady,
    isTooLarge: over_,
  } = await checked(ctx, reached.value, args.opens, state.instant());
  if (over_) return refuse("case_too_large");
  return accept({
    over,
    stands: reached.value.draft.stands,
    ready: isReady,
    faults,
    wants: made.wants,
    notices: made.notices,
    documents: [...made.materials.stated.values()].map(({ shown }) => shown),
    bar: made.document.bar === null ? null : barOnly(made.document.bar),
    findings: made.weighed,
    concerns: made.concerns,
    replaces,
  });
};
const barOnly = ({ capture, connection }: NonNullable<CaseDocument["bar"]>) =>
  ({ capture, connection }) as NonNullable<C.CaseChecked["bar"]>;

// canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
// canon:36t8tj — The checks before signing
// canon:343836 — A write over a stale base is never silently applied
export const prepareCaseRun: RunOf<typeof C.prepareCase> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, OWNERS);
  if (!reached.ok) return reached;
  const { shelf, draft, seen } = reached.value;
  const { given } = state;
  const at = state.instant();
  // The feeds' places are taken before anything is read, so that what moves meanwhile is told as moved since.
  const questions = (draft.parts.findings.words ?? []).flatMap(({ question }) =>
    typeof question === "string" ? [question as never] : [],
  );
  const places = placesNow(shelf, { case: editionFor(shelf, draft)?.case ?? null, findings: questions });
  const { made, over, isReady, isTooLarge: isOver, replaces } = await checked(ctx, reached.value, args.opens, at);
  if (isOver) return refuse("case_too_large");
  if (over !== args.over) return refuse("check_moved");
  if (!isReady) return refuse("case_not_ready");
  if (!args.noUndeclaredTie) return refuse("ties_unattested");

  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  const attested = await call(given.ops, ctx, attestTies, {
    work: draft.draft,
    entities: made.concerns.map(({ entity }) => entity),
  });
  if (!attested.ok) return refuse("check_moved");
  const signedAt = made.moment(attested.value.written.attestation.at);
  const drawn = editionFor(shelf, draft) ?? {
    case: must(drawCaseId(given.publication), "a new case's id"),
    edition: 1,
  };

  const done = shelf.transact(ctx.caller, (tx) => {
    if (replacedBy(shelf, draft) !== replaces) return refuse("check_moved");
    const as = editionFor(shelf, draft) ?? drawn;
    // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
    const named = nameDraft(given.caseDrafts, tx, ctx, shelf.project, draft.draft, seen, as);
    if (!named.ok) {
      const { code } = named;
      return refuse(code === "draft_moved" || code === "draft_stands_elsewhere" ? "check_moved" : code);
    }
    const document: CaseDocument = {
      ...made.document,
      case: as.case,
      edition: as.edition,
      ties: made.document.ties.map((one) =>
        one.signs || one.at === made.document.preparedAt ? { ...one, at: signedAt } : one,
      ),
      ...attributedStatement({ ...made.asked, named: as }, made.statement, made.credit, made.moment),
    };
    // What the naming itself put into the case is held to the format's checks like the rest.
    if (checkCaseDocument(document).length > 0) return refuse("case_not_ready");
    if (isTooLarge(document)) return refuse("case_too_large");
    return accept(record(tx, shelf, ctx, { made, document, as, at, places: places as never, seen, opens: args.opens }));
  });
  if (!done.ok) return done;
  const one = preparedAt(shelf, done.value);
  if (one === null) throw new TypeError("case-preparation: a case just prepared is not held");
  return accept(shownOf(shelf, ctx, one));
};

type Recording = {
  readonly made: Composition;
  readonly document: CaseDocument;
  readonly as: EditionRef;
  readonly at: Instant;
  readonly places: Prepared["places"];
  readonly seen: string;
  readonly opens: string;
};
/** Writes the prepared case and its check, the older of the same edition void with it. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function record(
  tx: Transaction,
  shelf: Shelf,
  ctx: CallContext,
  { made, document, as, at, places, seen, opens }: Recording,
): C.PreparationId {
  const { project } = shelf;
  const { draft } = made.asked;
  runIn(
    tx,
    sql`INSERT INTO ${CASE_OF} (project, draft, case_id) SELECT ${project}, ${draft.draft}, ${as.case} WHERE ${draft.stands.as} = 'new_case' ON CONFLICT DO NOTHING`,
  );
  for (const one of heldFor(shelf, as)) settle(tx, shelf, one, { is: "void", why: ["replaced"], findings: [] });
  const id = must(
    allocateId(tx, PREPARATION_ID, Number(at.slice(0, 4)), null),
    "a prepared case's id",
  ) as C.PreparationId;
  const text = writeCaseDocument(document);
  const pinned = pinsOf(made);
  const pins: Pins = {
    ...pinned,
    digests: digestsNow(shelf, {
      pins: pinned,
      draft: draft.draft,
      case: as.case,
      edition: as.edition,
      creditKey: editionKey(shelf, draft.draft, { as: "next_edition", ...as }),
      at,
    }),
  };
  const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${PREPARATION} WHERE project = ${project}`);
  putText(tx, shelf, `${id}:text`, text);
  putText(tx, shelf, `${id}:words`, keyOf(draft));
  for (const { files } of made.calculations)
    for (const [digest, file] of files) putText(tx, shelf, `${id}:file:${digest}`, file);
  runIn(
    tx,
    sql`INSERT INTO ${PREPARATION} (project, preparation, n, draft, case_id, edition, by_actor, at, sha256, opens, seen, pins, places, stands) VALUES (${project}, ${id}, ${Number(last?.n ?? 0) + 1}, ${draft.draft}, ${as.case}, ${as.edition}, ${ctx.caller}, ${at}, ${sha256(text)}, ${opens}, ${seen}, ${keyOf(pins)}, ${keyOf(places)}, 'held')`,
  );
  return id;
}
