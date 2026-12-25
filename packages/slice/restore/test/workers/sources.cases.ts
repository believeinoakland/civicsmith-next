// A complete copy put back: what is held of sources comes in its parts, sealed, and is kept closed until each member
// opens their own; and a copy whose parts are not as they were listed leaves nothing.
import assert from "node:assert/strict";
import { openerFrom } from "@civicsmith/found-part-locks";
import { keepPartPage, openMyPart, sourcePartStanding } from "@civicsmith/intake-source-parts";
import { sql } from "@civicsmith/kernel-store";
import { type ExportVerdict, fromBase64, verifyExport } from "@civicsmith/slice-export";
import { casesObject } from "@civicsmith/workers-test/cases";
import { holding } from "@civicsmith/workers-test/copies";
import {
  beginRestoration,
  checkSourcePage,
  completeRestoration,
  judgeCopy,
  readCopy,
  restorationLog,
  restorationProgress,
  writePage,
  writeSourcePage,
} from "../../contract.ts";
import {
  act,
  type Copy,
  copyOf,
  emptied,
  fill,
  fingerprintOf,
  GIVER,
  Giver,
  looked,
  type Options,
  PASSPHRASES,
  PROBE,
  PROBE_READINGS,
  refusedWith,
  rewritten,
  rowsOf,
  TABLES,
  taken,
  testClock,
  textOf,
  value,
  type World,
  world,
  write,
  wrote,
} from "./support.ts";

type Files = { readonly FILES: R2Bucket };

const HELD = { tables: [...TABLES, GIVER] } as const satisfies Options;

/** A complete copy of a record that holds who gave two documents, each seen by one member. */
async function complete(s: DurableObjectState, env: Files, name: string): Promise<Copy> {
  const old = await world(s, env, { ...HELD, name });
  await fill(old);
  write(old, sql`INSERT INTO ${GIVER} (id, name, seen_by) VALUES ('G-1', 'Dana', 'member'), ('G-2', 'Lee', 'admin')`);
  const copy = await taken(old, "complete");
  await emptied(s);
  return copy;
}

const progress = (w: World) => looked(w, restorationProgress);
const standing = async (w: World, who: "admin" | "member") => (await looked(w, sourcePartStanding, {}, who)).copies;

/** Opens a member's part of the copy by the passphrase they chose. */
async function open(w: World, copy: string, who: "admin" | "member") {
  const made = await openerFrom(PASSPHRASES[who], copy, who);
  if (!made.ok) assert.fail(made.code);
  return value(await act(w, openMyPart, { copy, opener: made.value }, who)).written;
}

const given = ({ entry, body }: Copy["sources"][number]) => ({ part: entry.part, page: entry.page, body });

