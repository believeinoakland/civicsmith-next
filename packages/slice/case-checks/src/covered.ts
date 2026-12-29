// Whether a case tells what one of its copies covers: every text it states, and every file it would carry whose words
// are its reader's to read, held against what was covered. It waits for the files.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { bytesOf, type FileBehind } from "@civicsmith/slice-case-evidence";
import { tellsCovered } from "@civicsmith/slice-renditions";
import type { Composition } from "./compose.ts";
import { type TextAt, textsOf, type Where } from "./texts.ts";
import { isObject, wordsIn } from "./values.ts";

/** The files of a case that hold words, or the rows of a table. */
const WORDED: ReadonlySet<FileBehind["is"]> = new Set(["text", "copy_text", "input", "readings"]);
/** How much of a file is read at once; and how much of the end of one part is read again with the next, which is more
 *  than an address or a number has. */
const READ = { bytes: 4 * 1024 * 1024, again: 500 } as const;

/** An address as it is written, and with its escapes undone. */
function readings(text: string): readonly string[] {
  if (!/%[0-9a-f]{2}|\+/i.test(text)) return [text];
  try {
    return [text, decodeURIComponent(text.replaceAll("+", " "))];
  } catch {
    return [text];
  }
}

/** What a case states, without what it gives of a document that was public, by the fingerprint it states that by: the
 *  document may print there what another's copy covers, and stays as it is. The case's own words all stay. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
function withoutPublic(document: CaseDocument, isPublic: (stated: unknown) => boolean): CaseDocument {
  /** Whether a leg quotes such documents and no other. */
  const isOfPublic = (at: unknown): boolean => {
    const { finding, leg } = at as { readonly finding: string; readonly leg: number };
    const one = document.chain.find(({ key }) => key === finding)?.legs[leg];
    return one !== undefined && "passages" in one && one.passages.length > 0 && one.passages.every(isOf);
  };
  const isOf = (one: { readonly capture: unknown }): boolean => isPublic(one.capture);
  const without = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(without);
    if (!isObject(value)) return value;
    const { capture, passage, at, says, ...rest } = value;
    // A passage cited, and words read for a rule; and a side of a contradiction, in the words of what it stands in.
    if (isPublic(capture) || (isObject(passage) && isPublic(passage.document))) return null;
    const isSide =
      says !== undefined &&
      isObject(at) &&
      (at.to === "leg" ? isOfPublic(at) : at.to === "material" && isPublic(at.material));
    const kept = isSide ? rest : value;
    return Object.fromEntries(Object.entries(kept).map(([field, one]) => [field, without(one)]));
  };
  const materials = document.materials.filter(({ sha256 }) => !isPublic(sha256));
  return { ...(without({ ...document, materials: [] }) as CaseDocument), materials };
}

/** Where a case tells an address or a number that one of its copies covers; `null` where a file couldn't be read. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
export async function coveredTold(
  { making }: Composition,
  document: Parameters<typeof textsOf>[0],
): Promise<readonly Partial<Where>[] | null> {
  const { state, ctx } = making;
  const copies = [...making.travelling].flatMap(([id, travels]) =>
    travels.as === "covered_copy" ? [{ document: id as Id<string>, copy: travels.copy }] : [],
  );
  if (copies.length === 0) return [];
  const told: Partial<Where>[] = [];
  const ask = (texts: readonly Pick<TextAt, "text" | "at">[], of = copies): void => {
    const all = texts.flatMap(({ text, at }) => readings(text).map((read) => ({ read, at })));
    tellsCovered(
      state.given.renditions,
      of,
      all.map(({ read }) => read),
    ).forEach((tells, place) => {
      const at = all[place]?.at;
      const isNew = !told.some((one) => JSON.stringify(one) === JSON.stringify(at));
      if (tells && at !== undefined && isNew) told.push(at);
    });
  };
  const publics = new Set<unknown>(
    [...making.travelling.keys()].flatMap((id) => {
      const one = making.stated(id);
      return one?.covers.publicBy == null ? [] : [one.stated];
    }),
  );
  const isPublic = (stated: unknown): boolean => publics.has(stated);
  ask(textsOf(withoutPublic(document, isPublic)));
  // What a member marked in one that was public isn't told by what the case gives of that very one either.
  for (const copy of copies) {
    const own = making.stated(copy.document)?.stated;
    if (isPublic(own)) ask(textsOf(withoutPublic(document, (stated) => stated !== own && isPublic(stated))), [copy]);
  }
  const seen = new Set<Sha256Hex>();
  for (const file of making.files) {
    if (!WORDED.has(file.is) || seen.has(file.sha256)) continue;
    if (!("calculation" in file) && isPublic(making.stated(file.material)?.stated)) continue;
    seen.add(file.sha256);
    const at: Partial<Where> =
      "calculation" in file
        ? { calculation: file.calculation }
        : { material: making.stated(file.material)?.stated ?? null };
    for (let offset = 0, size = 1; offset < size; offset += READ.bytes - READ.again) {
      const read = await bytesOf(state.given.evidencing, ctx, file, { offset, length: READ.bytes });
      if (!read.ok) return null;
      size = read.value.size;
      ask([{ text: wordsIn(read.value.bytes), at }]);
    }
  }
  return told;
}
