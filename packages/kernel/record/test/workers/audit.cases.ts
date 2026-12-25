// The minimal audit pass: every gate and audit check that applies, over pages of held bundles, writing nothing.
import assert from "node:assert/strict";
import { type ObjectTypeName, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { auditPage, deleteBundle, onProject, type Promoted, promote, registerAuditCheck } from "../../contract.ts";
import {
  caseStore,
  changesIn,
  documentOf,
  inline,
  inTx,
  large,
  PROJECT_A,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const NOTE = "note" as ObjectTypeName;

function note(w: World, extra: Parameters<typeof promote>[3]["files"] = []): Promoted {
  return value(
    inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf()), ...extra],
        resolves: [],
      }),
    ),
  ) as Promoted;
}

const ABSENT = sha256("absent");
const UNKNOWN = sha256("unknown");
const probe = async (address: Sha256Hex) => (address === ABSENT ? false : address === UNKNOWN ? null : true);

export const Cases = casesObject({
  // canon:cne6jn — What the audit finds on the record reaches members as a Noticed item
  // canon:ftnt87 — A large file's bytes are not checked for existence at the write
  "the audit asks whether a large file's bytes exist, which no write asks": async (s) => {
    const w = await world(s);
    const absent = note(w, [{ held: "large", path: "scan.pdf", sha256: ABSENT, bytes: 10 }]);
    const unknown = note(w, [{ held: "large", path: "scan.pdf", sha256: UNKNOWN, bytes: 10 }]);
    note(w, [{ held: "large", path: "scan.pdf", sha256: sha256("held"), bytes: 10 }]);
    const page = await auditPage(w.record, w.ctx.scheduler, probe, [], 0, 10);
    assert.deepEqual(
      page.findings.map((found) => [found.bundle, found.finding.code, found.finding.severity, found.finding.path]),
      [
        [absent.bundle, "large_file_absent", "error", "scan.pdf"],
        [unknown.bundle, "large_file_undetermined", "warning", "scan.pdf"],
      ],
    );
    assert.equal(page.next, null);
  },

  // canon:cne6jn — What the audit finds on the record reaches members as a Noticed item
  "the audit runs a package's audit checks over every held bundle, page by page, across the projects given": async (
    s,
  ) => {
    const w = await world(s);
    const seen: string[] = [];
    value(
      registerAuditCheck(w.notes, {
        name: "every_bundle",
        invariant: 12,
        appliesTo: "every",
        scopes: ["corpus", "project"],
        readsAcross: [],
        codes: ["seen"],
        judge: async (subject) => {
          seen.push(subject.id);
          return [{ code: "seen" as const, severity: "warning" as const, path: null }];
        },
      }),
    );
    const a = note(w);
    const b = note(w);
    const c = value(
      inTx(caseStore(w), (tx) =>
        promote(onProject(w.casesHold, PROJECT_A), tx, w.ctx.ann, {
          target: { create: "case" as ObjectTypeName, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("case", { schema: "case@1" }))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const first = await auditPage(w.record, w.ctx.scheduler, probe, [PROJECT_A], 0, 2);
    assert.deepEqual(
      first.findings.map((found) => found.bundle),
      [a.bundle, b.bundle],
    );
    assert.equal(first.next, 2);
    const second = await auditPage(w.record, w.ctx.scheduler, probe, [PROJECT_A], first.next ?? 0, 2);
    assert.deepEqual(
      second.findings.map((found) => [found.bundle, found.finding.check]),
      [[c.bundle, "@civicsmith/slice-notes#every_bundle"]],
    );
    assert.equal(second.next, null);
    assert.deepEqual(seen, [a.bundle, b.bundle, c.bundle]);
    assert.equal(
      (await auditPage(w.record, w.ctx.scheduler, probe, [], 0, 10)).findings.length,
      2,
      "no project given, none read",
    );
    assert.equal(changesIn(w).length, 2, "the audit wrote nothing");
  },

  // canon:9dh0gq — Checks are versioned with schema stamps
  "the audit judges a held bundle by the record's own checks as its live version holds it": async (s) => {
    const w = await world(s);
    note(w);
    assert.deepEqual((await auditPage(w.record, w.ctx.scheduler, probe, [], 0, 10)).findings, []);
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "what is written while the audit waits for bytes is judged as it now is, and what is deleted is told of no more":
    async (s) => {
      const w = await world(s);
      const missing = { held: "large" as const, path: "a.pdf", sha256: ABSENT, bytes: 1000 };
      const [first, mended, gone] = [note(w, [missing]), note(w, [missing]), note(w, [missing])];
      let written = false;
      const slow = async (address: Sha256Hex) => {
        if (!written) {
          written = true;
          const target = { bundle: mended.bundle, base: mended.version };
          value(writeNote(w, { target, files: [large("a.pdf", "found")] }));
          const removal = { bundle: gone.bundle, base: gone.version, reason: "A duplicate." };
          value(inTx(w.notesStore, (tx) => deleteBundle(w.notes, tx, w.ctx.ann, removal)));
        }
        return probe(address);
      };
      const { findings } = await auditPage(w.record, w.ctx.scheduler, slow, [], 0, 10);
      assert.deepEqual(
        findings.map(({ bundle, finding }) => [bundle, finding.code]),
        [[first.bundle, "large_file_absent"]],
      );
    },
});
