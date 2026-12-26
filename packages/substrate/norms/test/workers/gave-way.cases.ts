// What norms do with what they read in a letter that stays while its file gives way: hidden at once, told to whoever may
// see it, removed once no hold keeps it, and read again in the copy.
import assert from "node:assert/strict";
import { findIn } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  holdPortion,
  inForce,
  isMeasure,
  keptTexts,
  NORMS_PACKAGE,
  type NormId,
  normChangesSeen,
  normsChangedAfter,
  normsExpungedUnderHold,
  recordForce,
  recordKnownThrough,
  relationsOf,
  roleKinds,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  expunged,
  givesWay,
  norm,
  on,
  PROJECT_A,
  page,
  readOf,
  refusedWith,
  released,
  value,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what norms read in a letter whose file gave way is hidden at once, told to who sees it, removed, and read again in the copy":
    async (s) => {
      const w = await world(s);
      const [letter, open] = [captured(w, { restrictedTo: [PROJECT_A] }), captured(w)];
      const [old, other] = [page(letter, 6), page(open, 1)];
      const law = await norm(w, {
        ...{ citation: "Harbour law 1", held: { state: "text", text: [other] } },
        period: { start: on("2031-01-01", other), end: on("2033-01-01", other) },
      });
      const declared = {
        ...{ citation: "Harbour notice 9", basis: { enactment: old }, detail: { lone: old, own: "stays" } },
        copy: { declared: "official", saysOfItself: [old], currentThrough: { date: "2032-02-02", cites: old } },
        period: { start: on("2031-02-02", old), end: on("2032-01-01", other) },
      };
      const [repeals, implementing] = [roleKinds(w.norms).repeals, roleKinds(w.norms).implements];
      if (repeals === undefined || implementing === undefined) assert.fail("the roles are claimed");
      const forced = { path: "2", force: "mandatory", reason: "It says shall.", detail: null };
      const n = await released(w, [other, old], declared, async ({ id }) => {
        await wrote(w, holdPortion, { norm: id, path: "1", passage: other, requires: [] });
        await wrote(w, holdPortion, { norm: id, path: "2", passage: old, requires: [old] });
        await wrote(w, recordForce, { ...forced, norm: id, cites: old });
        await wrote(w, recordKnownThrough, { norm: id, through: "2031-05-05", source: old, reason: "Read that day." });
        const ends = { from: { norm: id, path: null }, to: { norm: law.id, path: null }, reason: "It says so." };
        for (const [layer, kind] of [
          [w.layers.law, repeals],
          [w.layers.policies, implementing],
        ] as const)
          value(
            await writeRelation(layer, w.ctx.ann, {
              ...{ ...ends, kind, cites: old, effective: { date: "2031-06-06" }, detail: null, proposal: null },
            }),
          );
      });
      const outlet = captured(w);
      await norm(w, {
        ...{ kind: "standard", citation: "NFPA 1", detail: { access: "reading_room" } },
        held: { state: "text", text: [page(outlet, 2)] },
      });
      const isKept = () => keptTexts(w.norms)?.(outlet)?.(page(outlet, 8).extent as never);

      const standing = (text: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter(
            (name) =>
              !name.startsWith("_cf") &&
              JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(text),
          );
      const words = ["page 7", "2031-02-02", "2032-02-02", "2031-05-05", "2031-06-06"];
      const file = (id: string, ctx: CallContext = w.ctx.ann) =>
        readFile(w.intake.hold, ctx, id as Id<string>, "norm.json");
      const reads = async (ctx: CallContext = w.ctx.ann, id: NormId = n.id) => ({
        norm: await readOf(w, id, ctx),
        relations: value(
          await act(
            w,
            relationsOf,
            { norm: law.id, set: "referential", side: "both", withdrawn: true, after: null, limit: 10 },
            ctx,
          ),
        ).items.length,
        law: value(inForce(w.norms, ctx, { norm: law.id, path: null, date: "2031-07-01" })),
        found: value(
          findIn(w.reader, ctx, NORMS_PACKAGE.name, {
            ...{ types: null, terms: { op: "term", text: "Harbour", prefix: false }, entities: null, documents: null },
            ...{ fields: [], on: null, order: null, after: null, limit: 10 },
          }),
        ).items.map(({ record }) => record),
        measure: value(isMeasure(w.norms, ctx, id)),
      });
      const [before, hidden] = [await reads(), await reads(w.ctx.bo)];
      assert.deepEqual(
        [before.law.answer, before.norm.norm.removed, hidden.law.answer],
        ["not_in_force", [], "in_force"],
      );
      assert.equal(isKept(), false);

      // Hidden from the act on, though nothing has run.
      w.holds.stands = true;
      await givesWay(w, letter, { ground: "confidential" });
      await givesWay(w, outlet, { ground: "confidential" });
      const gone = await reads();
      const removed = [{ went: "passage", document: letter, on: "2026-12-21" }];
      const { norm: held, portions, forces, knownThrough } = gone.norm;
      assert.deepEqual(
        [held.held, held.copy.saysOfItself, held.copy.currentThrough],
        [{ state: "text", text: [other] }, [], null],
      );
      assert.deepEqual([held.basis, held.detail, held.removed], [null, { lone: null, own: "stays" }, removed]);
      assert.deepEqual(held.period, { start: { stated: false, removed }, end: before.norm.norm.period.end });
      assert.deepEqual([portions.map(({ path }) => path), forces, knownThrough], [["1"], [], []]);
      assert.deepEqual([gone.law.answer, gone.law.removed, gone.relations], ["in_force", removed, 0]);
      assert.deepEqual([gone.found, gone.measure], [before.found, { measure: false, why: "text_not_held" }]);
      assert.deepEqual(await reads(w.ctx.bo), hidden, "nobody else's answer moves, and nothing is told them");
      refusedWith(file(n.id), "file_withheld");
      assert.equal(isKept(), true, "the copy may have the words anywhere");

      // Marked, and kept by the hold: told once.
      const { next } = normsChangedAfter(w.norms, null, 500);
      const told = () => {
        const { changes } = normsChangedAfter(w.norms, next, 500);
        const seen = (ctx: CallContext) =>
          normChangesSeen(
            w.norms,
            ctx,
            changes.map(({ position }) => position),
          ).every((one) => one === "seen");
        return [
          changes.map((one) => [one.did, "is" in one ? one.is : one.norm, one.expunged.join()].join(" ")).sort(),
          seen(w.ctx.ann),
        ];
      };
      await w.fireOnce();
      const lost = [
        `expunged ${n.id} ${letter}`,
        `withdrawn known_through ${letter}`,
        ...Array(2).fill(`withdrawn relation ${letter}`),
      ];
      assert.deepEqual(told(), [lost, true]);
      for (const text of words) assert.notDeepEqual(standing(text), [], text);
      assert.deepEqual(await reads(), gone);

      // What is hidden stands in nobody's way, and what is read in the copy stands, until it gives way in its turn.
      await wrote(w, holdPortion, { norm: n.id, path: "2", passage: other, requires: [] });
      await wrote(w, recordForce, { ...forced, norm: n.id, cites: other });
      const { period, copy, detail } = held;
      const given = { kind: "policy", citation: "Harbour notice 9", restrictedTo: [PROJECT_A], supersedes: n.id };
      const again = await wrote(w, declareNorm, declaration([old], { ...given, period, copy, detail }));
      const third = async (supersedes: string) => {
        const start = on("2031-08-08", page(letter, 7));
        const over = { ...given, supersedes, period: { start, end: on("2032-01-01", other) } };
        return wrote(w, declareNorm, declaration([page(letter, 7)], over));
      };
      assert.deepEqual([again.held, again.removed], [{ state: "text", text: [old] }, []]);
      assert.deepEqual(again.period.start, { stated: false });
      await w.fireOnce();
      assert.deepEqual((await reads(w.ctx.ann, again.id)).norm.norm.held, again.held);

      await givesWay(w, letter, { ground: "confidential" });
      const last = await third(again.id);
      assert.equal((await reads(w.ctx.ann, again.id)).measure.measure, false);
      await w.fireOnce();
      const [changes] = told();
      assert.deepEqual(
        (changes as readonly string[]).filter((one) => !/^(recorded|declared|superseded) /.test(one)),
        lost,
        "what waits is told no second time",
      );

      // Removed once the hold is gone, and read as before.
      const waiting = [await reads(), await reads(w.ctx.ann, again.id)];
      w.holds.stands = false;
      w.clock.advance(86_400_000);
      await w.fireOnce();
      for (const text of words) assert.deepEqual(standing(text), [], text);
      assert.deepEqual([await reads(), await reads(w.ctx.ann, again.id)], waiting);
      assert.equal(value(file(n.id)).text.includes("Harbour notice 9"), true, "written anew, it is given again");
      assert.deepEqual([last.removed, value(file(last.id)).text.includes("page 8")], [[], true]);
      assert.deepEqual((await readOf(w, last.id)).norm.period, last.period);
      assert.deepEqual(normsExpungedUnderHold(w.norms, null, 100).expunged, []);

      // By another ground no hold keeps it, which the package that keeps the holds is told of.
      w.holds.stands = true;
      await givesWay(w, letter, { ground: "unlawful_to_hold" });
      await w.fireOnce();
      assert.deepEqual(standing("page 8"), []);
      const under = normsExpungedUnderHold(w.norms, null, 100).expunged;
      assert.ok(under.some(({ over, hold }) => over === letter && hold === "in_place"));
      w.holds.stands = false;

      // Expunged itself, the letter is seen by nobody, and nothing is told.
      await expunged(w, letter, { ground: "unlawful_to_hold" });
      await w.fireOnce();
      const end = await reads();
      assert.deepEqual([end.norm.norm.removed, end.norm.norm.period.start], [[], { stated: false }]);
      assert.equal(end.law.removed, undefined);
    },
});
