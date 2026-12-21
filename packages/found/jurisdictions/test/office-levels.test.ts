import assert from "node:assert/strict";
import { test } from "node:test";
import { counterpartyLevels, get, lawLevels, validate } from "./support.ts";

const FIRST: any = "oakland-alameda";
const TEST: any = "test-port-ellery";
const hasError: any = (r: any, code: any, path: any) =>
  r.errors.some((e: any) => e.code === code && (path == null || e.path === path));

const withLevel: any = (id: any, level: any, i: any = 0) => {
  const p: any = get(id);
  if (level === undefined) delete p.counterparties[i].level;
  else p.counterparties[i].level = level;
  return validate(p);
};

test("Validate reads counterpartyLevels: a counterparty level is accepted exactly when it is one of them, else level_unknown", () => {
  for (const id of [FIRST, TEST] as any[]) {
    const p = get(id);
    assert.ok(p.counterparties.length, `${id} holds counterparties`);

    for (const level of counterpartyLevels)
      p.counterparties.forEach((c: any, i: any) => {
        const r = withLevel(id, level, i);
        assert.deepEqual(r, { ok: true, errors: [] }, `${id} counterparties[${i}] ${level}`);
      });

    for (const level of [
      "federal",
      "local",
      "regional",
      "national",
      "municipal",
      "State",
      "CITY",
      " city",
      "city ",
      "",
      "state,county",
      null,
      0,
      1,
      true,
      ["city"],
      { level: "city" },
      undefined,
    ] as any[]) {
      const r = withLevel(id, level);
      assert.equal(r.ok, false, `${id} ${JSON.stringify(level)}`);
      assert.ok(hasError(r, "level_unknown", "counterparties[0].level"), `${id} ${JSON.stringify(level)}`);
      assert.deepEqual(
        r.errors.map((e: any) => [e.path, e.code]),
        [["counterparties[0].level", "level_unknown"]],
        `${id} ${JSON.stringify(level)}: that fault only`,
      );
    }
  }

  for (const level of new Set([...counterpartyLevels, ...lawLevels]))
    assert.equal(withLevel(TEST, level).ok, counterpartyLevels.includes(level), level);

  for (const id of [FIRST, TEST] as any[])
    for (const c of get(id).counterparties) assert.ok(counterpartyLevels.includes(c.level), `${id} ${c.role}`);
});

test("An office's level is not a law's level: district is no law level, federal no office level", () => {
  assert.notDeepEqual([...counterpartyLevels], [...lawLevels]);
  assert.ok(!(lawLevels as readonly string[]).includes("district") && counterpartyLevels.includes("district"));
  assert.ok(lawLevels.includes("federal") && !counterpartyLevels.includes("federal"));

  const law = (level: any) => {
    const p = get(TEST);
    p.records_laws[0].level = level;
    return validate(p);
  };
  assert.ok(hasError(law("district"), "level_unknown", "records_laws[0].level"), "district is no law level");
  assert.ok(law("federal").ok, "control: federal is a law level");
  assert.ok(
    hasError(withLevel(TEST, "federal"), "level_unknown", "counterparties[0].level"),
    "federal is no office level",
  );
  assert.ok(withLevel(TEST, "district").ok, "control: district is an office level");
});
