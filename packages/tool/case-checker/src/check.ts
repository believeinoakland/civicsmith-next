// The check of an open case file, a step at a time: each listed file read once and judged by what it is, then each
// calculation made again. What the steps found is plain data, so a check may stop between any two and go on elsewhere;
// the answer is made from it once all are done.

import type { Outcome } from "@civicsmith/kernel-grammar";
import {
  type CaseDocument,
  type CaseFileEntry,
  type CitedPassage,
  caseFilePath,
  checkPassages,
  type ManifestFile,
  type Material,
  readCaseFilePath,
} from "@civicsmith/slice-case-document";
import type { CheckOptions, CheckState, OpenCaseFile, ProgressOther } from "../contract.ts";
import { answerOf } from "./answer.ts";
import { type Hold, makeAgain } from "./calculations.ts";
import { accept, refuse } from "./outcome.ts";
import { judgePicture } from "./pictures.ts";
import { fromUtf8 } from "./platform.ts";
import {
  checkOf,
  type Done,
  type FileFound,
  type Judged,
  type PassageAt,
  readProgress,
  writeProgress,
} from "./progress.ts";
import { type Called, judgeSignature, signaturesOf } from "./signatures.ts";
import { collect } from "./sources.ts";
import { judgeToken } from "./timestamps.ts";

type Judge = (bytes: Uint8Array) => Judged | Promise<Judged>;

/** What the case says of its files, found once for a run. */
class Subject {
  readonly #file: OpenCaseFile;
  readonly #materials: ReadonlyMap<string, Material>;
  readonly #signatures: ReadonlyMap<string, Called>;
  readonly #passages: ReadonlyMap<string, readonly { readonly at: PassageAt; readonly passage: CitedPassage }[]>;

  constructor(file: OpenCaseFile) {
    const { document, documentSha256 } = file;
    this.#file = file;
    this.#materials = new Map(document.materials.map((one) => [one.sha256, one]));
    this.#signatures = new Map(
      signaturesOf(document, documentSha256).flatMap((one) =>
        one.file === null ? [] : [[caseFilePath(one.file), one]],
      ),
    );
    this.#passages = passagesOf(document);
  }

  /** How a file is judged beside its digest, or `null` where its digest is all there is to judge. */
  judgeOf(entry: CaseFileEntry | null, path: string): Judge | null {
    if (entry === null) return null;
    const signature = this.#signatures.get(path);
    if (signature !== undefined) {
      const { statement } = signature;
      return statement === null
        ? null
        : (bytes) => judgeSignature(fromUtf8(bytes), statement, this.#file.manifest.keys);
    }
    if (entry.is === "extracted_text") {
      const cited = this.#passages.get(entry.material) ?? [];
      return cited.length === 0 ? null : (bytes) => judgeText(bytes, cited);
    }
    const material = "material" in entry ? this.#materials.get(entry.material) : undefined;
    if (entry.is === "copy" && material?.travels.as === "photo_copy") {
      const { pixels } = material.travels;
      return (bytes) => judgePicture(bytes, pixels);
    }
    if (entry.is === "attestation" && material !== undefined) {
      const cameIn = firstCameIn(material);
      return (bytes) => ({
        is: "token",
        attestations: material.attestations.flatMap((one, at) =>
          one.by === "timestamp" && one.token === entry.sha256
            ? [{ at, why: judgeToken(bytes, material.sha256, "day" in one ? { day: one.day, cameIn } : one.at) }]
            : [],
        ),
      });
    }
    return null;
  }
}

