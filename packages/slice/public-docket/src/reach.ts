// What each part of a new order reaches, wherever the published record has it: the docket's own entries, and, by the slot,
// the editions. It is found once, as the order is placed, but for the archives the record learns of later.
import { canonicalJson, type Id, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { EditionReached, EditionRef, OrderedPart } from "../contract.ts";
import { digestAt, documentsNamed, entriesBringing, entryRef } from "./documents.ts";
import { inJson, type Kernel, text } from "./kernel.ts";
import { ENTRIES, WORDS } from "./tables.ts";
import { wordsDigest } from "./words.ts";

/** One thing an order's part reaches, as `REACH` keeps it. */
export type Reached = { readonly place: number; readonly namesFinding: boolean } & (
  | { readonly reached: "edition" | "text"; readonly in: EditionRef }
  | { readonly reached: "field"; readonly in: EditionRef; readonly at: string }
  | { readonly reached: "file"; readonly in: EditionRef | null; readonly sha256: Sha256Hex }
  | { readonly reached: "entry"; readonly case: Id<"CASE">; readonly entry: number }
  | { readonly reached: "words"; readonly sha256: Sha256Hex }
);

/** The case an order is placed on: the editions of it held here that its entry concerns, how many are held, and the last
 *  entry known to have been published, held or lost, with whether anything is lost. */
export type On = {
  readonly case: Id<"CASE">;
  readonly concerned: readonly number[];
  readonly editions: number;
  readonly lastEntry: number;
  readonly isLost: boolean;
};

/** Whether a part found nowhere here may be of what this copy lacks. */
const mayBeLost = (part: OrderedPart, { editions, lastEntry, isLost }: On): boolean => {
  if (!isLost) return false;
  if (part.part === "file" || part.part === "field") return part.edition > editions;
  return part.part !== "entry" || part.entry <= lastEntry;
};

const keyOf = ({ case: of, edition }: EditionRef): string => `${of} ${edition}`;

/** Finds what withholding some files reaches: the files wherever they are, each entry that carries one, which has no part
 *  that could be left out, and each edition that does and was told of nothing else. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function reachOfFiles(
  kernel: Kernel,
  place: number,
  withheld: Iterable<Sha256Hex>,
  toldBefore: Iterable<EditionRef>,
): readonly Reached[] {
  const files = new Set(withheld);
  const told = new Set([...toldBefore].map(keyOf));
  const entries = [...inJson(files)].flatMap((json) =>
    kernel.rows(
      sql`SELECT case_id, entry, text_sha256 FROM ${ENTRIES} WHERE captured_bytes IS NOT NULL AND captured_sha256 IN (SELECT value FROM json_each(${json})) ORDER BY write_order`,
    ),
  );
  for (const row of entries) files.add(text(row, "text_sha256") as Sha256Hex);
  const carriers: Reached[] = [];
  for (const { file, at } of kernel.editions.carrying([...files]))
    for (const ref of at)
      if (!told.has(keyOf(ref))) {
        told.add(keyOf(ref));
        carriers.push({ place, namesFinding: false, reached: "file", in: ref, sha256: file });
      }
  return [
    ...entries.map((row) => entryReached(place, row)),
    ...[...files].map((sha256) => ({ place, namesFinding: false, reached: "file", in: null, sha256 }) as const),
    ...carriers,
  ];
}

const entryReached = (place: number, row: Row): Reached => {
  const { case: of, entry } = entryRef(row);
  return { place, namesFinding: false, reached: "entry", case: of, entry };
};

/** Finds what one part of an order reaches, or `null` for a part that the case, the editions its entry concerns or the
 *  docket does not have. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function reachOf(kernel: Kernel, on: On, part: OrderedPart, place: number): readonly Reached[] | null {
  const all = new Map<string, Reached>();
  const reach = (one: Reached): void => void all.set(canonicalJson(one), one);
  /** The digests withheld wherever they are carried. */
  const files = new Set<Sha256Hex>();
  const entry = (row: Row): void => {
    reach(entryReached(place, row));
    files.add(text(row, "text_sha256") as Sha256Hex);
  };

  let isHere = false;
  if (part.part === "entry") {
    const row = kernel.one(
      sql`SELECT case_id, entry, text_sha256, captured_sha256, captured_bytes FROM ${ENTRIES} WHERE case_id = ${on.case} AND entry = ${part.entry}`,
    );
    if (row !== null) {
      isHere = true;
      entry(row);
      if (row["captured_bytes"] !== null) files.add(text(row, "captured_sha256") as Sha256Hex);
    }
  }
  const named = documentsNamed(kernel, on.case, part);
  const materials = new Set<Sha256Hex>(part.part === "material" ? [part.material] : []);
  if (named !== null) {
    // An entry has no part of its own that could be left out, so one that brings the document is withheld whole.
    for (const row of entriesBringing(kernel, named)) {
      entry(row);
      const [stated, carried] = [text(row, "captured_named"), text(row, "captured_sha256")] as Sha256Hex[];
      materials.add(stated as Sha256Hex);
      files.add(carried as Sha256Hex);
      if (part.part === "material" && text(row, "case_id") === on.case)
        isHere ||= stated === part.material || carried === part.material;
    }
    for (const digest of [...named.bytes, ...named.archives]) files.add(digest);
  }

  // The path of a file that is no document's own gives its digest, by which it is kept out where this copy lacks it.
  const digest = part.part === "file" ? digestAt(part.path) : null;
  if (digest !== null) files.add(digest);

  const { editions } = kernel;
  const found = editions.reached({
    case: on.case,
    concerned: on.concerned,
    part,
    documents: named === null ? [] : [...named.documents],
    materials: [...materials],
  });
  if (!isHere && !(part.part !== "entry" && found.matched) && !mayBeLost(part, on)) return null;
  // An edition is told of a file it carries where the part has told it of nothing else.
  const told: EditionRef[] = [];
  for (const { in: at, namesFinding, ...one } of found.reached as readonly EditionReached[]) {
    reach({ ...one, in: at, place, namesFinding } as Reached);
    told.push(at);
  }
  for (const file of found.files) files.add(file);
  // By its fingerprint too nothing is found of what is named as a `material`.
  if (part.part === "material") for (const material of materials) files.add(material);

  const words = new Set(found.words.map(wordsDigest));
  for (const word of words) reach({ place, namesFinding: false, reached: "words", sha256: word });
  for (const json of inJson(words))
    for (const row of kernel.rows(
      sql`SELECT DISTINCT e.case_id, e.entry, e.text_sha256 FROM ${WORDS} w JOIN ${ENTRIES} e ON e.case_id = w.case_id AND e.entry = w.entry WHERE w.word IN (SELECT value FROM json_each(${json})) ORDER BY e.case_id, e.entry`,
    ))
      entry(row);

  for (const one of reachOfFiles(kernel, place, files, told)) reach(one);
  return [...all.values()];
}
