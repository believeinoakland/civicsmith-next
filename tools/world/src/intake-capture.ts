import assert from "node:assert/strict";
import { arrivalsOf } from "@civicsmith/intake-capture";
import {
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  putUploadPart,
} from "@civicsmith/intake-gathering";
import { newerDocuments } from "@civicsmith/intake-review";
import { limitToProjects, WITHHOLDING_PACKAGE } from "@civicsmith/intake-withholding";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { registerNewerDocumentsReader } from "@civicsmith/kernel-passages";
import { linksTo } from "@civicsmith/substrate-ties";
import { ACQUISITION_FAMILY_FORGETTERS } from "@civicsmith/world-acquisition";
import { startCaptureFamily } from "@civicsmith/world-capture";
import { attestingOf } from "./intake-attestations.ts";
import { fetchingOf, pagesOf } from "./intake-fetch.ts";
import { signInsOf } from "./intake-member-sign-ins.ts";
import { provenanceOf } from "./kernel-provenance.ts";
import { looksOf } from "./slice-looks.ts";
import { tiesOf } from "./substrate-ties.ts";
import { bytesOf, id, packageName, starter, value, type Who, type World } from "./world.ts";

/** Capture and the packages that share its work, with everything they rest on, and what a world takes of the captured
 *  files. An expunging ends once file safety, acquisition and content have each given the document up, so a test of one
 *  starts content. */
export const captureFamilyOf = starter("intake-capture", (w) => {
  const family = startCaptureFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    work: w.holds(WITHHOLDING_PACKAGE).work([]),
    derivedOf: (of) => w.files("derived", of.name),
    captured: w.files("captured"),
    provenance: provenanceOf(w),
    fetching: fetchingOf(w),
    attesting: attestingOf(w),
    signIns: signInsOf(w),
    looks: looksOf(w),
    linksTo: linksTo(tiesOf(w)),
    contribute: w.authority.contribute,
    activeMember: w.authority.activeMember,
    joined: w.authority.joined,
    owners: w.authority.owners,
    everyProject: w.authority.everyProject as never,
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: w.demandKnown,
    redactor: null,
    largeArchives: null,
    forgetters: [
      packageName("intake-file-safety"),
      ...ACQUISITION_FAMILY_FORGETTERS,
      packageName("slice-content"),
      ...(w.finds ? [packageName("slice-find")] : []),
      ...w.forgetters,
    ],
    resting: w.resting,
    clock: w.clock,
    randomness: w.randomness,
  });
  value(registerNewerDocumentsReader(w.recordKernel, newerDocuments(family.reviewing)));
  return family;
});
/** The document, its files, its arrivals and its grade. */
export const capturingOf = (w: World) => captureFamilyOf(w).capturing;
/** How documents are brought in. */
export const gatheringOf = (w: World) => captureFamilyOf(w).gathering;
/** A held copy read over, and released. */
export const reviewingOf = (w: World) => captureFamilyOf(w).reviewing;
/** What limits a document, and what takes it away. What a package registers of its own things that rest on documents, it
 *  registers with this handle: the world is told of the package by `resting` first. */
export const withholdingOf = (w: World) => captureFamilyOf(w).withholding;

/** How a file is stated when nothing else is said of it: a fact, given by a clerk, of letter B. */
const stated = (bytes: Uint8Array): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "minutes.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: null },
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
  purpose: { question: null, project: null },
  limitedTo: null,
});

/** A document in the record, with its file. */
export type Brought = { readonly document: Id<string>; readonly bytes: Uint8Array };

/** Has a member bring in a file, a text as a rule, whose paragraphs stand a blank line apart; and settles, so that it is
 *  scanned and read where file safety and acquisition are started. `given` is what is stated otherwise of it, such as
 *  `limitedTo`, or an own `sha256`. */
export async function bring(
  w: World,
  file: string | Uint8Array,
  given: Partial<FileStated> = {},
  who: Who = "ann",
): Promise<Brought> {
  const bytes = typeof file === "string" ? bytesOf(file) : file;
  const { upload } = await w.done(who, beginUpload, { ...stated(bytes), ...given });
  await w.done(who, putUploadPart, { upload, index: 0, bytes });
  const { document } = await w.done(who, finishUpload, { upload });
  await w.settle();
  return { document, bytes };
}

/** Has a member capture an address that serves this text now: asked again with another text, it brings in the newer copy
 *  of the same address. */
export async function capture(w: World, address: string, text: string, who: Who = "ann"): Promise<Brought> {
  const body = bytesOf(text);
  pagesOf(w).set(address, { type: "text/plain", body });
  const ended = await w.done(who, captureAddress, {
    address,
    page: "as_served",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    archiveSave: "declined",
    signIn: null,
  });
  if (ended.outcome !== "captured" && ended.outcome !== "already_held")
    assert.fail(`not captured: ${JSON.stringify(ended)}`);
  await w.settle();
  return { document: ended.document, bytes: body };
}

/** Has the member who brought a document in limit it to the projects named. */
export const limit = (w: World, document: string, projects: readonly Id<string>[], who: Who = "ann") =>
  w.done(who, limitToProjects, { documents: [document], projects, reason: "It was given in confidence." });

/** When a document first arrived, by which an act names that arrival. */
export const arrivedAt = (w: World, document: string): string =>
  arrivalsOf(capturingOf(w), id(document))[0]?.at ?? assert.fail(`${document} never arrived`);
