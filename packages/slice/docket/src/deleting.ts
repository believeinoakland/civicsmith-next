// What a deletion for cause takes with it: which files go and from where, which of them are the cause, what rests on them,
// what a later edition could bring back, and where else the same files stand. It is told to an owner before they act, and worked out again as they do.
import { holdersOf, type InformationId } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { askHold, sql } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import { type CaseFileEntry, readCaseFilePath, writeExtractedText } from "@civicsmith/slice-case-judging";
import {
  type CourtOrder,
  type EntryForeseen,
  type OrderedPart,
  type OrderRef,
  sameDocuments,
  type Withholding,
} from "@civicsmith/slice-public-docket";
import { type CaseFile, caseFileOf, type FilePlace, placesCarrying, whereStands } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Case, editionOf, entryAt, signedFacts } from "./cases.ts";
import { findingsOf } from "./conflicts.ts";
import { heldNow } from "./documents.ts";
import type { DocketState } from "./state.ts";
import { PLACED } from "./tables.ts";
import { keyOf } from "./values.ts";

/** One file of what is deleted: its digest; the edition it goes from, `null` for an entry's copy; and what it is in the
 *  case file, `null` for that copy, a manifest and an archive. */
type FileGoing = {
  readonly sha256: Sha256Hex;
  readonly edition: number | null;
  readonly is: CaseFileEntry | null;
};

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

/** The text of every document that has no words: it holds nothing of any of them. */
const NO_WORDS = sha256(writeExtractedText([]));

/** What was made from some documents for an edition's calculations: each input read from one, and a workbook or the
 *  readings of identifiers that are made of such an input. */
function madeFrom({ calculations }: CaseDocument, materials: readonly string[]): readonly Sha256Hex[] {
  return calculations.flatMap((one) => {
    const read = one.inputs.filter(({ readFrom }) => readFrom.some((digest) => materials.includes(digest)));
    if (read.length === 0) return [];
    const readings = "settings" in one ? one.settings.identifiers.map((its) => its.sha256) : [];
    return [...read.map((input) => input.sha256), one.workbook?.copy ?? null, ...readings].filter(
      (digest) => digest !== null,
    );
  });
}

const IS_IT: ReadonlySet<string> = new Set(["original", "copy", "extracted_text", "container"]);

/** The files of a case file that hold a document or are made from it, by what it goes by there, wherever it lists them:
 *  `files`, whatever was deleted since, and `left`, those that weren't, each with the part it is in. */
export function filesOf({ manifest, deleted }: CaseFile, materials: readonly string[], facts: CaseDocument | null) {
  const made = facts === null ? [] : madeFrom(facts, materials);
  const gone = new Set(deleted.map(({ path }) => path));
  const all = manifest.files.map((file) => ({ ...file, is: readCaseFilePath(file.path) }));
  const own = new Set(
    all
      .filter(
        ({ sha256: digest, is }) =>
          materials.includes(digest) ||
          made.includes(digest) ||
          (is !== null && "material" in is && IS_IT.has(is.is) && materials.includes(is.material)),
      )
      .map((file) => file.sha256)
      .filter((digest) => digest !== NO_WORDS),
  );
  const files = all.filter((file) => own.has(file.sha256));
  return { files, left: files.filter(({ path }) => !gone.has(path)) };
}

/** What a document goes by in an edition: what the owner names it by, and each other form foreseen there. */
const materialsAt = (
  { material }: { readonly material: string },
  { otherForms }: EntryForeseen,
  edition: number,
): readonly string[] => [
  material,
  ...otherForms.filter((form) => form.editions.some((at) => at.edition === edition)).map((form) => form.material),
];

/** Every file of what is to be deleted, with where it goes from. Of a document the archives that hold it are among them,
 *  though each is then written again without it. */
function filesGoing(state: DocketState, one: Case, what: C.DeletedWhat, foreseen: EntryForeseen): readonly FileGoing[] {
  if ("copyOf" in what) {
    const copy = copyCarried(state, one.id, what.copyOf);
    return copy === null ? [] : [{ sha256: copy, edition: null, is: null }];
  }
  return foreseen.stamps.flatMap(({ edition }) => {
    const file = caseFileOf(state.given.publication, { case: one.id, edition });
    if (!file.ok) return [];
    const { manifest, deleted, archives } = file.value;
    const gone = new Set(deleted.map(({ path }) => path));
    const going =
      "material" in what
        ? filesOf(file.value, materialsAt(what, foreseen, edition), signedFacts(state, { case: one.id, edition })).left
        : manifest.files
            .filter(({ path }) => !gone.has(path))
            .map((each) => ({ ...each, is: readCaseFilePath(each.path) }));
    const parts = new Set(going.map(({ part }) => part));
    const written = archives.state === "written" ? archives.parts.filter((_, i) => parts.has(i + 1)) : [];
    const whole = "material" in what ? [] : [file.value.sha256];
    return [
      ...going.map(({ sha256: digest, is }) => ({ sha256: digest, edition, is })),
      ...[...whole, ...written.map((each) => each.sha256)].map((digest) => ({ sha256: digest, edition, is: null })),
    ];
  });
}

