// What a view says, sentence by sentence in English, as a reader has them before them.
import { type Said, say, type WordKey } from "@civicsmith/edge-words";
import type { View } from "@civicsmith/ui-shell";

const saidOf = (node: unknown): readonly string[] => {
  if (Array.isArray(node)) return node.flatMap(saidOf);
  if (typeof node !== "object" || node === null) return [];
  const { is, said } = node as { readonly is?: unknown; readonly said?: WordKey | Said };
  return is === "said" && said !== undefined ? [say(said, null)] : Object.values(node).flatMap(saidOf);
};
export const sentencesIn = (view: View): readonly string[] => saidOf(JSON.parse(JSON.stringify(view)));
