// Where a paused check stands: what each step found, as plain data, under a digest that ties it to the same check over
// the same files. It holds no file's content.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { JudgedRef } from "@civicsmith/slice-case-document";
import type {
  AnswerTextSearched,
  ExtractedTextMalformed,
  PassageNotFound,
  StatedFault,
} from "@civicsmith/slice-case-judging";
import type {
  CalculationParts,
  CheckOptions,
  CheckProgress,
  EntryUnreadable,
  OpenCaseFile,
  SignatureFault,
  TimestampFault,
  Unconfirmed,
} from "../contract.ts";
import { CHECKER_VERSIONS } from "./versions.ts";

/** One cited passage, by its finding's key and its leg's and its own place. */
export type PassageAt = readonly [finding: string, leg: number, passage: number];

/** What a file whose content is judged was found to be. */
export type Judged =
  | {
      readonly is: "signature";
      readonly key: SshPublicKey | null;
      readonly fault: SignatureFault | "unavailable" | null;
    }
  | {
      readonly is: "text";
      readonly faults: readonly { readonly at: PassageAt; readonly why: PassageNotFound | ExtractedTextMalformed }[];
      /** Its passages are too many to be looked for here, all of them. */
      readonly tooMany: boolean;
      /** What of the rules' answers isn't in it, or was passed over there, and how far that could be told; `null` where
       *  no rule gives anything of the document; `byOurs`, the rules in which more is found by this checker's own profiles. */
      readonly answers: {
        readonly faults: readonly StatedFault[];
        readonly searched: AnswerTextSearched;
        readonly byOurs: readonly JudgedRef[];
      } | null;
    }
  | { readonly is: "picture"; readonly found: "same" | "other_pixels" | "not_a_picture" | "not_decoded" }
  /** For each attestation the token is given for, by its place, why it does not hold, or `null`. */
  | {
      readonly is: "token";
      readonly attestations: readonly {
        readonly at: number;
        readonly why: TimestampFault | null;
      }[];
    };

/** What one listed file was found to be. */
export type FileFound = (
  | { readonly state: "held" }
  | { readonly state: "missing" }
  | { readonly state: "altered"; readonly sha256: Sha256Hex }
  | { readonly state: "unreadable"; readonly why: EntryUnreadable; readonly given: number | null }
) & {
  readonly otherCopies: readonly number[];
  /** It must be held whole to be judged, and is larger than the caller lets it be. */
  readonly tooLarge: boolean;
  readonly judged: Judged | null;
};

/** What making one calculation again found: where it parts from what the case states, where it parts as the case
 *  itself states, why it was not made again, and the bindings not compared. */
export type CalculationFound = {
  readonly parts: readonly (CalculationParts | { readonly on: "stated_otherwise" })[];
  readonly asStated: readonly Extract<CalculationParts, { on: "engine" | "results" | "binding" }>[];
  readonly notMade: Extract<Unconfirmed, { code: "calculation_not_recomputed" }>["why"] | null;
  readonly uncompared: readonly { readonly sheet: string; readonly range: string }[];
};

/** What the steps done so far found: the manifest's files in order, then the document's calculations. */
export type Done = { readonly files: FileFound[]; readonly calculations: CalculationFound[] };

/** The digest of all that could change the answer beside the steps themselves. */
export function checkOf(file: OpenCaseFile, { publishedKeys, heldBytes }: CheckOptions): Sha256Hex {
  return sha256(
    canonicalJson({
      versions: CHECKER_VERSIONS as unknown as JsonValue,
      manifest: file.manifestSha256,
      document: file.documentSha256,
      given: file.given,
      keys: publishedKeys as unknown as JsonValue,
      heldBytes,
    }),
  );
}

export function writeProgress(of: Sha256Hex, done: Done): CheckProgress {
  const body = canonicalJson(done as unknown as JsonValue);
  return `${of} ${sha256(body)} ${body}` as CheckProgress;
}

/** What a paused check had found, or `null` where the text is not whole or is another check's. The second digest tells
 *  a text cut short in storage; it proves nothing of who wrote it. */
export function readProgress(of: Sha256Hex, progress: CheckProgress): Done | null {
  const body = progress.slice(130);
  if (progress.slice(0, 130) !== `${of} ${sha256(body)} `) return null;
  try {
    return JSON.parse(body) as Done;
  } catch {
    return null;
  }
}