/** What is the cause of a deletion: the files; the documents of the record they are of, or were made from; the captures
 *  they came from; and the paths an order withholds. */
export type Cause = {
  readonly files: readonly Sha256Hex[];
  readonly documents: readonly string[];
  readonly materials: readonly Sha256Hex[];
  readonly paths: readonly string[];
};

const isWhole = (part: OrderedPart): boolean => {
  if (part.part === "edition") return true;
  const is = part.part === "file" ? readCaseFilePath(part.path)?.is : null;
  return is === "case_document" || is === "complete_edition";
};
const materialOf = ({ is }: FileGoing): Sha256Hex | null => (is !== null && "material" in is ? is.material : null);

/** What an order that requires an edition deleted whole names of it by a part of its own besides. */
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
  for (const digest of madeFrom(document, [...materials])) files.add(digest);
  return {
    files: [...files].filter((digest) => digest !== NO_WORDS),
    materials: [...materials].filter((material) => document.materials.some((one) => one.sha256 === material)),
    paths,
  };
}

const isBy = (order: OrderRef, { by }: Withholding): boolean => by.case === order.case && by.entry === order.entry;

/** What is the cause of a deletion on its ground, worked out while what it deletes is held. */
export function causeOf(
  state: DocketState,
  one: Case,
  { what, ground }: C.DeletionAsked,
  foreseen: EntryForeseen,
): Cause {
  const none: Cause = { files: [], documents: [], materials: [], paths: [] };
  const unique = <T>(all: readonly T[]): readonly T[] => [...new Set(all)];
  const going = filesGoing(state, one, what, foreseen);
  if ("copyOf" in what) {
    const row = state.row(sql`SELECT document FROM ${PLACED} WHERE case_id = ${one.id} AND entry = ${what.copyOf}`);
    const documents = row === null || row.document === null ? [] : [String(row.document)];
    return { ...none, files: going.map((file) => file.sha256), documents };
  }
  if ("material" in what) {
    const stated = foreseen.stamps.flatMap(({ edition }) => {
      const materials = materialsAt(what, foreseen, edition);
      return (signedFacts(state, { case: one.id, edition })?.materials ?? []).filter((each) =>
        materials.includes(each.sha256),
      );
    });
    return {
      ...none,
      // An archive of the case file held it with all else, and is no cause.
      files: unique(going.filter(({ is }) => is !== null).map((file) => file.sha256)),
      materials: unique(stated.map((each) => each.sha256)),
      documents: unique(stated.map((each) => each.document)),
    };
  }
  const document = signedFacts(state, { case: one.id, edition: what.edition });
  if (document === null || ground.is !== "court_order") return none;
  const withheld = editionOf(state, one.id, what.edition)?.standing.withheld ?? [];
  const order = ground.order as OrderRef;
  const cause = namedByOrder(
    withheld.filter((each) => each.effect === "delete" && isBy(order, each)),
    document,
    going,
  );
  const documents = document.materials
    .filter((each) => cause.materials.includes(each.sha256))
    .map((each) => each.document);
  return { ...cause, documents: unique(documents) };
}

