// What an AI says in a theory it proposes: told, taken and removed only by whoever may see all that its run had read, but
// for what a member made theirs; and gone for good once something of that is. Bo sees all that the theories name and not
// all that the run had read; Ann does.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DAY, TIPS, type Who } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  assemblePacket,
  COUNSEL_PACKETS_PACKAGE,
  expungeFromPackets,
  openTheories,
  packetsExpungedUnderHold,
  proposeTheory,
  readPacket,
  setTheoryAside,
} from "../../contract.ts";
import { forgets, runsOf } from "./runs.ts";
import { AI, asking, assembled, proposed, theory } from "./saying.ts";
import { packetsOf, world } from "./world.ts";

const EVERY = { request: null, after: null, limit: 50 };
const CONFIDENTIAL = { ground: { ground: "confidential" }, reason: "It names somebody." } as const;

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "an AI's theory is as none, to list, take, set aside or remove, for whoever may not see all that its run had read":
    async (state, env) => {
      const w = world(state, env);
      const question = await opened(w, "Was the lease published?");
      const first = await proposed(w, AI, question, "Zanzibar owes it.");
      const own = await proposed(w, "bo", question, "A petition.");
      const second = await proposed(w, AI, question, "A writ.", { why: " " });
      const proposal = { project: TIPS, about: [{ question }], says: "A claim.", remedy: null, norms: [], why: " " };
      assert.equal(await w.refused("bo", proposeTheory, { request: null, proposal }), "text_malformed");

      runsOf(w).seesAll = (caller) => caller !== "bo";
      const told = async (who: Who, after: string | null = null) =>
        (await w.done(who, openTheories, { ...EVERY, after })).map(({ id, proposal: { why } }) => [id, why]);
      const [petition, writ] = [
        [own, "It fits."],
        [second, ""],
      ];
      assert.deepEqual([await told("ann"), await told("bo")], [[[first, "It fits."], petition, writ], [petition]]);
      assert.deepEqual([await told("ann", first), await told("bo", first)], [[petition, writ], []]);

      const taking = asking({ project: TIPS, about: [{ question }], theories: [theory("A.", { proposal: first })] });
      const removing = { what: [{ proposal: first }], ...CONFIDENTIAL };
      const tried = async (who: Who) => [
        await w.refused(who, assemblePacket, taking),
        await w.refused(who, setTheoryAside, { proposal: first, reason: null }),
        await w.refused(who, expungeFromPackets, removing),
      ];
      const asNone = ["proposal_unknown", "proposal_unknown", "nothing_there"];
      w.here.hold = true;
      assert.deepEqual(await tried("bo"), asNone);
      assert.equal(await w.refused("ann", expungeFromPackets, removing), "hold_in_place");
      await w.done("ann", setTheoryAside, { proposal: first, reason: "Not that." });
      assert.deepEqual(await w.done("bo", openTheories, { ...EVERY, aside: true }), []);

      // Gone, it answers each of them as before; and it stays a place to read on from for whoever read it.
      w.here.hold = false;
      await w.done("ann", expungeFromPackets, removing);
      assert.deepEqual(w.keeps(COUNSEL_PACKETS_PACKAGE, "Zanzibar"), []);
      await w.done("ann", expungeFromPackets, removing);
      assert.deepEqual(await tried("bo"), asNone);
      assert.deepEqual([await told("ann", first), await told("bo", first)], [[petition, writ], []]);
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a member took as proposed, or left as it was, is theirs; the rest goes with what the run had read": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { norm } = await oneOfEach(w);
    const question = await opened(w, "Was the lease signed?");
    const [same, elsewhere, changed, open] = [
      await proposed(w, AI, question, "A writ.", { why: "The writ fits." }),
      await proposed(w, AI, question, "A petition.", { why: "The petition fits.", norms: [norm] }),
      await proposed(w, AI, question, "A claim.", { why: "The claim fits." }),
      await proposed(w, AI, question, "A suit.", { why: "The suit fits." }),
    ];
    await w.done("ann", setTheoryAside, { proposal: same, reason: "Ann waits." });
    await w.done("bo", setTheoryAside, { proposal: elsewhere, reason: "Bo waits." });
    await w.done("ann", setTheoryAside, { proposal: changed, reason: "Ann waits." });
    const { packet } = await assembled(w, {
      ...{ project: TIPS, about: [{ question }] },
      theories: [
        theory("A writ.", { proposal: same }),
        theory("A petition.", { proposal: elsewhere }),
        theory("A claim in contract.", { proposal: changed }),
      ],
    });
    const read = async (who: Who) => (await w.done(who, readPacket, { packet, version: null })).packet;
    const [annReads, boReads] = [await read("ann"), await read("bo")];

    runsOf(w).seesAll = (caller) => caller !== "bo";
    const told = async (who: Who) =>
      (await w.done(who, openTheories, { ...EVERY, aside: true })).map(({ id, proposal, aside, taken }) => [
        ...[id, proposal.says, proposal.why, aside?.reason, taken?.by],
      ]);
    assert.deepEqual(await told("ann"), [
      [same, "A writ.", "The writ fits.", "Ann waits.", "ann"],
      [elsewhere, "A petition.", "The petition fits.", "Bo waits.", "ann"],
      [changed, "A claim.", "The claim fits.", "Ann waits.", "ann"],
    ]);
    assert.deepEqual(await told("bo"), [
      [same, "A writ.", "The writ fits.", null, "ann"],
      [elsewhere, "A petition.", "", "Bo waits.", "ann"],
    ]);

    w.here.hold = true;
    assert.deepEqual(await forgets(w, at(9e12), "unlawful_to_hold"), { ok: true, value: false });
    const kept = await forgets(w, at(0), "confidential");
    assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
    assert.deepEqual(await forgets(w, at(0), "unlawful_to_hold"), { ok: true, value: true });
    assert.deepEqual(await told("ann"), [
      [same, "A writ.", "The writ fits.", null, "ann"],
      [elsewhere, "A petition.", "", null, "ann"],
    ]);
    assert.deepEqual(await w.done("ann", openTheories, EVERY), []);
    const gone = ["The petition fits.", "The claim fits.", "A suit.", "Ann waits.", "Bo waits."];
    assert.deepEqual(
      gone.filter((words) => w.keeps(COUNSEL_PACKETS_PACKAGE, words).length > 0),
      [],
    );
    assert.deepEqual([await read("ann"), await read("bo")], [annReads, boReads]);
    const { removed, next } = packetsExpungedUnderHold(packetsOf(w), null, 9);
    assert.deepEqual(
      removed.map(({ over, project, by, hold }) => [over, project, by, hold]),
      [same, elsewhere, changed, open].map(() => [null, null, "ann", "in_place"]),
    );
    assert.deepEqual(await forgets(w, at(0), "unlawful_to_hold"), { ok: true, value: false });
    assert.deepEqual(packetsExpungedUnderHold(packetsOf(w), next, 9).removed, []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an AI's own words wait for any hold in the team, and a member's go by their packet, which its proposals leave as it was":
    async (state, env) => {
      const w = world(state, env);
      const question = await opened(w, "Was the lease published?");
      const about = [{ question }];
      const [same, changed, apart] = [
        await proposed(w, AI, question, "The first writ."),
        await proposed(w, AI, question, "The second writ."),
        await proposed(w, AI, question, "The third writ."),
      ];
      await w.done("ann", setTheoryAside, { proposal: changed, reason: null });
      const theories = [
        theory("The first writ.", { proposal: same }),
        theory("Their own writ.", { proposal: changed }),
      ];
      const { why } = await assembled(w, { project: TIPS, about, theories });
      const other = await assembled(w, {
        ...{ project: TIPS, about, theories: [theory("The third writ.", { proposal: apart })] },
      });
      const keeps = (...said: readonly string[]) =>
        said.filter((words) => w.keeps(COUNSEL_PACKETS_PACKAGE, words).length > 0);

      // A hold on neither packet. It keeps an AI's words since no locks are registered in this world: with them these
      // go too, into a locked copy.
      w.here.hold = question;
      const removing = { what: [{ act: why.act }], ...CONFIDENTIAL };
      await w.done("ann", expungeFromPackets, removing);
      const said = ["The first writ.", "The second writ.", "Their own writ."];
      assert.deepEqual(keeps(...said), ["The second writ."]);
      assert.deepEqual(await w.done("ann", openTheories, { ...EVERY, aside: true }), []);
      const naming = (proposal: string) => ({ what: [{ proposal }], ...CONFIDENTIAL });
      assert.equal(await w.refused("ann", expungeFromPackets, naming(changed)), "hold_in_place");
      // Taken as proposed it is the member's, and their packet keeps it though the proposal went.
      await w.done("ann", expungeFromPackets, naming(apart));
      const { packet } = await w.done("ann", readPacket, { packet: other.packet, version: null });
      assert.deepEqual(packet, other);

      w.here.hold = false;
      await w.done("ann", expungeFromPackets, removing);
      assert.deepEqual(keeps(...said), []);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "an AI's words that a hold elsewhere kept, once a member's were expunged, go by themselves after it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await opened(w, "Was the lease published?");
    const said = ["The quagga writ.", "The zanzibar writ."] as const;
    const removing = async (says: string) => {
      const theories = [theory("Their own writ.", { proposal: await proposed(w, AI, question, says) })];
      const { why } = await assembled(w, { project: TIPS, about: [{ question }], theories });
      return { what: [{ act: why.act }], ...CONFIDENTIAL };
    };
    const [first, second] = [await removing(said[0]), await removing(said[1])];
    const kept = () => said.map((words) => w.keeps(COUNSEL_PACKETS_PACKAGE, words).length > 0);
    const placersTold = () =>
      packetsExpungedUnderHold(packetsOf(w), null, 9).removed.map((one) => [one.over, one.ground, one.by, one.hold]);
    const later = async () => {
      w.clock.advance(2 * DAY);
      await w.settle();
    };

    // A hold on neither packet, which keeps them since no locks are registered in this world.
    w.here.hold = question;
    for (const one of [first, second]) await w.done("ann", expungeFromPackets, one);
    await later();
    assert.deepEqual([kept(), placersTold()], [[true, true], []]);
    // On another ground it goes at once, and whoever placed the hold is told.
    await w.done("ann", expungeFromPackets, { ...second, ground: { ground: "unlawful_to_hold" } });
    const told = [[null, "unlawful_to_hold", "ann", "in_place"]];
    assert.deepEqual([kept(), placersTold()], [[true, false], told]);
    w.here.hold = false;
    await later();
    assert.deepEqual([kept(), placersTold()], [[false, false], told]);
  },
});
