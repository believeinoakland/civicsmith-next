// An opened week made for a case, its trees climbed by the format's own digests.
import assert from "node:assert/strict";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import {
  type Opening,
  projectDigest,
  readWeek,
  rootAt,
  SEAL_DEPTH,
  type SealPlace,
  weekStatement,
  workDigest,
} from "@civicsmith/slice-seal-format";
import { digest, instant, tokenOver } from "./support.ts";

/** Lines side by side at the lowest level of a tree: at most two, so that each has the other beside it. */
function treeOf(leaves: readonly Sha256Hex[], seed: string): { root: Sha256Hex; places: readonly SealPlace[] } {
  assert.ok(leaves.length === 1 || leaves.length === 2);
  const above = Array.from({ length: SEAL_DEPTH - 1 }, (_, n) => digest(`${seed} ${n}`));
  const places = leaves.map((_, at) => ({ at, beside: [leaves[1 - at] ?? digest(`${seed} beside`), ...above] }));
  return { root: rootAt(leaves[0] as Sha256Hex, places[0] as SealPlace), places };
}

/** The records named are lines worked on, save those given as `cited`. */
export function openingOf(doc: CaseDocument, records: readonly string[], cited: readonly string[] = []): Opening {
  const week = readWeek("2026-W35");
  assert.ok(week.ok);
  const lines = records.map(
    (record, n) =>
      ({
        record: record as Id<string>,
        as: cited.includes(record) ? "cited" : "itself",
        salt: digest(`${n}`),
      }) as const,
  );
  const work = treeOf(lines.map(workDigest), "work");
  const project = { project: doc.project, root: work.root, salt: digest("project") };
  const all = treeOf([projectDigest(project)], "week");
  const token = tokenOver(sha256(weekStatement(doc.team.slug, week.value, all.root)), "20260831080000Z");
  return {
    format: "civicsmith-weekly-seal/1",
    case: doc.case,
    edition: doc.edition,
    team: doc.team.slug,
    week: week.value,
    part: 1,
    parts: 1,
    work: lines.map((line, n) => ({ ...line, place: work.places[n] })) as unknown as Opening["work"],
    project: { ...project, place: all.places[0] as SealPlace },
    root: all.root,
    timestamp: {
      service: "http://timestamp.example",
      states: instant("2026-08-31T08:00:00.000Z"),
      token: Buffer.from(token).toString("base64"),
    },
  };
}
