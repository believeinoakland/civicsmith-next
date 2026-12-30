// Letting an administrator in, once a copy is put back and at work, and what every administrator is told of it. Who may be named, and
// the link itself, are `kernel/credentials`'.
import assert from "node:assert/strict";
import type { FirstEntry, ResetSecret } from "@civicsmith/kernel-credentials";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, parseStoreName, purge } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { firstInChoices, letFirstIn, letInNotices, writePage } from "../../contract.ts";
import {
  act,
  emptied,
  fill,
  Giver,
  looked,
  queued,
  refusedWith,
  taken,
  testClock,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const LAPSES = "2026-12-29T09:30:00Z" as Instant;
const REASON = "The founder can't be reached.";

/** What lets an administrator in, over who administers and when each got in as told, noting whom it let in: Fay is the
 *  founder. */
function entry() {
  const told = {
    administrators: ["ann", "bo", "fay"] as unknown as readonly Actor[],
    entered: {} as Record<string, readonly Instant[]>,
  };
  const asked: string[] = [];
  const firstEntry: FirstEntry = {
    choices: () => {
      const may = told.administrators.filter((one) => told.entered[one] === undefined);
      return { founder: may.find((one) => one === "fay") ?? null, others: may.filter((one) => one !== "fay") };
    },
    letIn: (_tx, _ctx, member) => {
      if (!told.administrators.includes(member)) return { ok: false, code: "administrator_absent" };
      asked.push(member);
      return { ok: true, value: { link: `link ${asked.length}` as ResetSecret, lapses: LAPSES } };
    },
    entered: (member) => told.entered[member] ?? [],
  };
  return { told, asked, firstEntry };
}

const name = (w: World, member: string, reason = REASON) => act(w, letFirstIn, { member, reason });

export const Cases = casesObject({
  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  // canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
  "whoever put the copy back names an administrator once it is whole, with a reason, and every administrator is told":
    async (s, env) => {
      const old = await world(s, env, { name: "let-in" });
      await fill(old);
      const copy = await taken(old);
      await emptied(s);
      const { told, asked, firstEntry } = entry();
      const clock = testClock();
      const w = await world(s, env, { name: "let-in-new", clock, firstEntry });
      refusedWith(await act(w, firstInChoices), "restoration_unbegun");
      const giver = new Giver(copy, w);
      await giver.checked();
      refusedWith(await name(w, "ann"), "step_other");
      refusedWith(await act(w, firstInChoices), "step_other");
      await giver.pages(writePage);
      await giver.complete();
      assert.deepEqual(await looked(w, firstInChoices), { founder: "fay", others: ["ann", "bo"] });
      for (const wrong of [
        { member: "ann" },
        { member: 7, reason: REASON },
        { member: "ann", reason: REASON, more: 1 },
      ])
        refusedWith(await act(w, letFirstIn, wrong), "arguments_malformed");
      for (const reason of [" ", "x".repeat(1001)]) refusedWith(await name(w, "ann", reason), "reason_malformed");
      for (const nobody of ["", "mal"]) refusedWith(await name(w, nobody), "administrator_absent");
      assert.deepEqual((await looked(w, letInNotices, {}, "admin")).notices, [], "nobody was named yet");
      assert.deepEqual(await wrote(w, letFirstIn, { member: "ann", reason: REASON }), {
        member: "ann",
        link: "link 1",
        lapses: LAPSES,
      });
      clock.advance(60_000);
      await wrote(w, letFirstIn, { member: "bo", reason: "Ann can't be reached." });
      assert.deepEqual(asked, ["ann", "bo"]);
      const entered = "2026-12-22T09:31:30Z" as Instant;
      told.entered.bo = [entered];
      const each = { export: copy.manifest.export, by: "operator" };
      assert.deepEqual((await looked(w, letInNotices, {}, "admin")).notices, [
        {
          ...each,
          member: "bo",
          at: "2026-12-22T09:31:00.000Z",
          reason: "Ann can't be reached.",
          entered,
        },
        { ...each, member: "ann", at: "2026-12-22T09:30:00.000Z", reason: REASON, entered: null },
      ]);
      refusedWith(await act(w, letInNotices, {}, "member"), "not_an_administrator");
      assert.deepEqual(await looked(w, firstInChoices), { founder: "fay", others: ["ann"] }, "who waits still");
      clock.advance(60_000);
      await wrote(w, letFirstIn, { member: "ann", reason: "She lost the first." });
      const anns = "2026-12-22T09:33:00Z" as Instant;
      told.entered.ann = [anns];
      const instants = async () =>
        (await looked(w, letInNotices, {}, "admin")).notices.map((notice) => [notice.member, notice.entered]);
      assert.deepEqual(
        await instants(),
        [
          ["ann", anns],
          ["bo", entered],
          ["ann", null],
        ],
        "each who got in is still said to have, and only by the naming whose link it was",
      );

      const next = await taken(w);
      await emptied(s);
      const third = await world(s, env, { name: "let-in-third", firstEntry });
      await new Giver(next, third).all();
      const { notices } = await looked(third, letInNotices, {}, "admin");
      assert.deepEqual(
        notices.map(({ member, entered }) => [member, entered]),
        [
          ["ann", null],
          ["bo", null],
          ["ann", null],
        ],
        "a copy of that one tells who was named there",
      );
    },

  // canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
  "in a team at work an administrator is let in too, as often as they need it, and every administrator is told each time":
    async (s, env) => {
      const { told, firstEntry } = entry();
      const clock = testClock();
      const w = await world(s, env, { name: "at-work", clock, firstEntry });
      await wrote(w, letFirstIn, { member: "bo", reason: "He lost his telephone." });
      const [first, second] = ["2026-12-22T09:30:30Z", "2026-12-23T09:31:00Z"] as Instant[] as [Instant, Instant];
      clock.advance(86_400_000);
      await wrote(w, letFirstIn, { member: "bo", reason: "He lost it again." });
      told.entered.bo = [first, second];
      assert.deepEqual(
        (await looked(w, letInNotices, {}, "admin")).notices.map(({ export: id, reason, entered }) => [
          id,
          reason,
          entered,
        ]),
        [
          [null, "He lost it again.", second],
          [null, "He lost his telephone.", first],
        ],
      );
      assert.deepEqual(
        (await queued(w, "admin")).map(({ kind, summary }) => [kind.name, summary.code, summary.values.member]),
        [
          ["first_in_named", "entered", "bo"],
          ["first_in_named", "entered", "bo"],
        ],
      );
    },

  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  // canon:pg8wrt — Every full export is recorded and every administrator is told
  "an administrator's queue shows each naming, and that the one named got in, after a purge too, and the export the copy came from":
    async (s, env) => {
      const old = await world(s, env, { name: "queued" });
      await fill(old);
      const copy = await taken(old);
      await emptied(s);
      const { told, firstEntry } = entry();
      const w = await world(s, env, { name: "queued-new", firstEntry });
      const shown = async () =>
        (await queued(w, "admin")).map(({ kind, summary }) => [kind.name, summary.code, summary.values.member]);
      assert.deepEqual(await shown(), []);
      const giver = new Giver(copy, w);
      await giver.checked();
      await giver.pages(writePage);
      const from = ["export_begun", "reduced_begun", undefined];
      assert.deepEqual(await shown(), [from], "while the copy is put back it answers too");
      await giver.complete();
      assert.deepEqual(await shown(), [from], "nobody is known to have been told of it where it was taken");
      await wrote(w, letFirstIn, { member: "ann", reason: REASON });
      const naming = async () => (await queued(w, "admin")).find(({ kind }) => kind.name === "first_in_named");
      const item = await naming();
      const at = "2026-12-22T09:30:00.000Z";
      const values = { member: "ann", by: "operator", at, reason: REASON, entered: null };
      assert.deepEqual(
        [item?.summary, item?.detail, item?.addressed],
        [{ code: "named", values }, { code: "reason_given", values }, [{ to: "administrators" }]],
      );
      told.entered.ann = ["2026-12-22T09:31:00Z" as Instant];
      const entered = [from, ["first_in_named", "entered", "ann"]];
      assert.deepEqual(await shown(), entered);
      assert.equal((await naming())?.id, item?.id, "it is the same item still");
      value(await purge(w.database, value(parseStoreName("queued-new")), { form: "whole" }));
      assert.deepEqual(await shown(), entered, "a purge of the whole store takes nothing told from the queue");
      assert.deepEqual(await queued(w, "member"), []);
    },
});
