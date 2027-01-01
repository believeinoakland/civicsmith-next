// What an objective is about, chosen among several of one name: what tells each from the others stands beside it, as
// `ui/apart` says it, where one is looked for and where one is chosen.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { choosing, type Found, lookedFor } from "../src/looking.ts";
import { objective } from "../src/objective.ts";
import { AT, drawn, yes } from "./drawn.ts";

type Held = {
  readonly request: { readonly op: string };
  readonly each: { readonly then: (answer: unknown) => readonly Held[] };
};
const fenn = (id: string, label: string, aliases: readonly string[] = [], kind = "person") => ({
  ...{ id, kind, label, aliases, registered: AT, removed: [] },
  identifiers: [{ space: "person", value: `P-${id}`, valid: null, basis: null }],
});
const ALL = [fenn("ENT-1", "Tobias Fenn"), fenn("ENT-2", "T. Fenn", ["tobias  fenn"]), fenn("ENT-3", "Ana Fenn")];
const LANES = [
  {
    ...{ lane: "subjects", searched: true, of: "subjects", looked: "whole", order: { by: "own" }, next: null },
    hits: ALL.map((subject) => ({ key: subject.id, subject, by: subject.label, undetermined: [] })),
  },
];
const KINDS = ["entities.person", "screen.find.kind-subject"];

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:y247nv — `ui/apart`: what tells people of one name apart, for every screen that offers them
test("of those found that share a name it is asked who each is, and told beside them, and of nobody else", () => {
  const search = lookedFor({ for: "about", words: "Fenn" }, () => Date.parse(AT)) as unknown as Held;
  assert.equal(search.each.then({ lanes: LANES }).length, 2);
  assert.deepEqual(search.each.then({ lanes: [{ ...LANES[0], hits: LANES[0]?.hits.slice(1) }] }), []);

  const unread = { is: "unreached" };
  const found = {
    ...{ lanes: LANES, documents: [], observations: [] },
    who: { "ENT-1": unread, "ENT-2": unread },
  } as unknown as Found;
  const view = choosing({
    ...{ of: "about", label: "screen.objective.about-look", looking: { for: "about", words: "Fenn" } },
    ...{ found: yes(found) as Reading<Found>, already: ALL.map(({ id }) => id), look: () => undefined },
    take: () => {
      throw new Error("all are there already");
    },
  });
  const [keys, text] = [keysIn(view) as readonly string[], JSON.stringify(view)];
  const count = (key: string): number => keys.filter((one) => one === key).length;
  assert.ok(text.includes("P-ENT-1") && text.includes("P-ENT-2") && !text.includes("P-ENT-3"));
  assert.deepEqual([count("screen.subject.who-unread"), count("screen.subject.added-on")], [2, 2]);
  assert.deepEqual(KINDS.map(count), [2, 1]);
});

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("one chosen is told apart by whose it is, though the list changed since, and what couldn't be read is said", () => {
  const others = (shared: boolean) => yes({ shared, who: null });
  const chosen = (one: (typeof ALL)[number], shared: boolean) => yes({ entity: one, others: others(shared) });
  const work = {
    ...{ condition: null, progress: { state: "cannot_be_computed", why: "no_condition", needs: [], at: AT } },
    ...{ objective: null, last: { objective: null, condition: null, bar: null }, withheld: false },
  };
  const shown = (about: readonly string[], each: readonly unknown[]) =>
    drawn(objective, {
      subject: "PROJ-1",
      memory: { about },
      readings: {
        standing: yes({ project: "PROJ-1", name: "Fund", position: "owner", administrator: false, active: true }),
        ...{ work: yes(work), apart: yes({ given: work, each }) },
        named: yes({ given: work, each: [yes(ALL.map(({ id, label, kind }) => ({ id, label, kind })))] }),
      },
    });
  const [first, second, third] = ALL.map((one, at) => chosen(one, at < 2));
  const two = shown(["ENT-2", "ENT-3"], [first, second, third]);
  assert.ok(two.text.includes("P-ENT-2") && !two.text.includes("P-ENT-1") && !two.text.includes("P-ENT-3"));
  assert.ok(!two.says("screen.apart.others-unread"));
  assert.ok(shown(["ENT-1"], [{ is: "unreached" }]).says("screen.apart.others-unread"));
});
