// Whether a norm, as the whole rule that a body is judged by, stood for it on a day, for whoever measures something against
// it and holds no duty by it; and what must be seen to be told so.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import { recordOutside } from "@civicsmith/substrate-norm-binding";
import { type Norm, roleKinds, writeOverride, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { ruleStands } from "../../contract.ts";
import {
  captured,
  day,
  entity,
  event,
  inForceNorm,
  norm,
  page,
  portion,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

type End = Parameters<typeof writeOverride>[2]["target"];
const pathOf = (path: string) => path as End["path"];
const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

/** A policy in force from the day given through 2030, issued by the office, with portion 2. */
async function policy(w: World, citation: string, office: string, more = {}, from = "2020-01-01"): Promise<Norm> {
  const doc = captured(w);
  const stated = (date: string) => ({ stated: true, date: day(date), cites: page(doc) });
  const held = await norm(w, {
    ...{ citation, kind: "policy", issuer: { entity: office }, held: { state: "text", text: [page(doc)] } },
    ...{ period: { start: stated(from), end: stated("2030-12-31") }, ...more },
  });
  await portion(w, held, "2");
  return held;
}
/** Portion 2 of one policy displaces that of another, until a vote that is far off. */
async function displaces(w: World, by: Norm, target: Norm): Promise<void> {
  const vote = await event(w, "vote", "2030-01-01");
  value(
    await writeOverride(w.policies, w.ctx.ann, {
      by: { norm: by.id, path: pathOf("2") },
      target: { norm: target.id, path: pathOf("2") },
      until: { event: vote.id },
      cites: textOf(by),
      reason: "It displaces the notice for a while.",
    }),
  );
}
const asked = (
  w: World,
  { id }: Norm,
  body: EntityId,
  last = "2026-03-05",
  ctx: CallContext = w.ctx.ann,
  first = last,
) => ruleStands(w.obligations, ctx, { norm: id, body, first, last });

export const Cases = casesObject({
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a rule of which another displaces a part isn't known to stand for whom that one binds, or may, and stands for one that a paper shows outside it, to whoever sees that":
    async (s) => {
      const w = await world(s);
      const [clerk, library] = [await entity(w), await entity(w, "office", "Library")];
      const rule = await policy(w, "Notice 31", clerk);
      const stood = asked(w, rule, clerk);
      assert.deepEqual([stood?.answer.answer, stood?.on], ["in_force", []]);

      const by = await policy(w, "Order 32", clerk);
      await displaces(w, by, rule);
      const doubt = {
        answer: "undetermined",
        reason: { overriddenBy: { norm: by.id, path: "2" } },
        version: null,
      };
      const own = asked(w, rule, clerk);
      assert.deepEqual(own?.answer, doubt);
      for (const one of [by.id, textOf(by).document, textOf(rule).document])
        assert.ok(
          own?.on.some((id) => id === one),
          one,
        );
      assert.deepEqual(asked(w, rule, library)?.answer, doubt, "whether the order binds the library isn't recorded");

      const paper = captured(w, true);
      await wrote(w, recordOutside, {
        ...{ of: { norm: by.id }, body: library, cites: page(paper), from: null, to: null },
        reason: "It says that it doesn't cover the library.",
      });
      const free = asked(w, rule, library);
      assert.equal(free?.answer.answer, "in_force");
      assert.ok(free?.on.some((id) => id === paper));
      assert.deepEqual(asked(w, rule, library, undefined, w.ctx.bo)?.answer, doubt);
    },

  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a rule isn't known to stand from the day a part of it was amended, nor once a later one declared in its place began, nor where that begins on its own first day, nor over a time that began before it":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const amended = await policy(w, "Notice 33", clerk);
      const act = await inForceNorm(w, { citation: "By-law 21" });
      const relation = value(
        await writeRelation(w.laws, w.ctx.ann, {
          kind: roleKinds(w.norms).amends ?? assert.fail("the laws have the role"),
          ...{ from: { norm: act.id, path: null }, to: { norm: amended.id, path: pathOf("2") }, cites: textOf(act) },
          ...{ effective: { date: "2026-01-01" }, detail: null, reason: "As the by-law says.", proposal: null },
        }),
      );
      assert.deepEqual(asked(w, amended, clerk)?.answer.reason, { partChanged: relation.id });
      assert.ok(asked(w, amended, clerk)?.on.some((id) => id === act.id));
      const unchanged = asked(w, amended, clerk, "2025-12-31");
      assert.equal(unchanged?.answer.answer, "in_force");
      assert.ok(
        unchanged?.on.some((id) => id === act.id),
        "whoever isn't told the day of the change reads a doubt",
      );

      const first = await policy(w, "Notice 34", clerk);
      const next = await policy(w, "Notice 34 bis", clerk, { supersedes: first.id }, "2026-01-01");
      const replaced = { answer: "undetermined", reason: { noVersionDecides: [first.id, next.id] }, version: null };
      assert.deepEqual(asked(w, first, clerk)?.answer, replaced);
      const before = asked(w, first, clerk, "2025-12-31");
      assert.equal(before?.answer.answer, "in_force");
      assert.ok(before?.on.some((id) => id === next.id));
      assert.equal(asked(w, next, clerk)?.answer.answer, "in_force");

      const misread = await policy(w, "Notice 35", clerk);
      const anew = await policy(w, "Notice 35", clerk, { supersedes: misread.id });
      assert.deepEqual(asked(w, misread, clerk)?.answer.reason, { noVersionDecides: [misread.id, anew.id] });

      const recent = await policy(w, "Notice 37", clerk, {}, "2026-01-01");
      const over = (first: string) => {
        const read = asked(w, recent, clerk, undefined, undefined, first);
        return [read?.answer.answer, read?.throughout];
      };
      assert.deepEqual(
        [over("2026-01-01"), over("2025-12-31")],
        [
          ["in_force", true],
          ["in_force", false],
        ],
      );

      const kept = await norm(w, { kind: "policy", citation: "Notice 36", issuer: { entity: clerk } }, true);
      assert.equal(asked(w, kept, clerk, undefined, w.ctx.bo), null);
    },
});