export const Cases = casesObject({
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  "a complete copy is put back whole, its parts closed, and a member who opens theirs has back what they may see alone":
    async (s, env) => {
      const copy = await complete(s, env, "sealed");
      const w = await world(s, env, { ...HELD, name: "sealed-new" });
      const read = await looked(w, readCopy, { manifest: textOf(copy) });
      assert.deepEqual([read.kind, read.misfits], ["complete", []]);
      assert.deepEqual([read.lacks, read.signed], [copy.manifest.lacks, copy.manifest.signed]);
      assert.equal(read.signed?.by, "admin");
      assert.deepEqual(
        read.empty.filter((one) => one.owner === PROBE).map((one) => [one.table, one.why]),
        [
          ["secret", "never_leaves"],
          ["giver", "kept_closed"],
        ],
      );
      const verdict = await new Giver(copy, w).all();
      assert.deepEqual([verdict.verdict, verdict.unchecked], ["verified", ["parts_sealed"]]);
      const { entries } = await looked(w, restorationLog, {}, "admin");
      assert.equal(entries[0]?.kind, "complete");

      const id = copy.manifest.export;
      assert.deepEqual(rowsOf(w, GIVER), []);
      assert.deepEqual(
        (await standing(w, "member")).map((one) => [one.copy, one.kind, one.kept, one.opened]),
        [[id, "complete", true, null]],
      );
      const { opened, unread } = await open(w, id, "member");
      assert.equal(unread, 0);
      assert.deepEqual(rowsOf(w, GIVER), [{ id: "G-1", name: "Dana", seen_by: "member" }]);
      assert.equal((await standing(w, "member"))[0]?.opened, opened);
      assert.equal((await standing(w, "admin"))[0]?.opened, null, "the other part stays closed");
    },

  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a complete copy with a page of its parts altered or lacking, or signed for otherwise, is refused and leaves nothing":
    async (s, env) => {
      const honest = await complete(s, env, "torn");
      const w = await world(s, env, { ...HELD, name: "torn-new" });
      const [first, second] = honest.sources;
      assert.ok(first !== undefined && second !== undefined);
      // What restore notes as it goes is no part of the record, and says nothing of what a page holds.
      const others = () => Object.entries(holding(s)).filter(([name]) => !name.startsWith("head__slice_restore__"));
      const before = others();

      const giver = new Giver(honest, w);
      await giver.begin();
      await giver.parts();
      await giver.pages();
      await giver.files();
      refusedWith(await act(w, checkSourcePage, { ...given(first), body: second.body }), "source_page_altered");
      refusedWith(await act(w, checkSourcePage, given(second)), "page_out_of_order");
      refusedWith(await act(w, checkSourcePage, { ...given(first), part: 9 }), "unlisted");
      assert.deepEqual(await wrote(w, checkSourcePage, given(first)), { had: 1 });
      refusedWith(await act(w, judgeCopy), "copy_incomplete");
      assert.deepEqual(others(), before);

      const findings = (verdict: ExportVerdict) => {
        assert.ok(verdict.verdict === "not_verified");
        return verdict.findings;
      };
      for (const [code, change] of [
        [
          "source_page_missing",
          { entries: (all) => all.filter((one) => !(one.entry === "source_page" && one.part === 1 && one.page === 2)) },
        ],
        [
          "signature_fault",
          { manifest: (manifest) => ({ ...manifest, signed: { ...(manifest.signed as object), reason: "Another." } }) },
        ],
      ] as readonly (readonly [string, Parameters<typeof rewritten>[1]])[]) {
        const copy = rewritten(honest, change);
        const readings = [PROBE_READINGS];
        const asked = { copy: copyOf(copy), readings, expects: null, fingerprint: fingerprintOf(copy) };
        const found = findings(await new Giver(copy, w).checked());
        assert.deepEqual(
          found.listed.map((one) => one.code),
          [code],
        );
        const whole = findings(value(await verifyExport(asked))).listed.filter((one) => one.code !== "table_unread");
        assert.deepEqual(found.listed, whole, "as in a copy checked whole");
        refusedWith(await act(w, writeSourcePage, given(first)), "step_other");
        assert.deepEqual(others(), before);
      }
    },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "a complete copy whose parts hold a table this Civicsmith does not keep is refused and the table named": async (
    s,
    env,
  ) => {
    const copy = await complete(s, env, "later");
    const w = await world(s, env, { name: "later-new" });
    const { misfits } = await looked(w, readCopy, { manifest: textOf(copy) });
    assert.deepEqual(misfits, [{ scope: "corpus", owner: PROBE, table: "giver", why: "table_unknown" }]);
    const args = { manifest: textOf(copy), fingerprint: fingerprintOf(copy), reason: "Moved." };
    refusedWith(await act(w, beginRestoration, args), "copy_misfits");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "a complete copy stopped amid its parts and as it is completed goes on where it stood, and its parts still open":
    async (s, env) => {
      const copy = await complete(s, env, "stopped");
      const clock = testClock();
      const again = (more: Options = {}) => world(s, env, { ...HELD, name: "stopped-new", clock, ...more });
      const { export: id, sources: made } = copy.manifest;
      const of = copy.sources.length;
      const [third] = copy.sources.slice(2);
      assert.ok(made !== undefined && third !== undefined);

      let w = await again();
      let giver = new Giver(copy, w);
      await giver.begin();
      await giver.parts();
      await giver.pages();
      await giver.files();
      for (const page of copy.sources.slice(0, 3)) await wrote(w, checkSourcePage, given(page));
      w = await again();
      giver = new Giver(copy, w);
      assert.deepEqual((await progress(w)).sources, { of, checked: 3, written: 0 });
      await giver.sources(checkSourcePage, 3);
      await giver.judge();

      await giver.pages(writePage);
      for (const page of copy.sources.slice(0, 2)) await wrote(w, writeSourcePage, given(page));
      refusedWith(await act(w, completeRestoration), "copy_incomplete");
      // Stopped once the page was kept, and before that was noted.
      keepPartPage(w.parts, id, made, third.entry, fromBase64(third.body) ?? assert.fail("no page"));
      // Restore reads its clock as it writes that the copy is completed, after it told of the copy.
      w = await again({ restoresBy: { now: () => assert.fail("stopped") } });
      giver = new Giver(copy, w);
      assert.deepEqual((await progress(w)).sources, { of, checked: of, written: 2 });
      await giver.sources(writeSourcePage, 2);
      await assert.rejects(giver.complete(), /stopped/);

      w = await again();
      await new Giver(copy, w).complete();
      assert.deepEqual((await progress(w)).sources, { of, checked: of, written: of });
      assert.equal((await standing(w, "admin")).length, 1);
      await open(w, id, "admin");
      assert.deepEqual(rowsOf(w, GIVER), [{ id: "G-2", name: "Lee", seen_by: "admin" }]);
    },
});
