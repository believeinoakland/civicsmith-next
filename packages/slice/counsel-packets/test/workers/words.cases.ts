import assert from "node:assert/strict";
import * as store from "@civicsmith/kernel-store";
import { parseWorkProposalId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { aiIn, TIPS, type Who, type World } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  askForTheories,
  assemblePacket,
  COUNSEL_PACKETS_PACKAGE,
  counselPacketsRebuild,
  expungeFromPackets,
  openTheories,
  packetsExpungedUnderHold,
  proposeTheory,
  readPacket,
  setTheoryAside,
  type TheoryProposal,
} from "../../contract.ts";
import { asking, assembled, holdsOf, LAWYER, next, theory, wrote } from "./saying.ts";
import { packetsOf, world } from "./world.ts";

const EVERY = { request: null, after: null, limit: 50 };
const AI = aiIn(TIPS);
const idOf = (proposal: unknown) => {
  const read = parseWorkProposalId(proposal);
  if (!read.ok) assert.fail("no proposal's id");
  return read.value;
};
/** Has somebody propose a theory about a question, and answers the proposal's id. */
async function proposed(w: World, who: Who, question: string, says: string, over: Partial<TheoryProposal> = {}) {
  const proposal = { project: TIPS, about: [{ question }], says, remedy: null, norms: [], why: "It fits.", ...over };
  return idOf((await w.done(who, proposeTheory, { request: null, proposal })).proposal);
}

