// Every digest of a seal, and the text a timestamp is over. Each digest's input is built from named fields, so
// whatever else a value carries, such as a line's place, is never hashed with it.
import { canonicalJson, type JsonValue, type Sha256Hex, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import type { SealedProject, SealedWork, SealPlace, SealWeek } from "../contract.ts";
import { SEAL_FORMAT } from "./format.ts";

const digestOf = (kind: string, value: JsonValue): Sha256Hex => sha256(`${kind}\n${canonicalJson(value)}`);

export const workDigest = ({ record, as, salt }: SealedWork): Sha256Hex =>
  digestOf("civicsmith-seal-work/1", { record, as, salt });

export const projectDigest = ({ project, root, salt }: SealedProject): Sha256Hex =>
  digestOf("civicsmith-seal-project/1", { project, root, salt });

export const pairDigest = (left: Sha256Hex, right: Sha256Hex): Sha256Hex =>
  sha256(`civicsmith-seal-pair/1\n${left}${right}`);

export function rootAt(digest: Sha256Hex, place: SealPlace): Sha256Hex {
  return place.beside.reduce(
    (below, beside, level) => ((place.at >>> level) & 1 ? pairDigest(beside, below) : pairDigest(below, beside)),
    digest,
  );
}

// canon:wznj1g — Every number recomputes without Civicsmith
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export const weekStatement = (team: TeamSlug, week: SealWeek, root: Sha256Hex): string =>
  `${SEAL_FORMAT}\n${team}\n${week}\n${root}\n`;
