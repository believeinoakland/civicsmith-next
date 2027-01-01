// What a case's other owners are told once one of them withdrew it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world-docket";
import { publish, published } from "@civicsmith/world-docket/cases";
import { type EditionsNamed, withdrawEditions } from "../../contract.ts";
import { preparedAndSigned, told } from "./support.ts";
import { world } from "./world.ts";

const HOUR = 3_600_000;
const REASON = "Its one paper was not what it said.";

export const Cases = casesObject({
  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "every other owner is told who withdrew which editions and why, until a later edition is published": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    w.here.owners.set(TIPS, ["ann", "bo"]);
    const withdraws = async (editions: EditionsNamed) => {
      w.clock.advance(HOUR);
      const asked = { place: "withdrawal", case: of, editions, reason: REASON } as const;
      await w.done("bo", withdrawEditions, await preparedAndSigned(w, asked));
    };
    const news = async (by: "ann" | "bo" | "cy") =>
      (await told(w, by)).filter(({ kind }) => kind.name === "case_withdrawn");
    assert.deepEqual(await news("ann"), []);
    await withdraws(1);
    const [one, ...more] = await news("ann");
    assert.ok(one !== undefined && more.length === 0);
    assert.deepEqual(
      [one.summary.code, one.summary.values.by, one.summary.values.edition, one.detail.code, one.detail.values.reason],
      ["edition_withdrawn", "bo", 1, "withdrawal_reason", REASON],
    );
    assert.deepEqual([one.subject.id, one.addressed], [of, [{ to: "owners", project: TIPS }]]);
    assert.deepEqual(
      one.options.map(({ op, on }) => [op.name, on?.id]),
      [["placings", of]],
    );
    assert.deepEqual([await news("bo"), await news("cy")], [[], []], "neither who signed it, nor one who owns nothing");

    w.clock.advance(HOUR);
    await publish(w, { project: TIPS, findings: [finding] }, of);
    assert.deepEqual(await news("ann"), []);
    await withdraws({ through: 2 });
    const now = await news("ann");
    assert.deepEqual(
      now.map(({ summary }) => [summary.code, summary.values.edition]),
      [["editions_withdrawn", 2]],
    );
  },
});
