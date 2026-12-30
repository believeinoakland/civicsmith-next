// To whom an AI's own words are told in what it proposes of the registers, whose they are once a member took one up, and
// what goes of them once something that its run had read is expunged.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { WorkProposalId, WorkRequestId } from "@civicsmith/kernel-work";
import { registerRead } from "@civicsmith/slice-register-list";
import { removeRow, searchRegisters } from "@civicsmith/slice-registers";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, DAY, DUES, TIPS, value, type Who, type World } from "@civicsmith/world";
import {
  acceptForRegisters,
  askForRegisters,
  declineForRegisters,
  openRegisterProposals,
  proposeForRegisters,
  REGISTER_IMPORTS_PACKAGE,
  type RegisterProposal,
  registerProposalsExpungedUnderHold,
} from "../../contract.ts";
import { runIn, State } from "../../src/state.ts";
import { PROPOSAL } from "../../src/tables.ts";
import { forgets, runsOf } from "./runs.ts";
import { COLUMNS, EVERY, importingOf, listed, listOf, profilesOf, reads, world } from "./world.ts";

/** A register whose rows name a supplier by a number that can be watched, once the assisted part has come. */
function suppliers(w: World) {
  const vendor = { heading: "Supplier", role: { holds: "identifier", is: "registration", space: "vendor" } } as const;
  const read = listed(w, ["Filing ID"], [...COLUMNS, vendor]);
  const [register] = profilesOf(w).registers;
  assert.ok(register);
  const answers = [{ is: "registration" as const, address: "https://records.example.gov/vendor?id={value}" }];
  profilesOf(w).registers = [{ ...register, answers }];
  State.of(importingOf(w)).assistedWaits = false;
  return value(registerRead(listOf(w), read.register));
}
const why = "They gave most.";
const asIs = { uptake: "as_proposed" } as const;
const watching = (register: string, number: string, project: string = TIPS): RegisterProposal => ({
  why,
  propose: "watch",
  register,
  is: "registration",
  value: number,
  project,
});
async function sends(w: World, who: Who, proposal: RegisterProposal, request: WorkRequestId | null = null) {
  const { proposal: id } = await w.done(who, proposeForRegisters, { request, proposal });
  return id ?? assert.fail("nothing is held");
}
const listing = (w: World, who: Who, aside = false, limit = 9) =>
  w.done(who, openRegisterProposals, { request: null, after: null, limit, aside });
/** What stands open, as somebody is told it. */
const open = async (w: World, who: Who) =>
  (await listing(w, who)).items.map(({ id, proposal }) => [id, proposal.why] as const);
/** What was set aside, as somebody is told it: why it was proposed, why it was set aside, and who took it up. */
const apart = async (w: World, who: Who) =>
  (await listing(w, who, true)).items.map(({ id, proposal, aside, taken }) => [
    id,
    proposal.why,
    aside?.reason,
    taken?.by,
  ]);
