// Naming who gets in first once a copy is put back, and what every administrator is told of it. Who may be named, and
// the link itself, are `kernel/credentials`'.
import assert from "node:assert/strict";
import type { FirstEntry, ResetSecret } from "@civicsmith/kernel-credentials";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { firstInChoices, letFirstIn, letInNotices, writePage } from "../../contract.ts";
import {
  act,
  emptied,
  fill,
  Giver,
  looked,
  refusedWith,
  taken,
  testClock,
  type World,
  world,
  wrote,
} from "./support.ts";

const LAPSES = "2026-12-29T09:30:00Z" as Instant;
const REASON = "The founder has left.";

/** What lets an administrator in, answering as told and noting whom it was asked for. */
function entry() {
  const told = {
    code: null as null | "already_entered" | "administrator_absent" | "founder_first",
    entered: null as null | Instant,
  };
  const asked: string[] = [];
  const firstEntry: FirstEntry = {
    choices: () => ["ann" as Actor],
    letIn: (_tx, _ctx, member) => {
      if (told.code !== null) return { ok: false, code: told.code };
      asked.push(member);
      return { ok: true, value: { link: `link ${asked.length}` as ResetSecret, lapses: LAPSES } };
    },
    entered: () => told.entered,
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
      refusedWith(await name(w, "ann"), "restoration_unbegun");
      refusedWith(await act(w, firstInChoices), "restoration_unbegun");
      const giver = new Giver(copy, w);
      await giver.checked();
      refusedWith(await name(w, "ann"), "step_other");
      refusedWith(await act(w, firstInChoices), "step_other");
      await giver.pages(writePage);
      await giver.complete();
      assert.deepEqual(await looked(w, firstInChoices), { administrators: ["ann"] });
      for (const wrong of [
        { member: "ann" },
        { member: 7, reason: REASON },
        { member: "ann", reason: REASON, more: 1 },
      ])
        refusedWith(await act(w, letFirstIn, wrong), "arguments_malformed");
      for (const reason of [" ", "x".repeat(1001)]) refusedWith(await name(w, "ann", reason), "reason_malformed");
      refusedWith(await name(w, ""), "administrator_absent");
      for (const code of ["already_entered", "administrator_absent", "founder_first"] as const) {
        told.code = code;
        refusedWith(await name(w, "ann"), code);
      }
      told.code = null;
      assert.deepEqual((await looked(w, letInNotices, {}, "admin")).notices, [], "nobody was named yet");
      assert.deepEqual(await wrote(w, letFirstIn, { member: "ann", reason: REASON }), {
        member: "ann",
        link: "link 1",
        lapses: LAPSES,
      });
      clock.advance(60_000);
      await wrote(w, letFirstIn, { member: "bo", reason: "Ann can't be reached." });
      assert.deepEqual(asked, ["ann", "bo"]);
      told.entered = "2026-12-22T09:32:00Z" as Instant;
      const each = { export: copy.manifest.export, by: "operator" };
      assert.deepEqual((await looked(w, letInNotices, {}, "admin")).notices, [
        {
          ...each,
          member: "bo",
          at: "2026-12-22T09:31:00.000Z",
          reason: "Ann can't be reached.",
          entered: told.entered,
        },
        { ...each, member: "ann", at: "2026-12-22T09:30:00.000Z", reason: REASON, entered: null },
      ]);
      refusedWith(await act(w, letInNotices, {}, "member"), "not_an_administrator");

      const next = await taken(w);
      await emptied(s);
      const third = await world(s, env, { name: "let-in-third", firstEntry });
      await new Giver(next, third).all();
      const { notices } = await looked(third, letInNotices, {}, "admin");
      assert.deepEqual(
        notices.map(({ member, entered }) => [member, entered]),
        [
          ["bo", null],
          ["ann", null],
        ],
        "a copy of that one tells who was named there",
      );
    },
});
