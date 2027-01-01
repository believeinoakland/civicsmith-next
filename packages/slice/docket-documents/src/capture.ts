// What is told of a document's capture: its grade, and its copy in a public archive.
import { type Attestations, attestationsOf } from "@civicsmith/intake-attestations";
import { documentFacts, gradeOf, type InformationId, transportOf } from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBundle } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { State } from "./state.ts";

/** The copy of a document in a public archive: the one it was captured from, or else the newest that an archive made of
 *  its address, or of that of the archive file it was cut from. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
export function archivedAt(state: State, ctx: CallContext, document: InformationId): string | null {
  const { capturing, attesting, record } = state.given;
  const [facts] = documentFacts(capturing, [document]);
  const transports = transportOf(capturing, ctx, document);
  // Of an address that was cut back, what is left names no copy.
  const from = transports.ok ? transports.value.findLast(({ through }) => through.route === "archive") : undefined;
  if (from !== undefined && facts?.addressCut === false) return from.servedFrom;
  const view = readBundle(record, ctx, document);
  const file = view.ok ? view.value.files.find(({ path }) => path === view.value.capture) : undefined;
  const held = file === undefined ? null : attestationsOf(attesting, ctx, file.sha256);
  if (held === null || !held.ok) return null;
  const copies = ({ attempts }: Pick<Attestations, "attempts">) =>
    attempts.flatMap((one) => (one.kind === "archive_save" && one.outcome === "held" ? [one.copy] : []));
  return [held.value, ...held.value.carried].map((one) => copies(one).at(-1)).find((one) => one !== undefined) ?? null;
}

export const captureTold: typeof C.captureTold = (documents, ctx, document) => {
  const state = State.of(documents);
  const note = gradeOf(state.given.capturing, ctx, document);
  return { grade: note.ok ? note.value.letter : null, archived: archivedAt(state, ctx, document) };
};
