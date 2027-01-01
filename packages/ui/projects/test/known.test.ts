// What an objective is about, chosen among several of one name: what tells each from the others stands beside it.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, together } from "@civicsmith/ui-shell";
import { askKnown, type Known, knownSaid } from "../src/known.ts";
import { choosing, type Found, lookedFor } from "../src/looking.ts";
import { OPS } from "../src/ops.ts";

const AT = "2027-01-01T00:47:00.000Z";
const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
type Held = {
  readonly request: { readonly op: string; readonly args: unknown };
  readonly each: {
    readonly then: (answer: unknown) => readonly Held[];
    readonly through: readonly ((read: unknown) => unknown)[];
  };
};
const held = (ask: unknown): Held => ask as Held;

const fenn = (id: string, label: string, aliases: readonly string[] = []) => ({
  ...{ id, kind: "person", label, aliases, registered: AT, removed: [] },
  identifiers: [{ space: "person", value: `P-${id}`, valid: null, basis: null }],
});
const ALL = [fenn("ENT-1", "Tobias Fenn"), fenn("ENT-2", "T. Fenn", ["tobias  fenn"]), fenn("ENT-3", "Ana Fenn")];
const LANES = [
  {
    ...{ lane: "subjects", searched: true, of: "subjects", looked: "whole", order: { by: "own" }, next: null },
    hits: ALL.map((subject) => ({ key: subject.id, subject, by: subject.label, undetermined: [] })),
  },
];

// canon:b2hfhj — There is one entity per person across every role and every source
test("those found that share a name are each asked after and told by their posts and numbers, and nobody else is", () => {
  const search = held(lookedFor({ for: "about", words: "Fenn" }));
  const asked = search.each.then({ lanes: LANES });
  assert.deepEqual(
    asked.map(({ request: { op, args } }) => [op, args]),
    ["ENT-1", "ENT-2"].map((entity) => [OPS.readEntity.name, { entity }]),
  );

  // Of a person their posts are asked for, each then by the name of what it is in; of anything else none.
  const person = held(askKnown("ENT-1"));
  const [posts] = person.each.then(ALL[0]);
  assert.equal(posts?.request.op, OPS.linesOf.name);
  assert.deepEqual(person.each.then({ ...ALL[0], kind: "contract" }), []);
  const lines = { items: [{ title: "Director", to: { entity: "ENT-9" } }], next: null };
  assert.deepEqual(
    posts?.each.then(lines).map(({ request }) => request.args),
    [{ ids: ["ENT-9"] }],
  );
  const label = { id: "ENT-9", label: "Kettle Lane Signs", kind: "institution" };
  const told = posts?.each.through[0]?.({ given: lines, each: [yes([label])] });
  assert.deepEqual(told, { posts: [{ title: "Director", of: "Kettle Lane Signs" }], more: false });

  const known = (one: object | undefined, held_: unknown) => yes({ is: one, posts: held_ } as Known);
  const found = {
    ...{ lanes: LANES, documents: [], observations: [] },
    known: { "ENT-1": known(ALL[0], yes(told)), "ENT-2": known(ALL[1], { is: "unreached" }) },
  } as unknown as Found;
  const view = choosing({
    ...{ of: "about", label: "screen.objective.about-look", looking: { for: "about", words: "Fenn" } },
    ...{ found: yes(found), already: ["ENT-1", "ENT-2", "ENT-3"], look: () => undefined },
    take: () => {
      throw new Error("all are there already");
    },
  });
  const [keys, text] = [keysIn(view) as readonly string[], JSON.stringify(view)];
  const count = (key: string): number => keys.filter((one) => one === key).length;
  assert.ok(text.includes("Director, Kettle Lane Signs") && text.includes("P-ENT-1") && text.includes("P-ENT-2"));
  assert.ok(!text.includes("P-ENT-3"));
  assert.deepEqual(
    ["posts-recorded", "posts-unread", "added-on"].map((one) => count(`screen.subject.${one}`)),
    [1, 1, 2],
  );
  assert.equal(count("screen.find.kind-subject"), 1);
  const unnamed = known(ALL[0], yes({ posts: [{ title: null, of: null }], more: false }));
  assert.ok((keysIn(together(knownSaid(unnamed))) as readonly string[]).includes("screen.subject.posts-unread"));
  assert.equal(knownSaid({ is: "waiting" }), null);
});
