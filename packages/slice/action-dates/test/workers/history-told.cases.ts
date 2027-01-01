// Who is told that a date passed, in the action's history and by its item: whoever is kept from what gives the day is told
// nothing of it, and of the day that they read themselves as though there were no other.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import {
  askForDate,
  attest,
  chooseGoverning,
  holdEvent,
  holdEventFound,
  setStatus,
  splitEvent,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { entity } from "@civicsmith/world/substrate-entities";
import { ACTION_DATES_PACKAGE, type ActionAct, actionHistory, markableActions } from "../../contract.ts";
import { cited, passagesOf, promised } from "./passages.ts";
import { datesOf, day, opened, stated, world } from "./world.ts";

type World = ReturnType<typeof world>;
const history = async (w: World, action: string, who: Who, limit = 50): Promise<readonly ActionAct[]> => {
  const all: ActionAct[] = [];
  let after: string | null = null;
  do {
    const page: { readonly items: readonly ActionAct[]; readonly next: string | null } = await w.done(
      who,
      actionHistory,
      { action, after, limit },
    );
    // A page is full, or the last: nothing tells of a line left out.
    assert.ok(page.items.length === limit || page.next === null);
    all.push(...page.items);
    after = page.next;
  } while (after !== null);
  return all;
};
const passed = async (w: World, action: string, who: Who) =>
  (await history(w, action, who)).filter((one) => one.did === "date_passed");
const items = async (w: World, who: Who) =>
  (await w.items(who, ACTION_DATES_PACKAGE)).map(({ id, summary, raised }) => [id, summary.values.day, raised.at]);