/** Whether a finding rests on what may not come back, or its own words are what an order requires deleted. */
function isTouched(
  document: CaseDocument,
  finding: ChainFinding,
  { files, materials, paths }: Omit<Cause, "documents">,
): boolean {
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

/** Whether a place where a file stands is one it goes from. */
const isHere = (one: Case, what: C.DeletedWhat, from: ReadonlySet<string>, file: string, place: FilePlace): boolean => {
  if ("docket" in place) return "copyOf" in what && place.docket.case === one.id && place.docket.entry === what.copyOf;
  return place.at.case === one.id && from.has(`${place.at.edition} ${file}`);
};

/** What each document destroyed alone in an edition went by there. */
const destroyedIn = (state: DocketState, one: Case, edition: number): readonly Sha256Hex[] =>
  (editionOf(state, one.id, edition)?.standing.stamps ?? []).flatMap((stamp) =>
    stamp.is === "document_deleted" ? [stamp.material] : [],
  );

/** What the owner is told of a document's deletion: where it goes from, and what rests on it there. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
function documentTold(
  state: DocketState,
  one: Case,
  what: { readonly material: string },
  foreseen: EntryForeseen,
  going: readonly FileGoing[],
): C.DeletionTold["document"] {
  const from = foreseen.stamps.flatMap(({ edition }) => {
    const facts = signedFacts(state, { case: one.id, edition });
    if (facts === null) return [];
    const isThere = (material: string): boolean =>
      facts.materials.some((each) => each.sha256 === material) ||
      going.some((file) => file.edition === edition && file.sha256 === material);
    return materialsAt(what, foreseen, edition)
      .filter(isThere)
      .map((each) => {
        const material = each as Sha256Hex;
        const rests = { files: [], materials: [material], paths: [] };
        const findings = findingsOf(facts).filter((finding) => isTouched(facts, finding, rests));
        return { edition, material, findings: findings.map(({ inquiry }) => inquiry) };
      });
  });
  return { from, otherForms: foreseen.otherForms, neverWhole: true };
}

/** What is the cause of a removal, as documents and files. */
export type Held = Pick<Cause, "files" | "documents">;

/** The same in every form it is known in now: each document published of the same bytes, and each file by which one stands
 *  in public still, with each archive that holds one. Told to somebody, it leaves out each other document and archive of
 *  the record that they may not see, since that these hold the same is said nowhere in public. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function everyFormOf(state: DocketState, { files, documents }: Held, told: CallContext | null = null): Held {
  if (files.length === 0 && documents.length === 0) return { files, documents };
  const { publication, docket, capturing } = state.given;
  const all = sameDocuments(docket, documents as readonly Id<string>[], files);
  const sees = (document: string): boolean => told === null || heldNow(state, told, document) !== null;
  const same = {
    documents: all.documents.filter((one) => documents.includes(one) || sees(one)),
    files: all.files.filter(
      (one) => told === null || files.includes(one) || holdersOf(capturing, one).some(({ document }) => sees(document)),
    ),
  };
  const standing = same.documents.flatMap((document) => {
    const found: Sha256Hex[] = [];
    for (let after: Parameters<typeof whereStands>[2] = null; ; ) {
      const { items, next } = whereStands(publication, document, after, 200);
      found.push(...items.flatMap(({ file }) => (file === null ? [] : [file])));
      after = next;
      if (after === null) return found;
    }
  });
  return { documents: same.documents, files: [...new Set([...files, ...same.files, ...standing])] };
}

/** The documents of the record that hold a file that is a cause, or that it was made from, as they stand now. */
export function documentsHolding(state: DocketState, { files, documents }: Held) {
  const holding = files.flatMap((file) =>
    holdersOf(state.given.capturing, file).map(({ document }) => String(document)),
  );
  return [...new Set([...documents, ...holding])];
}

// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function toldOf(
  state: DocketState,
  ctx: CallContext,
  one: Case,
  asked: C.DeletionAsked,
  foreseen: EntryForeseen,
): Promise<C.DeletionTold> {
  const { what, ground } = asked;
  const cause = causeOf(state, one, asked, foreseen);
  const files = filesGoing(state, one, what, foreseen);
  const going = new Set(files.map((file) => file.sha256));
  const every = everyFormOf(state, cause, ctx);
  const from = new Set(files.map((file) => `${file.edition} ${file.sha256}`));
  const carried = placesCarrying(state.given.publication, [...new Set([...going, ...every.files])]).map(
    ({ file, at }) => ({
      file,
      at: at.filter((place) => !isHere(one, what, from, file, place)),
    }),
  );
  const document = "edition" in what ? signedFacts(state, { case: one.id, edition: what.edition }) : null;
  // What was destroyed there before is carried no more.
  const gone = "edition" in what ? destroyedIn(state, one, what.edition) : [];
  const order = ground.is === "court_order" ? entryAt(state, ground.order.case, ground.order.entry) : null;
  const says = order !== null && "entry" in order.says ? order.says.entry.body : null;
  const underHold = await askHold(state.given.store, { form: "whole" }, ({ stands }) => stands);
  const told = {
    order: says?.kind === "court_order" ? { requires: says.order as AsData<CourtOrder>, says: says.says } : null,
    document: "material" in what ? documentTold(state, one, what, foreseen, files) : null,
    whole:
      !("edition" in what) || document === null
        ? null
        : {
            edition: what.edition,
            materials: document.materials
              .map((each) => each.sha256)
              .filter((digest) => !cause.materials.includes(digest) && !gone.includes(digest)),
            findings: findingsOf(document).map((finding) => ({
              inquiry: finding.inquiry,
              touched: isTouched(document, finding, { ...cause, materials: [...cause.materials, ...gone] }),
            })),
          },
    goes: carried.filter(({ file, at }) => going.has(file) && at.length === 0).length,
    stays: carried
      .filter(({ at }) => at.length > 0)
      .map(({ file, at }) => ({ file, at: at as readonly AsData<FilePlace>[], cause: every.files.includes(file) })),
    held: documentsHolding(state, everyFormOf(state, cause)).filter(
      (held): held is InformationId => heldNow(state, ctx, held) !== null,
    ),
    underHold,
    elsewhere: true as const,
    host: true as const,
  };
  return { ...told, seen: sha256(keyOf(told)) as string as C.DeletionSeen };
}
