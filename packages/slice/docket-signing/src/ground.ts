// What a deletion for cause is of, and its entry, the ground judged.
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type CaseFileEntry, readCaseFilePath } from "@civicsmith/slice-case-document";
import { caseFileOf, editionAsSigned } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import type { Said } from "./prepare.ts";
import { type CaseHeld, editionOfEntry, entryAt, fileCarried, questionsOf } from "./record.ts";
import { maybe, type State } from "./state.ts";
import { PLACED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** What is to go. */
export type Target = {
  readonly edition: number;
  /** What it carries, each by its path in the case file; the copy of an entry has none. */
  readonly files: readonly {
    readonly entry: CaseFileEntry | null;
    readonly path: string;
    readonly sha256: Sha256Hex;
  }[];
  /** The files made of these: the manifest, the page that holds the whole and the archives. */
  readonly madeOfThem: readonly Sha256Hex[];
  /** The document an entry's copy is of. */
  readonly document: Id<string> | null;
};
export function targetOf(
  state: State,
  of: CaseHeld,
  what: C.DeletedWhat,
): Outcome<Target, "edition_unknown" | "entry_unknown" | C.AlreadyDeleted | C.NothingCarried> {
  if ("edition" in what) {
    const { edition } = what;
    const found = of.editions.find((one) => one.edition === edition);
    if (found === undefined) return refuse("edition_unknown");
    if (found.standing.deletedBy !== null) return refuse("already_deleted");
    const { manifest, sha256, completeEdition, archives } = must(
      caseFileOf(state.given.publication, { case: of.case, edition }),
      "the case file of an edition",
    );
    const files = manifest.files.map((file) => ({ ...file, entry: readCaseFilePath(file.path) }));
    const parts = archives.state === "written" ? archives.parts.map((part) => part.sha256) : [];
    return accept({ edition, files, madeOfThem: [sha256, completeEdition, ...parts], document: null });
  }
  const { copyOf } = what;
  const entry = entryAt(state, of.case, copyOf);
  const edition = editionOfEntry(state, of.case, copyOf);
  if (entry === null || edition === null) return refuse("entry_unknown");
  if (entry.copyDeleted !== null) return refuse("already_deleted");
  const [row] = state.rows(
    sql`SELECT document, carried FROM ${PLACED} WHERE case_id = ${of.case} AND entry = ${copyOf}`,
  );
  // An order may withhold the entry, whose row alone then says what it carries.
  const body = "entry" in entry.says ? entry.says.entry.body : null;
  const its = body !== null && "captured" in body ? fileCarried(body.captured) : null;
  const sha256 = body === null ? (maybe(row?.carried) as Sha256Hex | null) : its;
  if (sha256 === null) return refuse("nothing_carried");
  const document = maybe(row?.document) as Id<string> | null;
  return accept({ edition, files: [{ entry: null, path: "", sha256 }], madeOfThem: [], document });
}

/** The document that each file given as unlawful is of, where it is of one: nothing tells it of a deletion afterwards but
 *  by the document. */
function documentsOf(
  state: State,
  of: CaseHeld,
  { edition, files, document }: Target,
  cause: readonly Sha256Hex[],
): Readonly<Record<string, Id<string>>> {
  const isEdition = files.some(({ entry }) => entry !== null);
  const signed = isEdition ? editionAsSigned(state.given.publication, { case: of.case, edition }) : null;
  const materials = signed === null ? [] : must(signed, "an edition that is held").document.materials;
  const found = cause.flatMap((file) => {
    if (document !== null) return [[file, document] as const];
    const stated = files.flatMap(({ sha256, entry }) =>
      sha256 === file && entry !== null && "material" in entry ? [entry.material] : [],
    );
    const its = materials.find(({ sha256 }) => stated.includes(sha256));
    return its === undefined ? [] : [[file, its.document] as const];
  });
  return Object.fromEntries(found);
}

/** The questions that an edition to be deleted published as its findings, which nothing tells by the case afterwards. */
const questionsNow = (state: State, of: CaseHeld, edition: number): readonly string[] =>
  of.editions.filter((one) => one.edition === edition).flatMap((one) => questionsOf(state, of.case, one));

/** Whether the order named stands and requires this is the published record's to judge, as it foresees the entry. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export function deletionSays(state: State, of: CaseHeld, { what, ground, reason: written }: C.DeletionAsked): Said {
  const reason = state.words(written, "reason");
  if (reason === null) return refuse("text_malformed");
  const target = targetOf(state, of, what);
  if (!target.ok) return target;
  const { edition, files } = target.value;
  const isOrdered = "courtOrder" in ground;
  const order = isOrdered ? { case: ground.courtOrder.case as Id<"CASE">, entry: ground.courtOrder.entry } : null;
  if (order !== null && entryAt(state, order.case, order.entry)?.kind !== "court_order")
    return refuse("order_not_fitting");
  const cause = isOrdered ? null : [...new Set(ground.unlawful as unknown as readonly Sha256Hex[])];
  if (cause?.some((digest) => !files.some(({ sha256 }) => sha256 === digest))) return refuse("nothing_carried");
  const said = {
    shelf: "listed",
    ground: order === null ? ({ is: "unlawful_to_hold" } as const) : ({ is: "court_order", order } as const),
    reason,
  } as const;
  return accept({
    edition,
    body: "edition" in what ? { kind: "deletion", ...said } : { kind: "copy_deletion", entry: what.copyOf, ...said },
    wrote: [reason],
    refers: {
      ground: order,
      ...(cause === null ? {} : { documents: documentsOf(state, of, target.value, cause) }),
      ...("copyOf" in what ? { copyOf: what.copyOf } : { findings: questionsNow(state, of, edition) }),
    },
    cause,
  });
}
