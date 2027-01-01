import assert from "node:assert/strict";
import { test } from "node:test";
import { exchangeTold, THROUGH_OFFERED } from "@civicsmith/fleet-agent";
import { runTest } from "../container/run.ts";
import { provider } from "./provider.ts";
import { asked, small } from "./world.ts";

// canon:tfved1 — Civicsmith's tests ask an AI through the same exchange as members' runs, and score what comes out at its end
test("each message of a job asked through the exchange is a conversation of its own, under the job's rules and with no tool", async () => {
  const ai = provider("openai-responses");
  const given = { ...asked(ai.form, { parts: ["case_account"], own: small() }), withKey: false };
  const { over } = runTest(
    { asked: given, service: null, sealTo: null },
    {
      send: ai.send,
      now: () => 0,
      pause: async () => undefined,
      limit: () => new AbortController().signal,
      random: () => new Uint8Array(32),
      image: null,
      interrupted: new AbortController().signal,
      broke: (failure) => assert.fail(String(failure)),
      only: ({ form }) => form === "account_editions",
      through: { ...THROUGH_OFFERED, jobs: ["two_editions"] },
    },
  );
  const said = await over;
  assert.ok(said.state === "found");
  const [run, ...others] = said.found.holds?.runs ?? [];
  assert.ok(run !== undefined && others.length === 0);
  assert.ok(run.replies.length > 1, "a reply of no use is asked for again");
  assert.equal(ai.heard.length, run.replies.length);
  for (const { told, said, tools } of ai.heard)
    assert.deepEqual([told, said.length, tools], [exchangeTold("case_account", "two_editions").work, 1, []]);
  assert.equal(new Set(ai.heard.map(({ said }) => said[0])).size, ai.heard.length);
  assert.deepEqual(said.found.measure.parts.case_account?.throughExchange, { of: 1, form: 0, source: 0 });
});
