// Where a project's list leads from what was proposed in analysis and set aside. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { type AskedBy, KINDS } from "../src/aside-kinds.ts";
import type { Answer } from "../src/ops.ts";

type Proposed = Answer<"openAnalysisProposals">;
type Held = Proposed["items"][number];
type Lint = Extract<Held["proposal"], { readonly lint: unknown }>["lint"];

// canon:12mkqr — Suggestions set aside in a project
test("one set aside in analysis leads to the page that takes it up", () => {
  const at = "2026-12-29T10:00:00.000Z" as Held["at"];
  const lint: Lint = {
    calculation: "CALC-1" as Lint["calculation"],
    kind: "range_short",
    sheet: "Totals",
    cell: "D41",
    words: "Row 40 is left out.",
  };
  const held: Held = {
    id: "p1" as Held["id"],
    request: null,
    proposal: { lint },
    by: "assistant" as Held["by"],
    machine: true,
    at,
    aside: { by: "ben" as Held["by"], at, reason: null },
  };
  const given: Proposed = { items: [held], next: null };
  const by: AskedBy = { project: "PROJ-1", isFirst: true, questions: new Map(), turned: [] };
  const shown = KINDS.find(({ id }) => id === "analysis")?.shown({ given, each: [] }, by);
  assert.deepEqual(
    shown?.rows.map(({ to }) => to),
    ["/app/calculation"],
  );
});
