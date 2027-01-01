// The boxes by which a member says which people a question they take up names: two of one name are told apart beside them.
// It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { type Chosen } from "@civicsmith/ui-apart";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { type ActsView, AT_NO_ACT, nameOf } from "../src/acting.ts";
import { takingUp } from "../src/acts-asked.ts";
import type { Item } from "../src/item.ts";

/** An id or a moment, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
const AT = "2026-10-04T16:12:00.000Z";
const QUESTION: Item = {
  id: as("x-1:a"),
  kind: as("question_surfaced"),
  class: "noticed",
  machineWork: true,
  subject: { kind: "question", id: "INQ-1", title: "Who signed?" },
  instances: [],
  case: null,
  homes: { cases: [], installation: false, unknown: [] },
  summary: { code: "surfaced", values: { words: "Who signed?" } },
  detail: { code: "unjudged", values: {} },
  basis: { rests: [{ kind: "question", id: "INQ-1" }], derivation: null },
  door: null,
  options: [],
  raised: as(AT),
  raisedUnknown: null,
  deadline: null,
  addressed: "all_who_see",
  whose: null,
  setAside: { may: true, projects: [] },
  new: false,
  snoozed: null,
};
type Entity = Chosen["entity"];
const ana = (id: string): Entity => ({
  id: as(id),
  kind: "person",
  label: "Ana Ruiz",
  aliases: [],
  identifiers: [],
  registered: as(AT),
  removed: [],
});
/** Somebody whose name another has too; nothing is asked of who they are today. */
const shared = (id: string): Reading<Chosen> => ({
  is: "read",
  value: { entity: ana(id), others: { is: "read", value: { shared: true, who: null } } },
});

// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("two of one name are told apart once taking the question up was refused for them, and nobody is listed before", () => {
  const says = (of: string | null, each: readonly Reading<Chosen>[], truncated = false) => {
    const persons = ["ENT-1", "ENT-2"].map((id) => ({ person: ana(id).id, label: "Ana Ruiz", publicRole: null }));
    const view: ActsView = {
      liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
      me: null,
      offers: () => true,
      readings: {
        court: { is: "waiting" },
        persons: { is: "read", value: { given: { persons, truncated }, each } },
      },
      memory: { ...AT_NO_ACT, naming: of === null ? null : { of, about: ["ENT-1", "ENT-2"] } },
      remember: () => {},
    };
    const keys: readonly string[] = keysIn(takingUp(view, QUESTION, "INQ-1") ?? assert.fail("nothing is drawn"));
    return [
      "screen.project.names-persons",
      "screen.subject.added-on",
      "screen.apart.others-unread",
      "screen.apart.more-named",
    ].map((key) => keys.filter((one) => one === key).length);
  };
  const of = `take-up-${nameOf(QUESTION)}`;
  assert.deepEqual(says(of, [shared("ENT-1"), shared("ENT-2")]), [1, 2, 0, 0]);
  assert.deepEqual(says(of, [shared("ENT-1"), { is: "unreached" }], true), [1, 1, 1, 1]);
  assert.deepEqual(says(null, [shared("ENT-1"), shared("ENT-2")]), [0, 0, 0, 0]);
});
