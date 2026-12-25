import assert from "node:assert/strict";
import type { LegTarget } from "@civicsmith/slice-basis";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type LegStood, personsHeld, type TargetLimit, targetLimit, targetsSeen } from "../../contract.ts";
import { asked, on } from "./support.ts";
import { DUES, id, TIPS, world } from "./world.ts";

const content = (document: string) => ({ kind: "content", document, address: {} }) as unknown as LegTarget;
const EVENT = "EVT-2026-aaaaaaaaaaaaaaaa";
const OTHER = "EVT-2026-bbbbbbbbbbbbbbbb";
const THIRD = "EVT-2026-cccccccccccccccc";
const connection = (from: string, to: string) =>
  ({
    kind: "derived_connection",
    id: "b".repeat(64),
    relationship: "met_by",
    from,
    to,
    method: "m",
    asOf: "2026-01-01",
  }) as LegTarget;
const stood = (limited: TargetLimit, startedBy: string | null = null): LegStood => ({
  limited,
  startedBy: startedBy === null ? null : id(startedBy),
  cited: null,
  through: [],
  compared: null,
});

export const Cases = casesObject({
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a document is seen by whoever could see it, once it is deleted too, and by nobody once it is purged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [open, limited, cleared] = [await w.document(null), await w.document([TIPS]), await w.document(null)];
    const targets = [open, limited, cleared].map((document) => ({
      target: content(document),
      stood: stood(document === limited ? [TIPS] : null),
    }));
    const [bo, cy] = [await w.as("bo"), await w.as("cy")];
    assert.deepEqual(targetsSeen(w.held, bo, targets), ["seen", "seen", "seen"]);
    assert.deepEqual(targetsSeen(w.held, cy, targets), ["seen", "withheld", "seen"]);
    assert.deepEqual(
      targets.map(({ target }) => targetLimit(w.held, target)),
      [null, [TIPS], null],
    );
    await w.remove(open);
    await w.remove(limited);
    await w.purge(cleared);
    assert.deepEqual(targetsSeen(w.held, bo, targets), ["seen", "seen", "withheld"]);
    assert.deepEqual(targetsSeen(w.held, cy, targets), ["seen", "withheld", "withheld"]);
    assert.equal(targetLimit(w.held, content(cleared)), "purged");
    // One never held, as a purge leaves it in a copy put back.
    assert.deepEqual(targetsSeen(w.held, bo, [{ target: content("INFO-2026-zzzzzzzzzzzzzzzz"), stood: stood(null) }]), [
      "withheld",
    ]);
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "a row that is gone is seen by whom the limit kept with its leg lets see it": async (state, env) => {
    const w = await world(state, env);
    w.rows.set(EVENT, null).set(OTHER, [DUES]);
    const cy = await w.as("cy");
    const bo = await w.as("bo");
    const both = connection(EVENT, OTHER);
    const kept = (limit: TargetLimit) => [{ target: both, stood: stood(limit) }];
    // While both ends are held, what is kept says nothing.
    assert.deepEqual(targetsSeen(w.held, cy, kept([TIPS])), ["seen"]);
    assert.deepEqual(targetsSeen(w.held, bo, kept(null)), ["withheld"]);
    w.rows.clear();
    assert.deepEqual(targetsSeen(w.held, cy, kept([DUES])), ["seen"]);
    assert.deepEqual(targetsSeen(w.held, bo, kept([DUES])), ["withheld"]);
    assert.deepEqual(targetsSeen(w.held, bo, kept("purged")), ["withheld"]);
    assert.deepEqual(targetsSeen(w.held, cy, [{ target: both, stood: null }]), ["withheld"]);
  },

  // canon:wtjztg — The evidence stays shared, with named exceptions
  "a row is limited to the projects each of which sees both ends; where that can't be told, or it is gone, to none":
    async (state, env) => {
      const w = await world(state, env);
      const limit = (from: string, to = from) => targetLimit(w.held, connection(from, to));
      w.rows.set(EVENT, null).set(OTHER, [DUES, TIPS]).set(THIRD, [TIPS]);
      assert.deepEqual([limit(EVENT), limit(EVENT, OTHER), limit(OTHER, THIRD)], [null, [TIPS, DUES], [TIPS]]);
      w.untold.add(EVENT);
      w.rows.delete(OTHER);
      assert.deepEqual([limit(EVENT), limit(OTHER), limit(EVENT, THIRD)], [[], [], []]);
    },

  // canon:rhreac — A line reaches a finding as a derived connection, counted at the weaker of its assertion and its weaker end
  "a question rests on a connection between two entities, which everybody sees and the record holds no edge to": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const ends = [await w.entity("person", "Rosa Park"), await w.entity("office", "Office of the Mayor")] as const;
    const target = connection(...ends);
    const question = asked(w, ann, { legs: [on(target)] });
    assert.deepEqual([question.live.legs[0]?.target, w.edges(question.id)], [target, []]);
    assert.deepEqual(targetsSeen(w.held, ann, [{ target, stood: null }]), ["seen"]);
    assert.equal(targetLimit(w.held, target), null);
  },

  "a thing is withheld with the event that started it, though the call sees its target": async (state, env) => {
    const w = await world(state, env);
    w.rows.set(EVENT, null).set(OTHER, [DUES]);
    const started = [{ target: connection(EVENT, EVENT), stood: stood(null, OTHER) }];
    assert.deepEqual(targetsSeen(w.held, await w.as("cy"), started), ["seen"]);
    assert.deepEqual(targetsSeen(w.held, await w.as("bo"), started), ["withheld"]);
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "a person in no public role is told of, by a name, an id or as a subject; one who holds an office is not": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [jane, omar, lee, mayor] = [
      await w.entity("person", "Jane Q. Smith"),
      await w.entity("person", "Omar Diaz"),
      await w.entity("person", "Lee Wong"),
      await w.entity("person", "Rosa Park"),
    ];
    const [office, college] = [await w.entity("office", "Office of the Mayor"), await w.entity("body", "City College")];
    w.lines.push({ from: mayor, to: office, kind: "line_holds_elected" });
    w.lines.push({ from: lee, to: college, kind: "line_educated_at" });
    const found = personsHeld(w.held, await w.as("bo"), `Did Rosa Park pay jane q smith\u2019s firm, or ${omar}?`, [
      { entity: lee },
      { entity: office },
      { document: "INFO-2026-zzzzzzzzzzzzzzzz" },
    ]);
    assert.equal(found.truncated, false);
    assert.deepEqual(
      new Map(found.persons.map(({ person, publicRole }) => [person as string, publicRole])),
      new Map([
        [jane, false],
        [omar, false],
        [lee, false],
      ]),
    );
  },
});
