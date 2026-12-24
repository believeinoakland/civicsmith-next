// What a deletion for cause takes with it: which files go, which of them are the cause, what a later edition could bring
// back, and where else the same files stand. It is told to an owner before they act, and worked out again as they do.
import { holdersOf, type InformationId } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { askHold, sql } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import { type CaseFileEntry, readCaseFilePath } from "@civicsmith/slice-case-judging";
import type { CourtOrder, OrderedPart, OrderRef, Withholding } from "@civicsmith/slice-public-docket";
import { caseFileOf, type FilePlace, placesCarrying } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Case, editionOf, entryAt, signedFacts } from "./cases.ts";
import { findingsOf } from "./conflicts.ts";
import { heldNow } from "./documents.ts";
import type { DocketState } from "./state.ts";
import { PLACED } from "./tables.ts";
import { keyOf } from "./values.ts";

/** One file of what is deleted: its digest, and what it is in the case file, `null` for an entry's copy. */
type FileGoing = { readonly sha256: Sha256Hex; readonly is: CaseFileEntry | null };

/** The copy a public entry carries now, `null` for one that carries none, or whose copy is deleted. */
export function copyCarried(state: DocketState, of: string, entry: number): Sha256Hex | null {
  const read = entryAt(state, of, entry);
  if (read === null || read.copyDeleted !== null) return null;
  // What an order withholds of an entry is not read, and is told all the same by who placed it.
  if ("entry" in read.says) {
    const { body } = read.says.entry;
    const captured = "captured" in body ? body.captured : null;
    return captured?.carried === true ? (captured.copy?.copy ?? captured.sha256) : null;
  }
  const row = state.row(sql`SELECT copy, carried FROM ${PLACED} WHERE case_id = ${of} AND entry = ${entry}`);
  return row !== null && Number(row.carried) === 1 ? (String(row.copy) as Sha256Hex) : null;
}

/** Every file of what is to be deleted; `null` where there is none to delete. */
export function filesGoing(state: DocketState, one: Case, what: C.DeletedWhat): readonly FileGoing[] | null {
  if ("copyOf" in what) {
    const copy = copyCarried(state, one.id, what.copyOf);
    return copy === null ? null : [{ sha256: copy, is: null }];
  }
  const file = caseFileOf(state.given.publication, { case: one.id, edition: what.edition });
  if (!file.ok) return null;
  const { manifest, archives } = file.value;
  const listed = manifest.files.map(({ path, sha256: digest }) => ({ sha256: digest, is: readCaseFilePath(path) }));
  const parts = archives.state === "written" ? archives.parts : [];
  return [...listed, ...[file.value, ...parts].map((each) => ({ sha256: each.sha256, is: null }))];
}

/** What is the cause of a deletion: the files; the documents of the record they are of, or were made from; the captures
 *  they came from; the paths an order withholds; and whether the order has the whole edition deleted. */
export type Cause = {
  readonly files: readonly Sha256Hex[];
  readonly documents: readonly string[];
  readonly materials: readonly Sha256Hex[];
  readonly paths: readonly string[];
  readonly whole: boolean;
};

const isWhole = (part: OrderedPart): boolean => {
  if (part.part === "edition") return true;
  const is = part.part === "file" ? readCaseFilePath(part.path)?.is : null;
  return is === "case_document" || is === "complete_edition";
};
const materialOf = ({ is }: FileGoing): Sha256Hex | null => (is !== null && "material" in is ? is.material : null);

/** What an order that requires deletion names of an edition by itself. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function namedByOrder(
  withheld: readonly Withholding[],
  document: CaseDocument,
  going: readonly FileGoing[],
): Omit<Cause, "documents"> {
  const materials = new Set<Sha256Hex>();
  const files = new Set<Sha256Hex>();
  const paths: string[] = [];
  for (const { part, at } of withheld) {
    if (part.part === "material") materials.add(part.material);
    if (part.part === "file" && !isWhole(part))
      for (const { sha256: digest, is } of going)
        if (is !== null && keyOf(is) === keyOf(readCaseFilePath(part.path))) files.add(digest);
    if (at !== null) paths.push(at);
  }
  for (const one of going) {
    const material = materialOf(one);
    if (material !== null && materials.has(material) && one.is?.is !== "material_signature") files.add(one.sha256);
    if (files.has(one.sha256) && material !== null) materials.add(material);
  }
  return {
    files: [...files],
    materials: [...materials].filter((material) => document.materials.some((one) => one.sha256 === material)),
    paths,
    whole: withheld.some(({ part }) => isWhole(part)),
  };
}

const isBy = (order: OrderRef, { by }: Withholding): boolean => by.case === order.case && by.entry === order.entry;

/** What is the cause of a deletion on its ground, worked out while what it deletes is held. */
export function causeOf(state: DocketState, one: Case, { what, ground }: C.DeletionAsked): Cause {
  const none: Cause = { files: [], documents: [], materials: [], paths: [], whole: false };
  const going = filesGoing(state, one, what) ?? [];
  if ("copyOf" in what) {
    const row = state.row(sql`SELECT document FROM ${PLACED} WHERE case_id = ${one.id} AND entry = ${what.copyOf}`);
    const documents = row === null || row.document === null ? [] : [String(row.document)];
    return { ...none, files: going.map((file) => file.sha256), documents };
  }
  const document = signedFacts(state, { case: one.id, edition: what.edition });
  if (document === null) return none;
  let cause: Omit<Cause, "documents">;
  if ("unlawful" in ground) {
    const files = going.filter(({ sha256: digest }) => ground.unlawful.includes(digest));
    const materials = files.map(materialOf).filter((material) => material !== null);
    cause = { ...none, files: files.map((file) => file.sha256), materials };
  } else {
    const withheld = editionOf(state, one.id, what.edition)?.standing.withheld ?? [];
    const { case: of, entry } = ground.courtOrder;
    const order = { case: of as Id<"CASE">, entry };
    cause = namedByOrder(
      withheld.filter((each) => each.effect === "delete" && isBy(order, each)),
      document,
      going,
    );
  }
  const documents = document.materials
    .filter((each) => cause.materials.includes(each.sha256))
    .map((each) => each.document);
  const unique = <T>(all: readonly T[]): readonly T[] => [...new Set(all)];
  return { ...cause, files: unique(cause.files), materials: unique(cause.materials), documents: unique(documents) };
}

