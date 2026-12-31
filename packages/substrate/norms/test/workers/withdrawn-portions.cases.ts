// A portion that was entered wrongly is withdrawn: nobody is given its words as the norm's any more, and whether it was in
// force isn't known, but where the whole norm surely wasn't. Its path takes no other words, so nothing that names it comes to
// rest on them; and whoever may not see it is told nothing of all this.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  endOn,
  holdPortion,
  inForce,
  inForceTurns,
  type Norm,
  normChangesSeen,
  normsChangedAfter,
  overridesAt,
  portionOf,
  recordForce,
  versionInForce,
  withdrawFact,
  withdrawnPapers,
  writeOverride,
} from "../../contract.ts";
import {
  act,
  captured,
  event,
  expunged,
  norm,
  on,
  PROJECT_A,
  page,
  readOf,
  refusedWith,
  released,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const REASON = "That is the passage of the next section.";
const at = (path: string) => path as Parameters<typeof portionOf>[3];
const withdrawn = (path: string) => ({ answer: "undetermined", reason: { provisionWithdrawn: path }, version: null });
const ended = { answer: "not_in_force", reason: { excludedBy: "end", boundBy: null }, version: null };

/** A law, or another norm, in force over these days by a document of its own, with the portions given, one to a page. */
async function held(
  w: World,
  citation: string,
  paths: readonly string[],
  { from = "2020-01-01", to = "2025-12-31", kind = "ordinance" } = {},
) {
  const doc = captured(w);
  const n = await norm(
    w,
    { citation, kind, period: { start: on(from, page(doc, 0)), end: on(to, page(doc, 0)) } },
    doc,
  );
  const portions = new Map<string, string>();
  for (const [nth, path] of paths.entries()) {
    const made = await wrote(w, holdPortion, { norm: n.id, path, passage: page(doc, nth + 1), requires: [] });
    portions.set(path, made.id);
  }
  return { n, doc, idOf: (path: string) => portions.get(path) ?? assert.fail("the portion was held") };
}
const says = (w: World, { id }: Norm, path: string, date: string, ctx: CallContext = w.ctx.ann) => {
  const { answer, reason, version } = value(inForce(w.norms, ctx, { norm: id, path: at(path), date }));
  return { answer, reason, version };
};
/** Its answer by itself, whether it had ended, and what had ended it. */
const alone = (w: World, { id }: Norm, path: string, date: string) => {
  const own = value(versionInForce(w.norms, w.ctx.ann, { norm: id, path: at(path), date }));
  const end = value(endOn(w.norms, w.ctx.ann, { norm: id, path: at(path), date, uncounted: new Set() }));
  return [own.answer, own.ended, end];
};

export const Cases = casesObject({
  // canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  "a portion withdrawn is held no more, and whether it was in force isn't known by any read, but where the whole norm wasn't; its force goes with it, and both are told":
    async (s) => {
      const w = await world(s);
      const { n, doc, idOf } = await held(w, "Harbour notice 1", ["5", "6"]);
      const force = { norm: n.id, path: "5", force: "requires", cites: page(doc, 1), detail: null, reason: "Shall." };
      const confirmed = await wrote(w, recordForce, force);
      assert.equal(says(w, n, "5", "2024-05-01").answer, "in_force");

      const done = await wrote(w, withdrawFact, { fact: idOf("5"), reason: REASON });
      assert.deepEqual([done.withdrawn.by, done.withdrawn.reason], [w.ctx.ann.caller, REASON]);
      const read = await readOf(w, n.id);
      assert.deepEqual(
        read.portions.map((one) => [one.path, one.withdrawn]),
        [
          ["5", done.withdrawn],
          ["6", undefined],
        ],
      );
      assert.deepEqual(
        read.forces.map((one) => [one.id, one.withdrawn]),
        [[confirmed.id, done.withdrawn]],
      );
      assert.deepEqual(
        normsChangedAfter(w.norms, null, 500)
          .changes.slice(-2)
          .map((one) => ("fact" in one ? [one.fact, one.is, one.did] : [one.norm])),
        [
          [idOf("5"), "portion", "withdrawn"],
          [confirmed.id, "force", "withdrawn"],
        ],
      );

      assert.deepEqual(says(w, n, "5", "2024-05-01"), withdrawn("5"));
      assert.deepEqual(says(w, n, "5", "2019-12-31").reason, { excludedBy: "start", boundBy: null });
      assert.deepEqual(says(w, n, "5", "2026-01-01"), ended);
      assert.equal(says(w, n, "6", "2024-05-01").answer, "in_force");
      assert.deepEqual(alone(w, n, "5", "2024-05-01"), [withdrawn("5"), "not_known", withdrawn("5")]);
      assert.deepEqual(alone(w, n, "5", "2026-01-01"), [ended, "yes", ended]);
      const { days } = value(inForceTurns(w.norms, w.ctx.ann, { norm: n.id, path: at("5") }));
      assert.deepEqual(days, ["2020-01-01", "2026-01-01"]);

      refusedWith(portionOf(w.norms, w.ctx.ann, n.id, at("5")), "portion_unknown");
      refusedWith(await act(w, recordForce, force), "portion_unknown");
      refusedWith(await act(w, withdrawFact, { fact: idOf("5"), reason: REASON }), "fact_withdrawn");
    },

  // canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
  "the path of one withdrawn takes the same passages again, by which what names it stands as before, and no others; and it stays withdrawn once its own were expunged":
    async (s) => {
      const w = await world(s);
      const { n, doc, idOf } = await held(w, "Harbour notice 2", ["5"]);
      await wrote(w, withdrawFact, { fact: idOf("5"), reason: REASON });
      const same = { norm: n.id, path: "5", passage: page(doc, 1), requires: [] };
      refusedWith(await act(w, holdPortion, { ...same, passage: page(doc, 2) }), "portion_held");
      refusedWith(await act(w, holdPortion, { ...same, requires: [page(doc, 1)] }), "portion_held");
      assert.deepEqual(says(w, n, "5", "2024-05-01"), withdrawn("5"));
      const again = await wrote(w, holdPortion, same);
      assert.equal(says(w, n, "5", "2024-05-01").answer, "in_force");
      assert.equal(value(portionOf(w.norms, w.ctx.ann, n.id, at("5"))).id, again.id);
      assert.deepEqual(
        (await readOf(w, n.id)).portions.map((one) => [one.id, one.withdrawn?.reason]),
        [
          [idOf("5"), REASON],
          [again.id, undefined],
        ],
      );
      refusedWith(await act(w, holdPortion, same), "portion_held");

      const [kept, gone] = [captured(w), captured(w)];
      const law = await norm(w, {
        citation: "Harbour notice 3",
        held: { state: "text", text: [kept, gone].map(whole) },
      });
      const wrong = await wrote(w, holdPortion, { norm: law.id, path: "7", passage: whole(gone), requires: [] });
      await wrote(w, withdrawFact, { fact: wrong.id, reason: REASON });
      const twice = { norm: law.id, path: "8", passage: whole(gone), requires: [] };
      await wrote(w, withdrawFact, { fact: (await wrote(w, holdPortion, twice)).id, reason: REASON });
      await wrote(w, holdPortion, twice);
      const papers = (path: string) => withdrawnPapers(w.norms, w.ctx.ann, law.id, at(path));
      assert.deepEqual([papers("7"), papers("8"), papers("9")], [[gone], null, null]);
      await expunged(w, gone, { ground: "confidential" });
      for (const isCut of [false, true]) {
        if (isCut) await w.fireOnce();
        assert.deepEqual((await readOf(w, law.id)).portions, []);
        assert.deepEqual(says(w, law, "7", "2024-05-01"), withdrawn("7"));
        assert.deepEqual([papers("7"), papers("8")], [[gone], null]);
        refusedWith(
          inForce(w.norms, w.ctx.ann, { norm: law.id, path: at("8"), date: "2024-05-01" }),
          "portion_unknown",
        );
      }
      const other = { norm: law.id, path: "7", passage: whole(kept), requires: [] };
      refusedWith(await act(w, holdPortion, other), "portion_held");
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:8ghvb1 — Undetermined is a first-class answer
  "one that is overridden reads as withdrawn, not as one that stood; and one that overrides leaves it open whether it does":
    async (s) => {
      const w = await world(s);
      const law = await held(w, "Harbour notice 4", ["5", "6"]);
      const order = await held(w, "HSO 4/21", ["1"], { kind: "policy" });
      const until = { event: (await event(w, "2029-01-01")).id };
      const write = async (target: string) =>
        writeOverride(w.layers.policies, w.ctx.ann, {
          ...{ by: { norm: order.n.id, path: at("1") }, target: { norm: law.n.id, path: at(target) }, until },
          ...{ cites: page(order.doc, 1), reason: "The order displaces it for a while." },
        });
      for (const target of ["5", "6"]) value(await write(target));
      const reason = { overriddenBy: { norm: order.n.id, path: "1" } };
      const own = (path: string) =>
        value(overridesAt(w.norms, w.ctx.ann, { norm: law.n.id, path: at(path), date: "2024-05-01" })).map(
          (one) => one.own,
        );
      assert.equal(says(w, law.n, "5", "2024-05-01").answer, "overridden");
      await wrote(w, withdrawFact, { fact: law.idOf("5"), reason: REASON });
      assert.deepEqual(says(w, law.n, "5", "2024-05-01"), withdrawn("5"));
      assert.deepEqual([own("5"), own("6")], [["in_force"], ["in_force"]]);
      refusedWith(await write("5"), "portion_unknown");

      assert.equal(says(w, law.n, "6", "2024-05-01").answer, "overridden");
      await wrote(w, withdrawFact, { fact: order.idOf("1"), reason: REASON });
      assert.deepEqual(says(w, law.n, "6", "2024-05-01"), { answer: "undetermined", reason, version: null });
      assert.deepEqual(own("6"), ["undetermined"]);
    },

  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  "one withdrawn of an earlier version leaves the later as it was, and of the earlier's days is told to whoever asks of that":
    async (s) => {
      const w = await world(s);
      const old = await held(w, "P.E.B.L. § 21", ["7"], { to: "2023-12-31" });
      const next = await held(w, "P.E.B.L. § 21", ["7"], { from: "2024-01-01" });
      await wrote(w, withdrawFact, { fact: old.idOf("7"), reason: REASON });
      for (const { n } of [old, next]) {
        const { answer, version } = says(w, n, "7", "2024-05-01");
        assert.deepEqual([answer, version], ["in_force", next.n.id]);
      }
      assert.deepEqual(says(w, old.n, "7", "2022-05-01"), withdrawn("7"));
      assert.deepEqual(says(w, next.n, "7", "2022-05-01").reason, { noVersionDecides: [old.n.id] });
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever may not see the paper of one that is withdrawn reads all as before, and is told of no change": async (s) => {
    const w = await world(s);
    const [open, hidden] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
    let id = "";
    const n = await released(w, [whole(open), whole(hidden)], {}, async (r) => {
      await wrote(w, holdPortion, { norm: r.id, path: "1", passage: whole(open), requires: [] });
      const portion = { norm: r.id, path: "2", passage: whole(hidden), requires: [] };
      ({ id } = await wrote(w, holdPortion, portion));
    });
    const reads = async () => {
      const asked = { norm: n.id, path: at("2"), date: "2024-05-01" };
      const other = { norm: n.id, path: "2", passage: whole(open), requires: [] };
      return JSON.stringify([
        (await readOf(w, n.id, w.ctx.bo)).portions,
        inForce(w.norms, w.ctx.bo, asked),
        versionInForce(w.norms, w.ctx.bo, asked),
        endOn(w.norms, w.ctx.bo, { ...asked, uncounted: new Set() }),
        inForceTurns(w.norms, w.ctx.bo, asked),
        overridesAt(w.norms, w.ctx.bo, asked),
        await act(w, holdPortion, other, w.ctx.bo),
      ]);
    };
    refusedWith(await act(w, withdrawFact, { fact: id, reason: REASON }, w.ctx.bo), "fact_unknown");
    const before = await reads();
    await wrote(w, withdrawFact, { fact: id, reason: REASON });
    assert.deepEqual(says(w, n, "2", "2024-05-01"), withdrawn("2"));
    assert.equal(await reads(), before);
    const last = normsChangedAfter(w.norms, null, 500).changes.slice(-1);
    const seen = [w.ctx.ann, w.ctx.bo].map((ctx) =>
      normChangesSeen(
        w.norms,
        ctx,
        last.map(({ position }) => position),
      ),
    );
    assert.deepEqual(seen, [["seen"], ["withheld"]]);
    await expunged(w, hidden, { ground: "confidential" });
    const papers = [w.ctx.ann, w.ctx.bo].map((ctx) => withdrawnPapers(w.norms, ctx, n.id, at("2")));
    assert.deepEqual(papers, [[hidden], null]);
    assert.equal(await reads(), before);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the force that goes with a portion is told, with the reason, to nobody who may not see all that the portion names":
    async (s) => {
      const w = await world(s);
      const [open, hidden] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
      const ids: string[] = [];
      const n = await released(w, [whole(open), whole(hidden)], {}, async (r) => {
        const portion = { norm: r.id, path: "3", passage: whole(open), requires: [whole(hidden)] };
        ids.push((await wrote(w, holdPortion, portion)).id);
        const force = { norm: r.id, path: "3", force: "requires", cites: whole(open), detail: null, reason: "Shall." };
        ids.push((await wrote(w, recordForce, force)).id);
      });
      const [fact, force] = ids;
      const told = async (ctx: CallContext) =>
        (await readOf(w, n.id, ctx)).forces.map((one) => [one.id, one.withdrawn?.reason]);
      assert.deepEqual(await told(w.ctx.bo), [[force, undefined]]);
      await wrote(w, withdrawFact, { fact, reason: REASON });
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], [[[force, REASON]], []]);
      refusedWith(await act(w, withdrawFact, { fact: force, reason: REASON }, w.ctx.bo), "fact_unknown");
      const last = normsChangedAfter(w.norms, null, 500).changes.slice(-2);
      const positions = last.map(({ position }) => position);
      const seen = [w.ctx.ann, w.ctx.bo].map((ctx) => normChangesSeen(w.norms, ctx, positions));
      assert.deepEqual(seen, [
        ["seen", "seen"],
        ["withheld", "withheld"],
      ]);
    },
});
