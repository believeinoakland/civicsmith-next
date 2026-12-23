import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { type ConnectWay, type ListedPlan, readAiList } from "@civicsmith/slice-ai-accounts";

type Judged = Pick<ListedPlan, "plan" | "provider" | "ways" | "signIn" | "keyDoor" | "unattended"> & {
  readonly account: string;
  readonly untried: readonly ConnectWay[];
  readonly unread: readonly string[];
};
const plans: readonly Judged[] = JSON.parse(readFileSync(new URL("../facts/plans.json", import.meta.url), "utf8"));

// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
test("each plan judged makes, with its name and prices beside it, a plan this release reads whole", () => {
  assert.ok(plans.length > 0);
  const whole = plans.map(({ account, untried: _, unread: __, ...plan }) => ({
    ...plan,
    name: { en: account },
    ...{ kind: "subscription", guide: [], money: "none", freeEachDay: null, trainsOnContent: null, terms: [] },
    standing: { standing: "listed", from: "2026-12-23T00:00:00Z", because: null },
  }));
  const providers = [...new Set(plans.map(({ provider }) => provider))].map((provider) => ({
    ...{ provider, name: { en: provider }, page: "https://example.com/" },
  }));
  const read = readAiList(
    JSON.stringify({
      ...{ format: "civicsmith-ai-list/1", number: 1, issued: "2026-12-23T00:00:00Z", ais: [], results: [] },
      ...{ providers, plans: whole },
    }),
  );
  assert.ok(read.ok, JSON.stringify(read));
  assert.deepEqual(read.value.unread, []);
  assert.deepEqual(read.value.plans, whole);
});

// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
test("an answer that nothing was read for names what was not read, and so does one that rests on some of the words alone", () => {
  const named = plans.filter(({ unread }) => unread.length > 0);
  for (const { plan, unattended, unread } of plans)
    if (unattended.some((one) => one.answer === "not_clear" && one.because === "not_read"))
      assert.ok(unread.length > 0, plan);
  assert.deepEqual([...new Set(named.map(({ provider }) => String(provider)))].sort(), [
    ...["minimax", "moonshot", "opencode", "tabnine", "xiaomi"],
  ]);
});

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
test("a plan with a key for the gateway names the door it is taken at, and a way still to be tried is one of its ways", () => {
  for (const { plan, ways, keyDoor, untried } of plans) {
    assert.equal(ways.includes("key"), keyDoor !== undefined, plan);
    assert.ok(
      untried.every((way) => ways.includes(way)),
      plan,
    );
  }
});
