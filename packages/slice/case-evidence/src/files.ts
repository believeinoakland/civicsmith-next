// The bytes of one file a case would carry, by its digest: bytes that are no longer of that digest are absent, and no
// other copy is ever given in their place.
import { timestampToken } from "@civicsmith/intake-attestations";
import { readForUse } from "@civicsmith/intake-file-safety";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { writeCalculationInput } from "@civicsmith/slice-case-facts";
import { writeExtractedText } from "@civicsmith/slice-case-judging";
import { observationFile } from "@civicsmith/slice-content";
import { coveredText, readCopy } from "@civicsmith/slice-renditions";
import { calculationForCase } from "@civicsmith/substrate-analysis";
import type * as C from "../contract.ts";
import { archiveOf, ownDigest, textCopy, textOfCase } from "./material.ts";
import { behindOf, isObservation } from "./reach.ts";
import { positionIn, type State } from "./state.ts";
import { TOKEN } from "./tables.ts";
import { accept, rangeOf, refuse, toBytes, utf8 } from "./values.ts";

type Range = { readonly offset: number; readonly length: number };
type Answer = Awaited<ReturnType<typeof C.bytesOf>>;
type Read =
  | { readonly ok: true; readonly value: { readonly bytes: Uint8Array; readonly size: number } }
  | { readonly ok: false; readonly code: string };

/** What a package beneath refused, as this one says it: only that the range is none, or that the files can't be read
 *  now, is told apart. */
const passed = (read: Read): Answer =>
  read.ok
    ? accept(read.value)
    : read.code === "range_malformed" || read.code === "files_unavailable"
      ? refuse(read.code)
      : refuse("file_absent");
/** A text made anew, given only where it is still the one the digest is of. */
const written = (text: string | null | "unread", digest: string, range: Range): Answer =>
  text === null || text === "unread" || sha256(text) !== digest ? refuse("file_absent") : rangeOf(utf8(text), range);

async function original(state: State, ctx: CallContext, id: Id<string>, digest: string, range: Range): Promise<Answer> {
  if (ownDigest(state, ctx, id) !== digest) return refuse("file_absent");
  if (!isObservation(id)) return passed(await readForUse(state.given.safety, ctx, id, null, range));
  const file = observationFile(state.given.contents, ctx, id);
  return written(file.ok ? file.value : null, digest, range);
}

/** How a join read the identifiers of a space, as the table a case carries: as each is written, and the one form it
 *  stands for, empty for none. */
const readingsTable = (readings: readonly { readonly written: string; readonly normal: string | null }[]) => ({
  fields: ["written", "normal"].map((name) => ({ name, type: "string" })),
  rows: readings.map(({ written, normal }) => ({ written, normal: normal ?? "" })),
});

// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export async function bytesIn(state: State, ctx: CallContext, file: C.FileBehind, range: Range): Promise<Answer> {
  const digest = file.sha256;
  if ("calculation" in file) {
    const held = calculationForCase(state.given.analysis, ctx, file.calculation);
    if (!held.ok) return refuse("file_absent");
    if (file.is === "workbook") {
      const { workbook } = held.value;
      if (workbook === null) return refuse("file_absent");
      return passed(await readCopy(state.given.renditions, ctx, workbook.document, digest, range));
    }
    // Each is the text that writes it, made again from what the calculation was computed over.
    const { inputs, settings } = held.value;
    const over =
      file.is === "input"
        ? inputs.map((input) => ("table" in input ? input.table : input.figure))
        : settings.spaces.map(({ readings }) => readingsTable(readings));
    for (const one of over) {
      const text = writeCalculationInput(one as Parameters<typeof writeCalculationInput>[0]);
      if (sha256(text) === digest) return written(text, digest, range);
    }
    return refuse("file_absent");
  }
  const { material } = file;
  if (file.is === "original") return original(state, ctx, material, digest, range);
  if (file.is === "copy") return passed(await readCopy(state.given.renditions, ctx, material, digest, range));
  if (file.is === "container") {
    const from = archiveOf(state, ctx, material, digest);
    return from === null ? refuse("file_absent") : original(state, ctx, from, digest, range);
  }
  if (file.is === "attestation") return token(state, ctx, material, digest, range);
  if (file.is === "text")
    return written(
      await textOfCase(
        state,
        ctx,
        material,
        isObservation(material) ? { as: "whole", is: "observation" } : { as: "whole", is: "document", container: null },
      ),
      digest,
      range,
    );
  // A copy's text is made of the copy, which the case that states the text was told with it.
  const copy = projectsOf(state, ctx).flatMap((project) => textCopy(state, project, material, digest) ?? [])[0];
  if (copy === undefined) return refuse("file_absent");
  const text = coveredText(state.given.renditions, ctx, material, copy);
  return written(text.ok ? writeExtractedText(text.value.units) : null, digest, range);
}

/** The projects the call takes part in, since a file is named by no project and what is kept here is each one's own. */
const projectsOf = (state: State, ctx: CallContext): readonly string[] =>
  state.given.everyProject().filter((project) => positionIn(state, ctx, project) !== null);

/** A timestamp's token: the team's own over the file, or over an archive that it was cut from, or one kept here over a
 *  sealed fingerprint. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
function token(state: State, ctx: CallContext, material: Id<string>, digest: Sha256Hex, range: Range): Answer {
  const own = ownDigest(state, ctx, material);
  if (own === null) return refuse("file_absent");
  const over = [own, ...behindOf(state, material, "unpacked").map((archive) => ownDigest(state, ctx, archive))];
  for (const capture of over) {
    const held = capture === null ? null : timestampToken(state.given.attesting, ctx, capture, digest);
    if (held?.ok) return rangeOf(held.value, range);
  }
  for (const project of projectsOf(state, ctx)) {
    const [row] = state.rows(
      project,
      sql`SELECT bytes FROM ${TOKEN} WHERE project = ${project} AND token = ${digest} AND document = ${material}`,
    );
    if (row !== undefined) return rangeOf(toBytes(String(row.bytes)), range);
  }
  return refuse("file_absent");
}
