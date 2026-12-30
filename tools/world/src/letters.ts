// A letter that the team sent, and a passage of it that goes since: what a test of what is told of it does.
import { expungeDocument, passageToldOf, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import { type RemovedNote, registerWentReader } from "@civicsmith/kernel-passages";
import { bring, withholdingOf } from "./intake-capture.ts";
import { starter, value, type World } from "./world.ts";

/** Which documents are letters sent, for whoever starts it before the first call: every one that a passage goes from. */
export const lettersOf = starter("letters", (w) => {
  const withholding = withholdingOf(w);
  const sent = new Set<string>();
  value(registerSentLetters(withholding, (document) => sent.has(document)));
  value(registerWentReader(w.recordKernel, (ctx, letter, until) => passageToldOf(withholding, ctx, letter, until)));
  return sent;
});

/** Removes a passage from a letter, whose words were of a document that a member expunges, unlawful to hold: what was read
 *  in the letter's file goes, and the letter stays. Answers what is told of it to whoever may know. */
export async function passageGone(w: World, letter: string): Promise<RemovedNote> {
  lettersOf(w).add(letter);
  const { document: of } = await bring(w, "The words that were filled in.\n");
  const ground = { ground: "unlawful_to_hold" } as const;
  await w.done("ann", expungeDocument, { document: of, ground, reason: "It names a child." });
  await w.settle();
  // What is read in the very millisecond in which the copy takes the file's place counts as read in the copy.
  w.clock.advance(1000);
  const words = ["A letter, with ", { of }];
  value(await removePassage(withholdingOf(w), w.whole(), { document: letter as never, words }));
  return { went: "passage", document: letter as never, on: new Date(w.clock.now()).toISOString().slice(0, 10) };
}