/** The first day the case says a withheld source handed the document over: by their receipts, or, for one who came
 *  another way and has none, by the hops of its custody they made. `null` where neither states a day. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
function firstCameIn({ source, custody }: Material): string | null {
  if (source === null || !("receipts" in source)) return null;
  const received = source.receipts.map(({ day }) => day);
  const handed = custody.flatMap((hop) =>
    "day" in hop && hop.day !== null && typeof hop.who === "object" && "withheld" in hop.who ? [hop.day] : [],
  );
  return (received.length > 0 ? received : handed).sort()[0] ?? null;
}

function passagesOf(document: CaseDocument) {
  const cited = new Map<string, { at: PassageAt; passage: CitedPassage }[]>();
  for (const { key, legs } of document.chain)
    for (const [leg, one] of legs.entries())
      if ("passages" in one)
        for (const [place, passage] of one.passages.entries()) {
          const of = cited.get(passage.capture) ?? [];
          of.push({ at: [key, leg, place], passage });
          cited.set(passage.capture, of);
        }
  return cited;
}

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
function judgeText(
  bytes: Uint8Array,
  cited: readonly { readonly at: PassageAt; readonly passage: CitedPassage }[],
): Judged {
  const text = fromUtf8(bytes);
  if (text === null)
    return { is: "text", faults: cited.map(({ at }) => ({ at, why: "extracted_text_malformed" })), tooMany: false };
  const read = checkPassages(
    cited.map(({ passage }) => passage),
    text,
  );
  return {
    is: "text",
    // An address that is not the passage's own is judged from the document, whether its text is held or not.
    faults: read.flatMap((one, place) => {
      const at = cited[place]?.at;
      return at === undefined || one.ok || (one.code !== "passage_not_found" && one.code !== "extracted_text_malformed")
        ? []
        : [{ at, why: one.code }];
    }),
    tooMany: read.some((one) => !one.ok && one.code === "passage_not_looked_for"),
  };
}

/** The kinds of file a calculation is made again from, held whole then and not here. */
const FOR_CALCULATIONS: readonly CaseFileEntry["is"][] = ["calculation_input", "workbook"];

async function lookAt(file: OpenCaseFile, subject: Subject, { path }: ManifestFile, most: number): Promise<FileFound> {
  const entry = readCaseFilePath(path);
  const judge = subject.judgeOf(entry, path);
  const { bytes, done } = await collect(file.file(path), judge === null ? 0 : most);
  const large = (length: number): boolean =>
    (judge !== null || (entry !== null && FOR_CALCULATIONS.includes(entry.is))) && length > most;
  const nothing = { otherCopies: [], tooLarge: false, judged: null };
  if (done.ok) {
    const tooLarge = large(done.value.bytes);
    const { otherCopies } = done.value;
    return {
      state: "held",
      otherCopies,
      tooLarge,
      judged: tooLarge || judge === null || bytes === null ? null : await judge(bytes),
    };
  }
  if (done.code === "file_unreadable") return { ...nothing, state: "unreadable", why: done.why, given: done.given };
  if (done.code !== "file_altered") return { ...nothing, state: "missing" };
  // canon:fdjans — A published rendering that is an image is verified by its pixels
  const byPicture = entry?.is === "copy" && judge !== null;
  return {
    ...nothing,
    state: "altered",
    sha256: done.sha256,
    tooLarge: byPicture && bytes === null,
    judged: byPicture && bytes !== null ? await judge(bytes) : null,
  };
}

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export async function checkCaseFile(
  file: OpenCaseFile,
  options: CheckOptions,
): Promise<Outcome<CheckState, ProgressOther>> {
  const of = checkOf(file, options);
  const done: Done | null =
    options.resume === null ? { files: [], calculations: [] } : readProgress(of, options.resume);
  if (done === null) return refuse("progress_other");
  const { manifest, document } = file;
  const { pause, heldBytes } = options;
  const paused = (): Outcome<CheckState, ProgressOther> =>
    accept({ state: "paused", progress: writeProgress(of, done) });

  const subject = new Subject(file);
  for (const listed of manifest.files.slice(done.files.length)) {
    if (pause()) return paused();
    done.files.push(await lookAt(file, subject, listed, heldBytes));
  }
  const hold: Hold = async (entry) => {
    const { bytes, done: read } = await collect(file.file(caseFilePath(entry)), heldBytes);
    return read.ok ? bytes : null;
  };
  for (const calculation of document.calculations.slice(done.calculations.length)) {
    if (pause()) return paused();
    done.calculations.push(await makeAgain(calculation, hold));
  }
  return accept({ state: "checked", check: await answerOf(file, options, done) });
}
