// An archive that an address serves, captured, for the cases of what goes with a file that was cut from it.
import assert from "node:assert/strict";
import { captureAddress, filesInArchive } from "@civicsmith/intake-gathering";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { value, type World } from "@civicsmith/world";
import { gatheringOf } from "@civicsmith/world/intake-capture";
import { pagesOf } from "@civicsmith/world/intake-fetch";
import { zipped } from "./zip.ts";

type Files = Parameters<typeof zipped>[0];
/** Has ann capture an archive that an address serves, a private link where its query has a key: itself, and what is held of
 *  each file in it. */
export async function archived(w: World, name: string, files: Files, query = "") {
  const [address, body] = [`https://port.example/${name}.zip${query}`, zipped(files)];
  pagesOf(w).set(address, { type: "application/zip", body });
  const ended = await w.done("ann", captureAddress, {
    ...{ address, page: "as_served", archiveSave: "declined", signIn: null },
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
  });
  await w.settle();
  const archive = ended.outcome === "captured" ? ended.document : assert.fail(JSON.stringify(ended));
  const { entries } = value(filesInArchive(gatheringOf(w), archive as Id<string>, null, 10));
  const cut = entries.items.map(({ state }) => ("document" in state ? String(state.document) : assert.fail("not cut")));
  return { document: String(archive), capture: sha256(body), cut };
}
