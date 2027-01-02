// What the cases of a member's own file do again and again.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { DAY, MINE, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { agreeToLockedCopies, askForLockedCopies, HELD_COPIES_PACKAGE, myLawyersFiles } from "../../contract.ts";
import { lockOf, partFor, placed } from "./world.ts";

/** A document that somebody gave ann, seen by the whole team or limited to a project, with who gave it. */
export async function given(w: World, text: string, limitedTo: readonly Id<string>[] | null = null) {
  const { document, bytes } = await bring(w, text, { limitedTo });
  const source = (await givenBySomeone(w, document)) ?? assert.fail("nobody was recorded");
  return { document, bytes, source, text };
}
/** Has ann remove documents as given in confidence, and lets all that follows it end. */
export async function expunged(w: World, documents: readonly { readonly document: string }[]): Promise<void> {
  for (const { document } of documents)
    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "confidential" },
      reason: "It was given in confidence.",
    });
  await w.settle();
}
/** Places a hold that ann alone sees. */
export const heldByAnn = (w: World) => placed(w, MINE);
/** Has ann ask and eve agree, and lets the day pass: the file is open, and nobody has downloaded it. */
export async function opened(w: World, hold: string) {
  const { taking } = (await w.done("ann", askForLockedCopies, { hold, reason: "Our lawyer needs them." })).taking;
  await w.done("eve", agreeToLockedCopies, { taking, lock: await lockOf(w) });
  w.clock.advance(DAY);
  return taking;
}
/** The same, with its first download by ann. */
export async function downloaded(w: World, hold: string) {
  const taking = await opened(w, hold);
  return { taking, part: value(await partFor(w, "ann", taking)) };
}
export const ownOf = async (w: World, who: Who) => (await w.done(who, myLawyersFiles, {})).files;
/** The one file of their own that a member was told of. */
export async function offeredTo(w: World, who: Who) {
  const files = await ownOf(w, who);
  assert.equal(files.length, 1);
  return files[0] ?? assert.fail("no file");
}
/** What a member was told of their own file, in no order. */
export const toldOwn = async (w: World, who: Who) =>
  (await w.items(who, HELD_COPIES_PACKAGE))
    .map(({ summary }) => summary.code)
    .filter((code) => code.startsWith("own_"))
    .sort();
