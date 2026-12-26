// What a publisher did and said since: each move kept and told once, how the key that signed it stands, and words of
// it that go for good.
import assert from "node:assert/strict";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Material } from "@civicsmith/slice-case-facts";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  ACT,
  type CasesEnv,
  caseOf,
  DREDGED,
  keep,
  LEASE,
  NEXT,
  newKey,
  pack,
  page,
  TEAM,
  type World,
  world,
} from "./world.ts";

const ground = { ground: "confidential" } as const;
const READ = "2026-12-21T10:00:00.000Z" as Instant;
const LATER = "2026-12-22T10:00:00.000Z" as Instant;
const BOX = keep("a box of the clerk's, as it was handed over");

type Listed = NonNullable<C.PageSaid["editions"]>[number];
type Stamps = Listed["standing"]["stamps"];
const listing = (edition: number, document: Sha256Hex, stamps: Stamps = []): Listed => ({
  edition,
  document,
  publishedAt: READ,
  standing: { newest: null, withdrawn: false, deletedBy: null, stamps, withheld: [] },
});
/** What a page of the publisher's says that lists these editions. */
const saying = (editions: C.PageSaid["editions"], over: Partial<C.PageSaid> = {}): C.PageSaid => ({
  identity: { team: { slug: TEAM, displayName: "Harbor Watch" }, domain: null, logo: null, stake: null } as never,
  matterStake: { says: "One of us, Jo Park, rents there", since: READ } as never,
  address: "https://harbor.example.org/",
  readAt: READ,
  editions,
  docketWhole: true,
  ...over,
});
const says = (w: World, imported: C.ImportId, said: C.PageSaid) =>
  w.write((tx) => C.keepSaid(w.writing, tx, imported, said));

const moves = (w: World, edition: C.ImportedEditionId) =>
  C.movesInHand(w.held, edition).map(({ move, stands }) => [move.happened, move.entry, stands]);
const record = (w: World, imported: C.ImportId, move: C.MoveShown) =>
  w.write((tx) => C.recordMove(w.writing, tx, w.ctx, imported, move));

