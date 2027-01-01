// Looking again at a determination that stands: which findings it can be rested on is read there too, in its own project.
import assert from "node:assert/strict";
import test from "node:test";
import { namedByPrepared } from "../src/making-seen.ts";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { OPS } from "../src/ops.ts";
import { drawn, whole } from "./drawn.ts";
import { determination, OWN, yes } from "./given.ts";

const address = { subject: "DETR-1", within: null, secret: null };
const LISTS = ["published", "prepared", "imported"] as const;
const asked = (others: string | false | null) =>
  matter.asks(address, { ...matter.memory, others }, null, null, () => 0);

// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
test("once a member says that it is to rest on others, the project's findings and the accepted ones are read, and not before", () => {
  for (const before of [null, false] as const)
    for (const list of LISTS) assert.equal(asked(before)[list], undefined, list);
  const others = asked("PROJ-1");
  for (const list of LISTS) assert.notEqual(others[list], undefined, list);
  const { prepared } = others as unknown as { readonly prepared: object };
  assert.ok(JSON.stringify(prepared).includes(OPS.preparedCases.name) && JSON.stringify(prepared).includes("PROJ-1"));
});

// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
test("the findings of a case that was checked anew can be chosen beside the same ones", () => {
  const items = [{ preparation: "PREP-2", state: { is: "held" }, findings: [{ finding: "INQ-1" }] }];
  const at = (others: string | false) =>
    drawn(matter, {
      subject: "DETR-1",
      memory: { others },
      readings: {
        ...{ own: yes(OWN), court: yes({ tell: false, told: [] }) },
        judged: whole(
          { determination: determination({ standing: { is: "undetermined", because: ["check_void"] } }) },
          namedByJudged([]),
        ),
        ...{ published: yes({ given: { cases: [], next: null }, each: [] }) },
        ...{ imported: yes({ given: { items: [], next: null }, each: [] }) },
        prepared: whole({ items, next: null }, namedByPrepared),
      },
    });
  const chosen = at("PROJ-1");
  assert.ok(chosen.says("screen.matter.checked-unpublished") && chosen.says("screen.matter.which-findings"));
  assert.ok(!at(false).says("screen.matter.which-findings"));
});