export const Cases = casesObject({
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "a theory proposed waits for a member, and is taken into one packet or set aside, for good": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Was the lease published?");
    const about = [{ question }];
    const { request } = await w.done("ann", askForTheories, { project: TIPS, about });
    assert.equal(w.requests.at(-1)?.id, request);
    const listed = async (who: Who) => (await w.done(who, openTheories, EVERY)).map(({ id }) => id);
    const [one, two, third] = [
      await proposed(w, AI, question, "A writ."),
      await proposed(w, AI, question, "A claim in contract."),
      await proposed(w, "bo", question, "A petition."),
    ];
    assert.deepEqual(
      (await w.done("bo", openTheories, EVERY)).map(({ id, machine }) => [id, machine]),
      [
        [one, true],
        [two, true],
        [third, false],
      ],
    );
    // Nobody outside the project learns of one, nor sets it aside.
    assert.deepEqual(await listed("cy"), []);
    assert.equal(await w.refused("cy", setTheoryAside, { proposal: one, reason: null }), "proposal_unknown");

    // open, set aside: aside, and nothing moves it.
    await w.done("ann", setTheoryAside, { proposal: two, reason: "It was tried before." });
    assert.equal(await w.refused("ann", setTheoryAside, { proposal: two, reason: null }), "proposal_unknown");
    const naming = (proposal: string, says: string) => ({
      project: TIPS,
      about,
      theories: [theory(says, { proposal })],
    });
    assert.equal(
      await w.refused("ann", assemblePacket, asking(naming(two, "A claim in contract."))),
      "proposal_unknown",
    );
    // open, taken: taken, and named again by its packet alone.
    const first = await assembled(w, naming(one, "A writ."));
    assert.deepEqual(
      holdsOf(first).theories.map(({ by, machine }) => [by, machine]),
      [["ai-1", true]],
    );
    assert.deepEqual(await listed("ann"), [third]);
    assert.equal(await w.refused("ann", setTheoryAside, { proposal: one, reason: null }), "proposal_unknown");
    assert.equal(await w.refused("ann", assemblePacket, asking(naming(one, "A writ."))), "proposal_unknown");
    const { packet: second } = await w.done("bo", assemblePacket, next(first, { ...naming(one, "A writ, edited.") }));
    assert.deepEqual(
      holdsOf(second).theories.map(({ says, machine }) => [says.words, machine]),
      [["A writ, edited.", true]],
    );
    // Given back with no proposal named, it is still the machine's, and a colleague's stays theirs.
    const again = { about, theories: [theory("A writ, edited."), theory("Bo's own.")] };
    const { packet: colleague } = await w.done("bo", assemblePacket, next(second, again));
    const { packet: last } = await w.done("ann", assemblePacket, next(colleague, again));
    assert.deepEqual(
      holdsOf(last).theories.map(({ by, machine }) => [by, machine]),
      [
        ["ai-1", true],
        ["bo", false],
      ],
    );
    // Of two packets that name one theory at once, one takes it.
    const both = await Promise.all(
      [1, 2].map(() => w.refused("ann", assemblePacket, asking(naming(third, "A petition.")))),
    );
    assert.deepEqual(both.sort(), ["accepted", "proposal_unknown"]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "all that one version's member wrote goes with its act, and of a proposal with it; a hold stops one ground alone":
    async (state, env) => {
      const w = world(state, env);
      const question = await opened(w, "Was the lease published?");
      const SECRET = "Zanzibar";
      const said = wrote(`${SECRET} is named here.`);
      const packet = await assembled(w, {
        ...{ project: TIPS, for: "defense", about: [{ question }], reason: said, brief: said },
        ...{ challenged: [{ statement: said, findings: [] }], counsel: { ...LAWYER, name: SECRET } },
        theories: [theory(said.words, { remedy: said })],
      });
      const { packet: kept } = await w.done("ann", assemblePacket, next(packet, { about: [{ question }] }));
      const proposal = await proposed(w, AI, question, said.words);
      await w.done("ann", setTheoryAside, { proposal, reason: `${SECRET} again.` });
      const what = [{ act: packet.why.act }, { proposal }];
      const confidential = { ground: "confidential" } as const;
      const removing = { what, ground: confidential, reason: "It names somebody." };

      assert.equal(await w.refused("cy", expungeFromPackets, removing), "nothing_there");
      assert.equal(
        await w.refused("ann", expungeFromPackets, { ...removing, reason: "https://a.example/x" }),
        "text_malformed",
      );
      const unlisted = { ground: "lawful_demand", demandKind: "a_whim", demand: "1" } as const;
      assert.equal(
        await w.refused("ann", expungeFromPackets, { ...removing, ground: unlisted }),
        "demand_kind_unlisted",
      );
      assert.equal(await w.refused("ann", expungeFromPackets, removing, { password: null }), "password_required");
      // A hold over the packet stops the whole act, so nothing of either goes.
      w.here.hold = packet.packet;
      assert.equal(await w.refused("ann", expungeFromPackets, removing), "hold_in_place");
      w.here.hold = null;
      assert.equal(await w.refused("ann", expungeFromPackets, removing), "hold_unknown");
      assert.ok(w.keeps(COUNSEL_PACKETS_PACKAGE, SECRET).length > 0);
      w.here.hold = true;
      const unlawful = { ...removing, ground: { ground: "unlawful_to_hold" } } as const;
      await w.done("ann", expungeFromPackets, unlawful);
      assert.deepEqual(w.keeps(COUNSEL_PACKETS_PACKAGE, SECRET), []);
      // Asked again after a stop, it finds nothing left and tells of no second removal.
      await w.done("ann", expungeFromPackets, unlawful);
      const { removed, next: end } = packetsExpungedUnderHold(packetsOf(w), null, 10);
      assert.deepEqual(
        removed.map(({ over, project, ground, by, hold }) => [over, project, ground, by, hold]),
        [
          [packet.packet, TIPS, "unlawful_to_hold", "ann", "in_place"],
          [null, TIPS, "unlawful_to_hold", "ann", "in_place"],
        ],
      );
      assert.deepEqual(packetsExpungedUnderHold(packetsOf(w), end, 10), { removed: [], next: end });

      const { packet: emptied } = await w.done("bo", readPacket, { packet: packet.packet, version: 1 });
      const holds = holdsOf(emptied);
      const gone = { act: packet.why.act, words: null, drafted: null };
      assert.deepEqual(
        [emptied.counsel, emptied.why, holds.brief, holds.challenged[0]?.statement],
        ["expunged", gone, gone, gone],
      );
      assert.deepEqual([holds.theories[0]?.says, holds.theories[0]?.remedy], [gone, gone]);
      assert.equal(
        (await w.done("bo", readPacket, { packet: packet.packet, version: 2 })).packet.why.words,
        kept.why.words,
      );
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back has every packet as it was, and its feed of removals goes on past the last position": async (
    state,
    env,
  ) => {
    let w = world(state, env);
    const question = await opened(w, "Was the lease published?");
    const one = await proposed(w, AI, question, "A writ.");
    const left = await proposed(w, AI, question, "A petition.");
    const about = [{ question }];
    const packet = await assembled(w, { project: TIPS, about, theories: [theory("A writ.", { proposal: one })] });
    const other = await assembled(w, { project: TIPS, about, reason: wrote("Another.") });
    w.here.hold = true;
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeFromPackets, { what: [{ act: other.why.act }], ground, reason: "It may not be held." });
    const before = packetsExpungedUnderHold(packetsOf(w), null, 10);
    const taken = takeCopy(store as never, state, w.store, "ann");
    await state.storage.deleteAll();
    w = world(state, env);
    putBack(store as never, w.store, "ann", taken);
    w.here.hold = true;
    assert.equal(rebuilt(counselPacketsRebuild(packetsOf(w))), 1);
    assert.deepEqual((await w.done("ann", readPacket, { packet: packet.packet, version: 1 })).packet, packet);
    assert.deepEqual(await w.done("ann", openTheories, EVERY), []);
    assert.equal(await w.refused("ann", setTheoryAside, { proposal: left, reason: null }), "proposal_unknown");
    // The theory taken is the packet's own still, though its proposal didn't travel.
    const { packet: later } = await w.done(
      "ann",
      assemblePacket,
      next(packet, { about, theories: [theory("A writ.", { proposal: one })] }),
    );
    assert.equal(holdsOf(later).theories[0]?.machine, true);
    await w.done("ann", expungeFromPackets, { what: [{ act: later.why.act }], ground, reason: "It may not be held." });
    const after = packetsExpungedUnderHold(packetsOf(w), before.next, 10);
    assert.deepEqual(
      after.removed.map(({ over }) => over),
      [packet.packet],
    );
  },
});
