// What norms do with what they read in a letter that stays while its file gives way: hidden at once, told to whoever may
// see it, removed once no hold keeps it, and read again in the copy.
import assert from "node:assert/strict";
import { findIn, relationshipsRemoved } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  holdPortion,
  inForce,
  inForceResolver,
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
  versionInForce,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  attestedEvent,
  attestedToo,
  captured,
  declaration,
  event,
  expunged,
  givesWay,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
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
      const walked = (ctx: CallContext) =>
        relationshipsRemoved(w.reader, ctx, NORMS_PACKAGE.name, { node: law.id, kinds: null });
      assert.deepEqual([walked(w.ctx.ann), walked(w.ctx.bo)], [removed, []]);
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
      assert.deepEqual(again.period.start, { stated: false, removed: [] });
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

      // Expunged itself, the letter is told of as gone, with what was read in any file of it, to who could see it alone.
      await expunged(w, letter, { ground: "unlawful_to_hold" });
      const whole = [{ went: "document", document: letter, on: new Date(w.clock.now()).toISOString().slice(0, 10) }];
      const isTold = async () => {
        const [end, copy] = [await reads(), await readOf(w, again.id)];
        assert.deepEqual([end.norm.norm.removed, copy.norm.removed], [whole, whole]);
        assert.deepEqual(end.norm.norm.period.start, { stated: false, removed: whole });
        assert.deepEqual([end.law.answer, end.law.removed], ["in_force", whole]);
        const bos = await reads(w.ctx.bo);
        assert.deepEqual([bos.norm.norm.removed, bos.norm.norm.period.start], [[], { stated: false, removed: [] }]);
        assert.equal(bos.law.removed, undefined);
      };
      await isTold();
      await w.fireOnce();
      await isTold();
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "what bore on whether a norm is in force and went with a letter's old file is told in the answer, wherever it lay":
    async (s) => {
      const w = await world(s);
      const [letter, limited] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
      const day = (date: string, document: string) => on(date, page(document, 1));
      const made = async (from: string, to: unknown, over: Record<string, unknown> = {}) => {
        const own = captured(w);
        return norm(w, { period: { start: day(from, own), end: to }, ...over }, own);
      };
      const until = (date: string) => day(date, captured(w));
      const [ending, hidden] = [
        await attestedEvent(w, letter, "2024-01-01"),
        await attestedEvent(w, limited, "2024-01-01"),
      ];
      const repeals = roleKinds(w.norms).repeals;
      if (repeals === undefined) assert.fail("the role is claimed");

      // Repealed on the day of an event that the letter alone attests, by a norm that cites another document.
      const [repealed, repealing] = [
        await made("2010-01-01", until("2030-01-01"), { citation: "Law 1" }),
        await made("2010-01-01", until("2030-01-01"), { citation: "Law 2" }),
      ];
      const [from, to] = [repealing, repealed].map(({ id }) => ({ norm: id, path: null }));
      const of = { from, to, kind: repeals, reason: "It says so.", detail: null, proposal: null };
      value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          ...of,
          cites: repealing.held.state === "text" ? repealing.held.text[0] : null,
          effective: { event: ending.id },
        } as never),
      );
      // Ending, and resting, by such an event.
      const ended = await made("2010-01-01", { stated: true, event: ending.id }, { citation: "Law 3" });
      const unseen = await made("2010-01-01", { stated: true, event: hidden.id }, { citation: "Law 4" });
      const based = await made("2010-01-01", until("2030-01-01"), {
        ...{ citation: "Law 5", basis: { enactment: { event: ending.id } } },
      });
      // Ending by an event that stays, whose day a testimony doesn't state.
      const undated = await event(w, null);
      await attestedToo(w, undated.id, letter, "2024-01-01");
      const lasting = await made("2010-01-01", { stated: true, event: undated.id }, { citation: "Law 6" });
      // A codifier's copy, past its date, beside a later version whose start the letter states.
      const own = captured(w);
      const copy = {
        ...{ declared: "codifier", saysOfItself: [] },
        currentThrough: { date: "2022-01-01", cites: page(own, 1) },
      };
      const codified = await norm(
        w,
        { copy, period: { start: day("2010-01-01", own), end: day("2030-01-01", own) } },
        own,
      );
      const later = captured(w);
      await norm(w, { period: { start: day("2026-01-01", letter), end: day("2031-01-01", later) } }, later);

      const removed = [{ went: "passage", document: letter, on: "2026-12-21" }];
      const date = "2025-01-01";
      const answers = (ctx: CallContext = w.ctx.ann) =>
        [repealed, ended, unseen, based, lasting].map(({ id }) => {
          const { answer, removed: went } = value(inForce(w.norms, ctx, { norm: id, path: null, date }));
          return [answer, went];
        });
      const alone = () => {
        const { answer } = value(versionInForce(w.norms, w.ctx.ann, { norm: codified.id, date }));
        return [answer.answer, answer.removed];
      };
      const resolved = () => {
        const read = value(
          inForceResolver(w.norms)(w.ctx.ann, repealed.id, { ...on(date, page(letter, 1)).date } as never),
        );
        return [read?.inForce, read?.removed];
      };
      assert.deepEqual(answers(), [
        ...Array(3).fill(["not_in_force", undefined]),
        ["in_force", undefined],
        ["not_in_force", undefined],
      ]);
      assert.deepEqual(
        [alone(), resolved()],
        [
          ["in_force", undefined],
          ["out", []],
        ],
      );
      await givesWay(w, letter, { ground: "unlawful_to_hold" });
      await givesWay(w, limited, { ground: "unlawful_to_hold" });
      const wentLimited = [{ ...removed[0], document: limited }];
      assert.deepEqual(answers(), [
        ["in_force", removed],
        ["undetermined", removed],
        ["undetermined", wentLimited],
        ["in_force", removed],
        ["undetermined", removed],
      ]);
      assert.deepEqual(answers(w.ctx.bo)[2], ["undetermined", undefined], "who never saw the event is told nothing");
      assert.deepEqual(
        [alone(), resolved()],
        [
          ["undetermined", removed],
          ["in", removed],
        ],
      );
      const read = async (id: string) => (await readOf(w, id)).norm;
      assert.deepEqual((await read(repealed.id)).removed, removed);
      assert.deepEqual((await read(repealing.id)).removed, removed);
      assert.deepEqual((await read(ended.id)).period.end, { stated: false, removed });
      assert.deepEqual([(await read(based.id)).basis, (await read(based.id)).removed], [null, removed]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "a portion's answer tells what went of the norm that overrides it, and of the portion in the version in force":
    async (s) => {
      const w = await world(s);
      const [letter, text, later, over] = [captured(w), captured(w), captured(w), captured(w)];
      const spans = (from: string, to: string, by: string, end = by) => ({
        period: { start: on(from, page(by, 1)), end: on(to, page(end, 1)) },
      });
      const first = await norm(w, spans("2010-01-01", "2020-01-01", text), text);
      await portion(w, first, "2");
      const held = { held: { state: "text", text: [page(later, 1), page(letter, 1)] } };
      const second = await norm(w, { ...held, ...spans("2020-01-02", "2030-01-01", later) });
      await wrote(w, holdPortion, { norm: second.id, path: "2", passage: page(letter, 1), requires: [] });
      await wrote(w, holdPortion, { norm: second.id, path: "3", passage: page(later, 1), requires: [] });
      const policy = await norm(
        w,
        { kind: "policy", citation: "Policy 1", ...spans("2010-01-01", "2024-01-01", over, letter) },
        over,
      );
      await portion(w, policy, "1");
      const act = { by: { norm: policy.id, path: "1" }, target: { norm: second.id, path: "3" } };
      value(
        await writeOverride(w.layers.policies, w.ctx.ann, {
          ...{ ...act, until: { revision: true }, cites: page(over, 1), reason: "It says so." },
        } as never),
      );
      const at = (one: NormId, path: string) => {
        const { answer, removed } = value(
          inForce(w.norms, w.ctx.ann, { norm: one, path: path as never, date: "2025-01-01" }),
        );
        return [answer, removed];
      };
      assert.deepEqual([at(first.id, "2"), at(second.id, "3")], Array(2).fill(["in_force", undefined]));
      await givesWay(w, letter, { ground: "unlawful_to_hold" });
      const removed = [{ went: "passage", document: letter, on: "2026-12-21" }];
      assert.deepEqual([at(first.id, "2"), at(second.id, "3")], Array(2).fill(["undetermined", removed]));
    },
});