/** A date a day before an event that the clerk puts on 26 December, and a paper of one project on the 29th, which governs. */
async function twoDays(w: World) {
  lettersOf(w);
  const action = await opened(w, await entity(w, "office", "Harbour Master"), { project: null, kind: "other" });
  const { id: event } = await w.done("ann", holdEvent, {
    ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
    attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-26") } },
  });
  await w.pass(1000);
  const { clock } = await stated(w, action, {
    basis: { basis: "dependency", precedes: event, lead: 1, why: "The papers are read before it." },
  });
  const letter = (await bring(w, "The board meets on the 29th.", { limitedTo: [TIPS] })).document;
  const passage = cited(letter);
  const date = { passage, kind: "meeting", value: day("2026-12-29"), method: "typed" };
  const { id: datedFact } = await w.done("ann", askForDate, date as never);
  const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
  const attestation = String(attestations.at(-1)?.id);
  await w.done("ann", chooseGoverning, { event, attestation, reason: "The board wrote it later." });
  return { action, event, clock, letter, attestation };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  // canon:tnxf4b — The removal of cited material is never silent
  "who reads an older day is told of that day alone, and whoever saw the paper that gave another keeps the line":
    async (state, env) => {
      const w = world(state, env);
      const { action, clock, letter } = await twoDays(w);
      // The 25th is over and the 28th isn't.
      await w.pass(5 * DAY);
      const own = [`action-date-1:${clock} 2026-12-25`, "2026-12-25", "2026-12-26T04:00:00.000Z"];
      assert.deepEqual([await items(w, "cy"), await passed(w, action, "cy")], [[own], []]);
      assert.deepEqual([await items(w, "ann"), await passed(w, action, "ann")], [[], []]);

      await w.pass(3 * DAY);
      const [line, ...more] = await passed(w, action, "ann");
      assert.deepEqual([line?.on, more], [clock, []]);
      const id = `action-date-1:${clock} 2026-12-28`;
      assert.deepEqual(await items(w, "ann"), [[id, "2026-12-28", line?.at]]);
      assert.deepEqual(await items(w, "cy"), [own]);
      // Nor does a mark on the action tell of it.
      const { changes } = markableActions(datesOf(w));
      const since = (await history(w, action, "cy")).find(({ did }) => did === "date_stated")?.at;
      assert.ok(since !== undefined);
      assert.deepEqual(changes(await w.as("cy"), action, since), []);
      assert.deepEqual(changes(await w.as("ann"), action, since), [{ at: line?.at, what: "parts_changed" }]);
      // Neither a page nor an act's place among the others tells of the line.
      await stated(w, action, { basis: { basis: "window", date: day("2027-01-20") } });
      const all = await history(w, action, "cy", 1);
      assert.deepEqual(
        all.map(({ did }) => did),
        ["date_stated", "date_stated", "started"],
      );
      assert.deepEqual(
        all.slice(0, 2).map(({ act }) => act.split(".")[1]),
        ["00000002", "00000001"],
      );
      assert.deepEqual(
        (await history(w, action, "ann", 1)).map(({ did }) => did),
        ["date_stated", "date_passed", "date_stated", "started"],
      );

      await passageGone(w, letter);
      assert.deepEqual(await passed(w, action, "ann"), [line]);
      assert.deepEqual(await items(w, "ann"), [[id, "2026-12-25", line?.at]]);
      assert.deepEqual([await items(w, "cy"), await passed(w, action, "cy")], [[own], []]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a line stays untold to whoever may not see its paper, though the event is parted from that": async (state, env) => {
    const w = world(state, env);
    const { action, event, attestation } = await twoDays(w);
    await w.pass(8 * DAY);
    const before = await passed(w, action, "ann");
    assert.equal(before.length, 1);
    await w.done("ann", splitEvent, { event, attestations: [attestation], reason: "It is another meeting." });
    assert.deepEqual([await passed(w, action, "ann"), await passed(w, action, "cy")], [before, []]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a hidden paper that states an event's status keeps the line from nobody, unless it put an event on again": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"), { project: null, kind: "other" });
    const passage = cited((await bring(w, "They meet on the 26th.", { limitedTo: [TIPS] })).document);
    const [about, on] = [{ kind: "meeting", status: "scheduled" }, day("2026-12-26")];
    const rest = { where: null, concerns: [], within: null };
    const testimony = { basis: "The clerk said so.", date: on };
    const found = await w.done("ann", holdEventFound, {
      ...{ ...about, ...rest, passage, directness: "direct" },
      date: { passage, kind: "meeting", value: on, method: "read" },
    });
    const { attestations } = await w.done("ann", attest, { event: found.id, attestation: { testimony } });
    const governs = { event: found.id, attestation: String(attestations.at(-1)?.id), reason: "The clerk knows." };
    await w.done("ann", chooseGoverning, governs);

    const again = await w.done("ann", holdEvent, { ...about, ...rest, attestation: { testimony } });
    const off = { testimony: { basis: "The clerk put it off.", date: null } };
    await w.done("ann", setStatus, { event: again.id, status: "postponed", attestation: off });
    const date = { passage, kind: "meeting", value: on, method: "typed" };
    const { id: datedFact } = await w.done("ann", askForDate, date as never);
    const hidden = { datedFact, passage };
    await w.done("ann", setStatus, { event: again.id, status: "scheduled", attestation: hidden });

    const before = async (precedes: string) =>
      (await stated(w, action, { basis: { basis: "dependency", precedes, lead: 1, why: "They are read before it." } }))
        .clock;
    const [first, second] = [await before(found.id), await before(again.id)];
    await w.pass(8 * DAY);
    const told = async (who: Who) => [
      (await passed(w, action, who)).map((one) => String(one.on)).sort(),
      (await items(w, who)).map(([id]) => id).sort(),
    ];
    const both = [first, second].map(String).sort();
    const itemOf = (clock: string) => `action-date-1:${clock} 2026-12-25`;
    assert.deepEqual(await told("ann"), [both, both.map(itemOf)]);
    assert.deepEqual(await told("cy"), [[String(first)], [itemOf(String(first))]]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a line and an item are told of a day that the call reads, and of none that is kept from it": async (state, env) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const action = await opened(w, await entity(w, "office", "Harbour Master"), { project: null, kind: "other" });
    const limited = async (words: string) => (await bring(w, words, { limitedTo: [TIPS] })).document;
    const [document, meeting] = [await limited("The office answers by 24 December."), await limited("They meet.")];
    gives.set(document, true);
    const { id: event } = await w.done("ann", holdEventFound, {
      ...{ kind: "meeting", status: "scheduled", passage: cited(meeting), directness: "direct" },
      ...{ where: null, concerns: [], within: null },
      date: { passage: cited(meeting), kind: "meeting", value: day("2026-12-24"), method: "read" },
    });
    const before = { basis: "dependency", precedes: event, lead: 1, why: "The papers are read before it." } as const;
    const own = (await stated(w, action, { basis: { basis: "window", date: day("2026-12-24") } })).clock;
    const byPassage = (await stated(w, action, promised(document, "2026-12-24"))).clock;
    const byEvent = (await stated(w, action, { basis: before })).clock;
    await w.pass(5 * DAY);
    const told = async (who: Who) => [
      (await passed(w, action, who)).map(({ on }) => String(on)).sort(),
      (await w.items(who, ACTION_DATES_PACKAGE)).flatMap((item) => item.instances.map((one) => String(one.id))).sort(),
    ];
    const [all, some] = [[own, byPassage, byEvent].map(String).sort(), [own, byPassage].map(String).sort()];
    assert.deepEqual(
      [await told("ann"), await told("dee")],
      [
        [all, all],
        [some, some],
      ],
    );

    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "unlawful_to_hold" },
      reason: "A child's name.",
    });
    gives.set(document, null);
    await w.settle();
    assert.deepEqual(
      [await told("ann"), await told("dee")],
      [
        [all, [own, byEvent].map(String).sort()],
        [[String(own)], [String(own)]],
      ],
    );
  },
});
