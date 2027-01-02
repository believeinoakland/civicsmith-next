// A paper of the record's keeper that an office handed to the team, as the page of a matter shows it: what each of two
// members may do there, that neither is offered what isn't theirs, and what a team of one reads instead.
import assert from "node:assert/strict";
import test from "node:test";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, givenTo, whole } from "./drawn.ts";
import { AT, determination, laid, NO_HARM, norm, OWN, question, yes } from "./given.ts";

const PAIR = { project: "PROJ-1", event: "EVT-1", office: "ENT-1", norm: "STD-1", portion: "7.2" };
const SAID = {
  ...{ act: "act-1", by: "dev", at: AT, on: "2026-03-11" },
  from: { act: "act-1", words: "the Town Clerk's office", gone: null, drafted: null },
};
const NOTHING = {
  said: null,
  agreed: null,
  known: null,
  cannotBe: null,
  maySay: false,
  mayAgree: false,
  mayTakeBack: [],
  closed: null,
};
/** Matter on a determination whose question has this certificate. */
const matterOf = (handed: object, memory: object = {}) =>
  drawn(matter, {
    subject: "DETR-1",
    memory,
    readings: {
      own: yes(OWN),
      court: yes({ tell: false, told: [] }),
      judged: whole(
        {
          determination: determination({
            norms: [
              norm("undetermined", {
                answers: [question("not_known", { laid: [laid("L-1", { lays: "keeper", handed })] })],
              }),
            ],
          }),
        },
        namedByJudged([]),
      ),
      harm: yes({ given: NO_HARM, each: [] }),
      // No published edition states anything of it.
      stated: yes({
        given: { determination: determination() },
        each: [yes({ of: "stated", is: { stated: [] } })],
      }),
    },
  });
type Act = { readonly args: (given: object) => object };
const argsOf = (view: unknown, op: string, typed: Readonly<Record<string, string>> = {}): object =>
  givenTo<Act>(view, op).args({ typed: (name: string) => typed[name] ?? "" });

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("the first member says who gave the paper, the second agrees to that very word, and each takes back their own", () => {
  const first = matterOf({ ...NOTHING, maySay: true });
  assert.ok(first.says("screen.matter.handed-unsaid") && first.says("screen.matter.say-handed"));
  const made = { nth: 0, looking: null, place: "question STD-1 7.2 amount", of: PAIR, question: "amount" };
  const { view } = matterOf({ ...NOTHING, maySay: true }, { open: { ...made, does: "handed", document: "INFO-2" } });
  const given = { "handed-from-0": "the Town Clerk's office", "handed-day-0": "2026-03-11" };
  assert.deepEqual(argsOf(view, "say_handed"), { missing: "screen.matter.handed-from-needed" });
  assert.deepEqual(argsOf(view, "say_handed", { ...given, "handed-day-0": "" }), {
    missing: "screen.matter.handed-day-needed",
  });
  assert.deepEqual(argsOf(view, "say_handed", given), {
    ...{ ...PAIR, document: "INFO-2", from: "the Town Clerk's office", on: "2026-03-11" },
  });

  const second = matterOf({ ...NOTHING, said: SAID, mayAgree: true });
  assert.ok(second.says("screen.matter.handed-wanted") && !second.says("screen.matter.say-handed-again"));
  const word = { ...PAIR, document: "INFO-2", word: "act-1" };
  assert.deepEqual(argsOf(second.view, "agree_handed"), word);
  assert.ok(!second.acts.includes("take_back_handed"));
  const own = matterOf({ ...NOTHING, said: SAID, maySay: true, mayTakeBack: ["act-1"] });
  assert.ok(!own.acts.includes("agree_handed") && own.says("screen.matter.say-handed-again"));
  assert.deepEqual(argsOf(own.view, "take_back_handed"), word);
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("where an office is said to have given the paper already, it is shown and the day alone is asked", () => {
  const office = "the Town Clerk's office";
  const made = { nth: 0, looking: null, place: "question STD-1 7.2 amount", of: PAIR, question: "amount" };
  const open = { ...made, does: "handed", document: "INFO-2" };
  const { view, says } = matterOf({ ...NOTHING, known: office, maySay: true }, { open });
  assert.ok(says("screen.matter.handed-known") && !says("screen.matter.handed-from"));
  assert.deepEqual(argsOf(view, "say_handed"), { missing: "screen.matter.handed-day-needed" });
  assert.deepEqual(argsOf(view, "say_handed", { "handed-day-0": "2026-03-11" }), {
    ...{ ...PAIR, document: "INFO-2", from: office, on: "2026-03-11" },
  });
});

// canon:t624x6 — A team of one sees none of the membership apparatus
test("in a team of one, and of a source that isn't named, the page says why nobody can vouch for a paper, and offers nothing", () => {
  const alone = matterOf({ ...NOTHING, closed: "team_of_one" });
  const unnamed = matterOf({ ...NOTHING, closed: "source_unnamed" });
  assert.ok(alone.says("screen.matter.handed-alone") && unnamed.says("screen.matter.handed-unnamed"));
  for (const { acts, says } of [alone, unnamed]) {
    assert.ok(!acts.some((one) => one.endsWith("_handed")));
    assert.ok(!says("screen.matter.say-handed"));
  }
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a word whose day can't be says so beneath it, with the paper's own day where the reader is told that", () => {
  const given = (why: string, day: string | null) => matterOf({ ...NOTHING, said: SAID, cannotBe: { why, day } });
  const [before, kept, after] = [
    given("before_its_day", "2026-03-12"),
    given("before_its_day", null),
    given("after_it_came", null),
  ];
  for (const one of [before, kept]) assert.ok(one.says("screen.matter.handed-before"));
  assert.deepEqual(
    [before, kept, after].map(({ says }) => says("screen.matter.handed-own-day")),
    [true, false, false],
  );
  assert.ok(after.says("screen.matter.handed-after") && !after.says("screen.matter.handed-before"));
  assert.ok(!matterOf({ ...NOTHING, said: SAID }).says("screen.matter.handed-before"));
});
