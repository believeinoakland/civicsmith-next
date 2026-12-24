// A photo, and a file that nobody stands behind.
import { recordGiver } from "@civicsmith/intake-sources";
import type { World } from "@civicsmith/world";
import { arrivedAt, bring } from "@civicsmith/world/intake-capture";

/** A small picture, whose file names who took it. */
export const PHOTO = Uint8Array.from(
  atob(
    [
      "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",
      "FhNITNlr1MEAAAAASUVORK5CYII=",
    ].join(""),
  ),
  (one) => one.charCodeAt(0),
);
/** A file a member took from a public counter, so that it came from no person. */
export async function takes(w: World, file: string | Uint8Array, name: string, over: object = {}) {
  const brought = await bring(w, file, { name, ...over });
  await w.done("ann", recordGiver, {
    document: brought.document,
    arrived: arrivedAt(w, brought.document),
    giver: "no_one",
    reason: "It lay at the counter.",
  });
  await w.settle();
  return brought;
}