export const Cases = casesObject({
  // canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  "what a publisher did is kept and told once, and a document it deleted leaves the edition standing": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const one = await pack(caseOf(), key);
    const { id, imported } = await w.kept(ACT, one, key);
    w.told.length = 0;
    const signedBy = key.key;
    const deleted: C.MoveShown = {
      happened: "document_deleted",
      entry: 2,
      signedBy,
      editions: { through: 1 },
      material: LEASE,
      ground: "unlawful_to_hold",
      reason: "It named a child.",
    };
    for (const _ of [1, 2]) record(w, imported, deleted);
    assert.deepEqual(
      w.told.map((change) => change.happened === "publisher_moved" && [change.reached, change.takenBack]),
      [[[id], false]],
    );
    const { taken, withdrawn } = w.inHand(id).publisher;
    assert.deepEqual([withdrawn, taken?.deleted.length, taken?.conclusions], [null, 1, "unchanged"]);
    assert.deepEqual(taken?.deleted[0]?.move?.editions, { through: 1 });
    assert.deepEqual(
      [...C.findingsInHand(w.held, id)].flatMap(({ ref, taken: its }) => (its.length > 0 ? [[ref.finding, its]] : [])),
      [[DREDGED, [{ material: LEASE, by: "entry" }]]],
    );
    // One of a document this edition does not state reaches it in nothing.
    record(w, imported, { ...deleted, entry: 3, material: "0".repeat(64) as Sha256Hex });
    assert.deepEqual(moves(w, id), [["document_deleted", 2, true]]);

    // An edition announced and taken back is out no longer, unless its signed text shows it.
    const announced = {
      happened: "new_edition",
      signedBy,
      edition: 2,
      whatChanged: ["We corrected the date of the vote."],
      verifiedBy: "entry",
    } as const;
    record(w, imported, { ...announced, entry: 4 });
    const newer = () => w.inHand(id).publisher.newer;
    assert.deepEqual([newer()?.edition, newer()?.held], [2, false]);
    const takesBack = (entry: number, by: number) =>
      w.write((tx) => C.takeBackMove(w.writing, tx, imported, entry, by));
    takesBack(4, 5);
    const told = w.told.at(-1);
    assert.ok(told?.happened === "publisher_moved" && told.takenBack);
    assert.deepEqual([newer(), moves(w, id).at(-1)], [null, ["new_edition", 4, false]]);
    await w.kept(NEXT, await pack(caseOf({}, one.document), key), key);
    record(w, imported, { ...announced, entry: 6 });
    takesBack(6, 7);
    assert.deepEqual([newer()?.verifiedBy, newer()?.takenBack], ["signed_text", 7]);
    record(w, imported, { ...announced, entry: 8 });
    assert.deepEqual([newer()?.entry, newer()?.takenBack], [8, null]);
    assert.equal(moves(w, id).filter(([happened]) => happened === "new_edition").length, 2);

    record(w, imported, { happened: "withdrawn", entry: 9, signedBy, editions: 1, reason: "We misread it." });
    const change = w.told.at(-1);
    assert.ok(change?.happened === "publisher_moved");
    assert.deepEqual(C.moveNumbered(w.held, change.move), w.inHand(id).publisher.withdrawn);
  },

  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  // canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
  "how the key of a move stands is worked out as it is read, and told of when a page or a check changes it": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const [key, docket] = [await newKey(), await newKey()];
    const { id, imported } = await w.kept(ACT, await pack(caseOf(), key), key);
    record(w, imported, {
      happened: "withdrawn",
      entry: 1,
      signedBy: docket.key,
      editions: 1,
      reason: "We misread it.",
    });
    const stands = () => [C.keyStands(w.held, imported, docket.key), w.inHand(id).publisher.withdrawn?.key];
    const reading = (read: C.KeysRead) => {
      w.told.length = 0;
      w.write((tx) => C.keepKeys(w.writing, tx, imported, read));
      return w.told;
    };
    assert.deepEqual(stands(), ["not_told", "not_told"]);
    const told = [{ imported, by: null, happened: "publisher_read", reached: [id] }];
    assert.deepEqual(reading(page(docket, TEAM, { givenBy: "case" })), told);
    assert.deepEqual(stands(), ["address_of_the_case", "address_of_the_case"]);
    assert.deepEqual(reading(page(docket, TEAM)), told);
    assert.deepEqual(stands(), ["listed", "listed"]);
    // Another team's page, or only another time of reading, changes nothing.
    assert.deepEqual(reading(page(key, "somebody-else")), []);
    assert.deepEqual(reading(page(docket, TEAM, { readAt: READ })), []);
    assert.deepEqual(reading(page(docket, TEAM, { readAt: READ, keys: [{ key: docket.key, revoked: true }] })), told);
    assert.deepEqual(stands(), ["revoked", "revoked"]);
    assert.deepEqual(reading(page(key, TEAM, { readAt: READ })), told);
    assert.deepEqual([stands()[0], [...C.casesInHand(w.held, { imported })][0]?.keyUnlisted], ["not_listed", true]);

    // The key of an edition shown to be the team's is known by that alone, once a check has shown it.
    record(w, imported, { happened: "withdrawn", entry: 2, signedBy: key.key, editions: 1, reason: "We misread it." });
    w.told.length = 0;
    await w.settled();
    assert.equal(C.keyStands(w.held, imported, key.key), "of_an_edition");
    assert.deepEqual(
      w.told.map(({ happened }) => happened),
      ["publisher_read", "checked"],
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "the words of an entry go, whether or not it was read, and no page or entry brings them back": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const one = await pack(caseOf(), key);
    const { id, imported } = await w.kept(ACT, one, key);
    const asked = [{ at: READ, is: "withdrawn", entry: 1, reason: "Jo Park asked us to." }] as const;
    const said = saying([listing(1, one.manifest.document, asked)]);
    const sayAgain = () => says(w, imported, said);
    sayAgain();
    const forget = (entry = 1, over: Partial<{ ground: { readonly ground: "court_order"; order: string } }> = {}) =>
      w.removes((tx, hold) => C.forgetMove(w.writing, tx, imported, entry, over.ground ?? ground, w.ctx.caller, hold));
    w.here.hold = true;
    assert.equal(await forget(), "hold_in_place");
    w.here.hold = null;
    assert.equal(await forget(), "hold_unknown");
    w.here.hold = false;
    assert.equal(await forget(1, { ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    assert.equal(w.inHand(id).publisher.listed?.reason, "Jo Park asked us to.");
    assert.equal(await forget(2), "nothing_said");
    assert.equal(await forget(), null);
    const at = w.ctx.caller;
    const listed = () => w.inHand(id).publisher.listed?.reason;
    const now = listed();
    assert.ok(typeof now === "object" && now.expungedBy === at && now.ground === "confidential");
    sayAgain();
    assert.deepEqual(listed(), now);
    record(w, imported, {
      happened: "withdrawn",
      entry: 1,
      signedBy: key.key,
      editions: 1,
      reason: "Jo Park asked us to.",
    });
    assert.deepEqual(w.inHand(id).publisher.withdrawn?.reason, now);
    assert.equal(await forget(), "nothing_said");

    const self = () => w.removes((tx, hold) => C.forgetSaid(w.writing, tx, imported, ground, w.ctx.caller, hold));
    const page = () => C.editionPage(w.held, id).says;
    assert.deepEqual(page()?.matterStake, said.matterStake);
    assert.deepEqual([await self(), await self()], [null, "nothing_said"]);
    const gone = { expungedBy: at, at: now.at, ground: "confidential" };
    for (const _ of ["before the page is read again", "after"]) {
      assert.deepEqual([page()?.identity, page()?.matterStake], [gone, gone]);
      sayAgain();
    }
  },

  // canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  "a deletion says nothing of an edition made without the document, nor of what else its archive held": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const materials = caseOf().materials.map(
      (its) => ({ ...its, travels: { as: "whole", container: BOX } }) as Material,
    );
    const one = await pack(caseOf({ materials }), key);
    const { id, imported } = await w.kept(ACT, one, key);
    const why = { ground: "unlawful_to_hold", reason: "It named a child." } as const;
    const stamp = (material: Sha256Hex) => ({ at: READ, is: "document_deleted", entry: 2, material, ...why }) as const;
    const without = "a".repeat(64) as Sha256Hex;
    const { document } = one.manifest;
    says(w, imported, saying([listing(1, document, [stamp(LEASE), stamp(BOX)]), listing(2, without)]));
    const taken = () => [...C.findingsInHand(w.held, id)].flatMap((its) => its.taken);
    assert.deepEqual([taken(), w.inHand(id).publisher.taken?.next], [[{ material: LEASE, by: "listing" }], 2]);
    // Its entry reaches "through" the newest edition, whichever of them carried the document.
    const its = { entry: 2, signedBy: key.key, editions: { through: 2 }, material: LEASE, ...why } as const;
    record(w, imported, { happened: "document_deleted", ...its });
    assert.deepEqual([taken(), w.inHand(id).publisher.taken?.next], [[{ material: LEASE, by: "entry" }], 2]);
  },

  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what an entry taken back said is never told as what a later one says": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const key = await newKey();
    const one = await pack(caseOf(), key);
    const { id, imported } = await w.kept(ACT, one, key);
    const announce = (entry: number, whatChanged: string) => {
      const its = { edition: 2, whatChanged: [whatChanged], verifiedBy: "entry", signedBy: key.key } as const;
      record(w, imported, { happened: "new_edition", entry, ...its });
    };
    const takesBack = (entry: number, by: number) =>
      w.write((tx) => C.takeBackMove(w.writing, tx, imported, entry, by));
    const newer = () => {
      const its = w.inHand(id).publisher.newer;
      return [its?.entry, its?.whatChanged];
    };
    const forget = (entry: number) =>
      w.removes((tx, hold) => C.forgetMove(w.writing, tx, imported, entry, ground, w.ctx.caller, hold));
    announce(4, "Jo Park asked us to.");
    await w.kept(NEXT, await pack(caseOf({}, one.document), key), key);
    takesBack(4, 5);
    announce(6, "We corrected it.");
    assert.deepEqual([newer(), await forget(4)], [[6, ["We corrected it."]], "nothing_said"]);
    assert.equal(await forget(6), null);
    takesBack(6, 7);
    announce(8, "We corrected the date.");
    assert.deepEqual(newer(), [8, ["We corrected the date."]]);
  },

  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  // canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
  "of what was read of a publisher's pages the later stands, in whatever order it is kept": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const [key, docket] = [await newKey(), await newKey()];
    const one = await pack(caseOf(), key);
    const { id, imported } = await w.kept(ACT, one, key);
    const reading = (read: C.KeysRead) => w.write((tx) => C.keepKeys(w.writing, tx, imported, read));
    const stands = () => C.keyStands(w.held, imported, docket.key);
    const revoked = { keys: [{ key: docket.key, revoked: true }] };
    reading(page(docket, TEAM));
    reading(page(key, "somebody-else", { address: "https://wrong.example.org/", readAt: READ }));
    // The team's own page, behind the other, is read again at the address a member gave.
    reading(page(docket, TEAM, { givenBy: "case", readAt: LATER, ...revoked }));
    assert.equal(stands(), "revoked");
    reading(page(docket, TEAM, { readAt: READ }));
    assert.equal(stands(), "revoked");

    const asked = [{ at: READ, is: "withdrawn", entry: 1, reason: "We misread it." }] as const;
    const { document } = one.manifest;
    const later = saying([listing(1, document, asked)], { readAt: LATER, matterStake: "stake_none" });
    says(w, imported, later);
    says(w, imported, saying([listing(1, document)]));
    const { listed, readAt } = w.inHand(id).publisher;
    assert.deepEqual([listed?.entry, readAt], [1, LATER]);
    const { identity, matterStake, address } = later;
    assert.deepEqual(C.editionPage(w.held, id).says, { identity, matterStake, address, readAt: LATER });
  },

  // canon:343836 — A write over a stale base is never silently applied
  "removing an edition tells of those whose publisher's key was known by it": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const [key, other] = [await newKey(), await newKey()];
    const one = await pack(caseOf(), key);
    const first = await w.kept(ACT, one, key, { keys: page(key, TEAM) });
    const both = [key, other].map((its) => ({ key: its.key, revoked: false }));
    const next = await pack(caseOf({}, one.document), other);
    const { id, imported } = await w.kept(NEXT, next, other, { keys: page(other, TEAM, { keys: both }) });
    await w.settled();
    w.told.length = 0;
    const removed = await w.removes((tx, hold) => C.removeEdition(w.writing, tx, id, ground, w.ctx.caller, hold));
    assert.deepEqual(
      [removed, w.told],
      [null, [{ imported, by: null, happened: "publisher_read", reached: [first.id] }]],
    );
  },
});
