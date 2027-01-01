// What the list of acts beside rules says of one whose event was withdrawn for the reader, as recorded by mistake.
import assert from "node:assert/strict";
import test from "node:test";
import { together } from "@civicsmith/ui-shell";
import { project } from "../src/project.ts";
import { actsBeside } from "../src/project-beside-rules.ts";
import type { ProjectView } from "../src/project-seen.ts";
import { AT, drawn, yes } from "./drawn.ts";

const says = (withdrawn: boolean) => {
  const one = {
    ...{ determination: "DET-1", project: "PROJ-1", norms: [], standing: { is: "live" }, stirred: [] },
    act: { event: "EVT-1", office: "ENT-1", ...(withdrawn && { withdrawn: true }) },
    ...{ withheld: true, by: "ana", at: AT },
  };
  const { says } = drawn(
    { ...project, draw: (view: ProjectView) => together(actsBeside(view)) },
    { subject: "PROJ-1", readings: { besideRules: yes({ given: { items: [one], next: null }, each: [] }) } },
  );
  return ["screen.matter.event-withdrawn", "screen.projects.some-withheld"].map(says);
};

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
test("the row says that the act's event was withdrawn, in the place of something being withheld", () => {
  assert.deepEqual(
    [says(true), says(false)],
    [
      [true, false],
      [false, true],
    ],
  );
});