const now = (w: World): Instant => at(w.clock.now()) as Instant;
const rowOf = (w: World, id: WorkProposalId) =>
  State.of(importingOf(w)).rows(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${id}`)[0];

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a number to watch and what a search is to find are told to whoever may see all that the AI had read": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { register } = suppliers(w);
    const watch = await sends(w, aiIn(TIPS), watching(register, "S-00042"));
    const ask = { want: "search", words: "Who gave the most?", registers: null } as const;
    const { request } = await w.done("bo", askForRegisters, ask);
    const search = { why, propose: "search", registers: null, filter: EVERY } as const;
    const days = { ...search, filter: { ...EVERY, days: { from: "2024-01-05", to: null } } };
    const dated = await sends(w, aiIn(TIPS), days, request);
    const bare = await sends(w, aiIn(TIPS), { ...search, registers: [register] }, request);
    assert.deepEqual(await open(w, "bo"), [
      [bare, why],
      [dated, why],
      [watch, why],
    ]);
    runsOf(w).seesAll = (caller) => caller !== "bo";
    assert.deepEqual([await open(w, "bo"), await open(w, "ann")], [[[bare, ""]], [[watch, why]]]);
    assert.equal((await listing(w, "bo", false, 1)).next, null);
    for (const proposal of [watch, dated])
      assert.deepEqual(
        [
          await w.refused("bo", openRegisterProposals, { request: null, after: proposal, limit: 9 }),
          await w.refused("bo", acceptForRegisters, { proposal, taken: asIs }),
          await w.refused("bo", declineForRegisters, { proposal, reason: null }),
        ],
        ["position_malformed", "proposal_unknown", "proposal_unknown"],
      );
    // An AI may give no reason, and a member gives one.
    const silent = { ...watching(register, "S-00043"), why: "" };
    const wordless = await sends(w, aiIn(TIPS), silent);
    assert.deepEqual((await open(w, "ann"))[0], [wordless, ""]);
    assert.equal(await w.refused("bo", proposeForRegisters, { request: null, proposal: silent }), "reason_malformed");
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a match stands without why it was proposed, which stays the AI's once it is taken up so": async (state, env) => {
    const w = world(state, env);
    const read = suppliers(w);
    await reads(w, read, "Contributor,Amount,Filing ID,Supplier\nAda Lane,100.00,F-1,S-00042\n");
    const { entity } = await w.done("ann", createEntity, { kind: "institution", label: "Lane Supplies", aliases: [] });
    const found = {
      registers: null,
      filter: EVERY,
      standing: false,
      order: "as_filed",
      after: null,
      limit: 1,
    } as const;
    const row = String((await w.done("ann", searchRegisters, found)).items[0]?.row);
    const match = { why, propose: "match", row, heading: "Supplier", entity } as const;
    // The assistant reads no row until its part has come beneath too: a member's proposal is made one of its.
    const proposed = async (says: string) => {
      const id = await sends(w, "bo", match);
      State.of(importingOf(w)).transact(null, (tx) => {
        runIn(
          tx,
          sql`UPDATE ${PROPOSAL} SET machine = 1, by_actor = 'ai-1', content = ${JSON.stringify({ ...match, why: says })} WHERE proposal = ${id}`,
        );
        return { ok: true, value: true } as const;
      });
      return id;
    };
    const from = now(w);
    const id = await proposed(why);
    runsOf(w).seesAll = (caller) => caller === "ann";
    assert.deepEqual([await open(w, "bo"), await open(w, "ann")], [[[id, ""]], [[id, why]]]);
    const reason = "It is another Whistlejack.";
    await w.done("cy", declineForRegisters, { proposal: id, reason });
    const told = async () => [await apart(w, "bo"), await apart(w, "cy"), await apart(w, "ann")];
    assert.deepEqual(await told(), [
      [[id, "", null, undefined]],
      [[id, "", reason, undefined]],
      [[id, why, reason, undefined]],
    ]);
    // Taken up by somebody who isn't told why, neither that nor why it had been set aside is theirs, and both stay kept.
    assert.equal((await w.done("bo", acceptForRegisters, { proposal: id, taken: asIs })).took, "match");
    assert.deepEqual(await told(), [[[id, "", null, "bo"]], [[id, "", reason, "bo"]], [[id, why, reason, "bo"]]]);
    // canon:2fvj3r — Expunging
    assert.deepEqual(
      [await forgets(w, from, "confidential"), await forgets(w, from, "confidential")],
      [true, false].map((went) => ({ ok: true, value: went })),
    );
    assert.deepEqual(await apart(w, "ann"), [[id, "", null, "bo"]]);
    // One with no why says something of its row still, by why it was set aside.
    const silent = await proposed("");
    await w.done("ann", declineForRegisters, { proposal: silent, reason });
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", removeRow, { row, ground, reason: "It may not be held." });
    await w.pass(DAY);
    assert.deepEqual(w.keeps(REGISTER_IMPORTS_PACKAGE, "Whistlejack"), []);
  },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an AI's words go once something it had read is expunged, but not what a member made theirs": async (state, env) => {
    const w = world(state, env);
    const { register } = suppliers(w);
    const from = now(w);
    const sent = (number: string) => sends(w, aiIn(TIPS), watching(register, number));
    const [stands, aside, asProposed, edited, inHand] = [
      await sent("S-00042"),
      await sent("S-00043"),
      await sent("S-00044"),
      await sent("S-00045"),
      await sent("S-00046"),
    ];
    for (const proposal of [aside, asProposed, edited])
      await w.done("ann", declineForRegisters, { proposal, reason: "Not now." });
    await w.done("ann", acceptForRegisters, { proposal: asProposed, taken: asIs });
    const content = watching(register, "S-00099");
    await w.done("ann", acceptForRegisters, { proposal: edited, taken: { uptake: "edited", content } });
    // Somebody has the last in hand just then.
    State.of(importingOf(w)).transact(null, (tx) => {
      runIn(tx, sql`UPDATE ${PROPOSAL} SET claim = 'held', claimed_until = ${from} WHERE proposal = ${inHand}`);
      return { ok: true, value: true } as const;
    });
    w.here.hold = true;
    const kept = await forgets(w, from, "confidential");
    assert.equal(!kept.ok && kept.code, "hold_in_place");
    assert.equal((await apart(w, "ann")).length, 3);
    assert.deepEqual(
      [await forgets(w, from, "unlawful_to_hold"), await forgets(w, from, "unlawful_to_hold")],
      [true, false].map((went) => ({ ok: true, value: went })),
    );
    assert.deepEqual([await open(w, "ann"), await apart(w, "ann")], [[], [[asProposed, why, null, "ann"]]]);
    for (const proposal of [stands, aside, inHand]) {
      const place = { request: null, after: proposal, limit: 9 };
      assert.equal(await w.refused("ann", openRegisterProposals, place), "position_malformed");
      assert.equal(await w.refused("ann", acceptForRegisters, { proposal, taken: asIs }), "proposal_unknown");
    }
    assert.deepEqual(
      [stands, aside, edited, inHand].map((id) => rowOf(w, id)?.content),
      [undefined, "null", "null", "null"],
    );
    // What a member wrote in its place stays, and whoever has one in hand still finds it.
    assert.equal(rowOf(w, inHand)?.claim, "held");
    assert.deepEqual(
      ["S-00099", "S-00045", "Not now."].map((said) => w.keeps(REGISTER_IMPORTS_PACKAGE, said).length),
      [1, 0, 0],
    );
    const { expunged, next } = registerProposalsExpungedUnderHold(importingOf(w), null, 9);
    assert.deepEqual(
      expunged.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
      Array.from({ length: 5 }, () => [null, "unlawful_to_hold", "ann", "in_place"]),
    );
    assert.deepEqual(registerProposalsExpungedUnderHold(importingOf(w), next, 9), { expunged: [], next });
  },

  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "what was asked and proposed for a project goes with it": async (state, env) => {
    const w = world(state, env);
    const { register } = suppliers(w);
    const of = async (project: typeof TIPS) => {
      const { request } = await w.done("ann", askForRegisters, { want: "watches", project });
      return [request, await sends(w, aiIn(project), watching(register, "S-00042", project), request)];
    };
    const [gone, stays] = [await of(TIPS), await of(DUES)];
    await w.purge(TIPS);
    const held = (id: string) => w.keeps(REGISTER_IMPORTS_PACKAGE, id).length > 0;
    assert.deepEqual(
      [gone.map(held), stays.map(held)],
      [
        [false, false],
        [true, true],
      ],
    );
  },
});
