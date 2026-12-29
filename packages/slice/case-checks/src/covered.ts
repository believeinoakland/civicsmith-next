// Whether a case tells what one of its copies covers: every text it states, and every file it would carry whose words
// are its reader's to read, held against what was covered. It waits for the files.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { bytesOf, type FileBehind } from "@civicsmith/slice-case-evidence";
import { tellsCovered } from "@civicsmith/slice-renditions";
import type { Composition } from "./compose.ts";
import { type TextAt, textsOf, type Where } from "./texts.ts";
import { wordsIn } from "./values.ts";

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
  const ask = (texts: readonly Pick<TextAt, "text" | "at">[]): void => {
    const all = texts.flatMap(({ text, at }) => readings(text).map((read) => ({ read, at })));
    tellsCovered(
      state.given.renditions,
      copies,
      all.map(({ read }) => read),
    ).forEach((tells, place) => {
      const at = all[place]?.at;
      const isNew = !told.some((one) => JSON.stringify(one) === JSON.stringify(at));
      if (tells && at !== undefined && isNew) told.push(at);
    });
  };
  ask(textsOf(document));
  const seen = new Set<Sha256Hex>();
  for (const file of making.files) {
    if (!WORDED.has(file.is) || seen.has(file.sha256)) continue;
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
