// What an owner is told of an entry on a docket that says otherwise of something that the record bears out again.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { together } from "@civicsmith/ui-shell";
import { project } from "../src/project.ts";
import { entriesUntrue, metSince } from "../src/project-cases.ts";
import type { ProjectView } from "../src/project-seen.ts";
import { AT, drawn, yes } from "./drawn.ts";

const HEAD = "screen.project.entry-untrue";
const shown = (items: readonly object[], position = "owner", next: string | null = null) => {
  const one = {
    ...{ draft: null, case: "CASE-1", readiness: "distributed", editions: 1 },
    ...{ internal: "not_yet_evaluated", external: "not_yet_evaluated" },
  };
  const given = { draftsUnread: false, cases: { items: [one], next: null, withheld: false } };
  return drawn(
    { ...project, draw: (view: ProjectView) => together(metSince(view), entriesUntrue(view)) },
    {
      subject: "PROJ-1",
      readings: {
        standing: yes({
          ...{ project: "PROJ-1", name: "The sewer fund", position, administrator: false },
          ...{ sight: "hidden", active: true },
        }),
        cases: yes({ given, each: [yes({ items, next, untold: [] })] }),
      },
    },
  );
};
const late = (key: string, reads: string, more: object = {}) => ({
  ...{ case: "CASE-1", since: AT, owes: "late", edition: 1, mayBeDisclosed: false, ...more },
  late: { key, of: "one", code: "code", values: {}, since: AT, stated: { says: "It was paid back.", reads } },
});

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
test("an entry that the record no longer bears out is told under a head of its own, and not as something the case doesn't say", () => {
  const untrue = late("one borne_out", "borne_out", { entry: 2 });
  const { says, text } = shown([untrue]);
  assert.ok(says(HEAD) && says("screen.project.entry-untrue-number") && text.includes("/app/docket/CASE-1"));
  assert.ok(!says("screen.project.since") && !says(codeWord("docket-signing", "late")));
  const both = shown([untrue, late("two", "over")]);
  assert.ok(both.says(HEAD) && both.says("screen.project.since"));
  assert.ok(!shown([late("two", "over")]).says(HEAD));
  assert.ok(!shown([untrue], "joined").says(HEAD));
  assert.ok(shown([untrue], "owner", "late").says("screen.project.since-more"), "what comes after them isn't shown");
});