/** Whether a finding rests on what may not come back, or its own words are what an order requires deleted. */
function isTouched(document: CaseDocument, finding: ChainFinding, { files, materials, paths }: Cause): boolean {
  const gone = [...files, ...materials];
  const calculations = new Set<string>(
    document.calculations
      .filter((one) => gone.some((digest) => JSON.stringify(one).includes(digest)))
      .map(({ calculation }) => calculation),
  );
  const reached = new Set<string>();
  const waiting = [finding];
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) {
    if (reached.has(next.inquiry)) continue;
    reached.add(next.inquiry);
    const at = `chain[${document.chain.indexOf(next)}]`;
    if (paths.some((path) => path === at || path.startsWith(`${at}.`) || path.startsWith(`${at}[`))) return true;
    for (const { target, ...rests } of next.legs) {
      if (target.kind === "calculation" && calculations.has(target.calculation)) return true;
      if (gone.some((digest) => JSON.stringify(rests).includes(digest))) return true;
      if (target.kind === "inquiry")
        waiting.push(...document.chain.filter(({ inquiry }) => inquiry === target.inquiry));
    }
  }
  return false;
}

const isHere = (one: Case, what: C.DeletedWhat, place: FilePlace): boolean => {
  if ("docket" in place) return "copyOf" in what && place.docket.case === one.id && place.docket.entry === what.copyOf;
  return "edition" in what && place.at.case === one.id && place.at.edition === what.edition;
};

/** The documents of the record that hold a file that is a cause, or that it was made from, as they stand now. */
export function documentsHolding(state: DocketState, { files, documents }: Pick<Cause, "files" | "documents">) {
  const holding = files.flatMap((file) =>
    holdersOf(state.given.capturing, file).map(({ document }) => String(document)),
  );
  return [...new Set([...documents, ...holding])];
}

// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function toldOf(
  state: DocketState,
  ctx: CallContext,
  one: Case,
  asked: C.DeletionAsked,
): Promise<C.DeletionTold> {
  const { what, ground } = asked;
  const cause = causeOf(state, one, asked);
  const going = [...new Set((filesGoing(state, one, what) ?? []).map((file) => file.sha256))];
  const carried = placesCarrying(state.given.publication, going).map(({ file, at }) => ({
    file,
    at: at.filter((place) => !isHere(one, what, place)),
  }));
  const document = "edition" in what ? signedFacts(state, { case: one.id, edition: what.edition }) : null;
  const order = "courtOrder" in ground ? entryAt(state, ground.courtOrder.case, ground.courtOrder.entry) : null;
  const says = order !== null && "entry" in order.says ? order.says.entry.body : null;
  const underHold = await askHold(state.given.store, { form: "whole" }, ({ stands }) => stands);
  const told = {
    order: says?.kind === "court_order" ? { requires: says.order as AsData<CourtOrder>, says: says.says } : null,
    whole:
      !("edition" in what) || document === null
        ? null
        : {
            edition: what.edition,
            materials: cause.whole
              ? []
              : document.materials.map((each) => each.sha256).filter((digest) => !cause.materials.includes(digest)),
            findings: cause.whole
              ? []
              : findingsOf(document).map((finding) => ({
                  inquiry: finding.inquiry,
                  touched: isTouched(document, finding, cause),
                })),
          },
    goes: carried.filter(({ at }) => at.length === 0).length,
    stays: carried
      .filter(({ at }) => at.length > 0)
      .map(({ file, at }) => ({ file, at: at as readonly AsData<FilePlace>[], cause: cause.files.includes(file) })),
    held: documentsHolding(state, cause).filter((held): held is InformationId => heldNow(state, ctx, held) !== null),
    underHold,
    elsewhere: true as const,
    host: true as const,
  };
  return { ...told, seen: sha256(keyOf(told)) as string as C.DeletionSeen };
}
