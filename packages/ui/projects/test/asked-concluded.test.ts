// What was asked in a project and concluded since, where the project lists what it can draw on; and two of one name among
// those at whom an aspiration directs work. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { objective } from "../src/objective.ts";
import { project } from "../src/project.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const PROJECT = "PROJ-1";
const page = (items: readonly object[], next: string | null = null) => ({
  ...{ items, next, withheld: false, sourceWithheld: false },
});
const beside = (given: object, each: readonly Reading<never>[] = []) => yes({ given, each });
const standing = (position: string) =>
  yes({ project: PROJECT, name: "The sewer fund", position, administrator: false, sight: "open", active: true });
const WORK = yes({
  ...{ objective: null, condition: null, changedSinceClosed: false, watched: null, begunFrom: null, withheld: false },
  progress: { state: "cannot_be_computed", why: "no_objective", needs: [], at: AT },
  stage: {
    ...{ stage: "forming", atLeast: null, life: { is: "open" }, withheld: false },
    stages: [{ stage: "forming", reached: true, earnedBy: null, since: null, needs: null }],
  },
  questions: { open: 0, concluded: 0, deferred: 0, dismissed: 0, left: 0 },
  last: { objective: null, condition: null, bar: null },
  work: { open: false, awaited: false, fetches: false, quietSince: null, withheld: false },
});

// canon:37c2ek — A question can serve several projects, each with its own relationship to it
test("a question concluded since it was asked in the project can be drawn on and says so, and a list that was cut says that", () => {
  const concluded = { question: "INQ-2", words: "Since when?", state: "concluded", origin: { from: "member" }, at: AT };
  const DRAWN = { question: "INQ-2", words: "Since when?", state: "open" };
  const shown = (
    next: string | null,
    drawnOn: readonly object[],
    position = "joined",
    drawnNext: string | null = null,
  ) => {
    const { acts, says } = drawn(project, {
      subject: PROJECT,
      readings: {
        ...{ standing: standing(position), work: WORK, drawn: yes(page(drawnOn, drawnNext)) },
        askedHere: yes(page([concluded], next)),
      },
    });
    return [
      says("screen.project.asked-here"),
      says(codeWord("inquiry", "concluded")),
      acts.includes("draw_on_question"),
      says("screen.project.asked-here-more"),
      says("screen.project.asked-here-drawn"),
    ];
  };
  assert.deepEqual(shown(null, []), [true, true, true, false, false]);
  assert.deepEqual(shown(null, [DRAWN]), [false, false, false, false, false]);
  // Nothing of what was read is left to show, and more was asked.
  assert.deepEqual(shown("INQ-2", [DRAWN]), [false, false, false, true, false]);
  // Whoever hasn't joined an open project reads it, and can't draw on it.
  assert.deepEqual(shown(null, [], "uninvited"), [true, true, false, false, false]);
  // More is drawn on than was read, so one listed may be too.
  assert.deepEqual(shown(null, [], "joined", "STANCE-9"), [true, true, true, false, true]);
});

// canon:b2hfhj — There is one entity per person across every role and every source
test("two of one name at whom an aspiration directs work are told apart where they are ticked, or said to be asked about still", () => {
  const ids = ["ENT-3", "ENT-4"];
  const aspiration = {
    ...{ aspiration: "ASP-1", scope: { of: "project", project: PROJECT }, entities: ids, progressions: [] },
    statement: { act: "ASP-1", drafted: null, words: "Open books.", gone: null },
    ...{ state: "held", by: "dev", at: AT, changedAt: AT, retired: null },
  };
  const labels = yes(ids.map((id) => ({ id, label: "Ann Lee", kind: "person" })));
  const chosen = (id: string, shared: boolean) =>
    yes({
      entity: { id, kind: "person", label: "Ann Lee", aliases: [], identifiers: [], registered: AT, removed: [] },
      others: yes({ shared, who: null }),
    });
  const ticking = (aimed: Reading<never>) => {
    const { says } = drawn(objective, {
      subject: PROJECT,
      me: MEMBER,
      memory: { open: "ASP-1" },
      readings: {
        ...{ standing: standing("joined"), work: WORK, drawn: yes(page([])), named: beside({}), flows: beside({}) },
        gaps: beside({ gaps: page([]), progress: "not_met", adopted: null, removed: [] }),
        aspirations: beside({ items: [aspiration], next: null, departures: [] }, [labels]),
        ...{ contacts: yes(page([])), goals: yes(page([])), pursuit: yes({ items: [], next: null, unread: [] }) },
        ...{ noticed: beside({ items: [], next: null, unread: [] }), apart: beside({}), aimed },
      },
    });
    return ["added-on", "who-waiting"].map((key) => says(`screen.subject.${key}`));
  };
  const told = (shared: boolean) =>
    ticking(
      beside(
        {},
        ids.map((id) => chosen(id, shared)),
      ),
    );
  assert.deepEqual(told(true), [true, false]);
  assert.deepEqual(told(false), [false, false]);
  assert.deepEqual(ticking({ is: "waiting" }), [false, true]);
});
