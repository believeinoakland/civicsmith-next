import assert from "node:assert/strict";
import {
  beginUpload,
  expungeDocument,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-capture";
import { recordWithdrawal } from "@civicsmith/intake-sources";
import { sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { expungeFromDocket } from "@civicsmith/slice-docket";
import { dropCarried } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DAY, MINUTE, TIPS, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { revoke } from "@civicsmith/world/keys";
import { publicationOf } from "@civicsmith/world/slice-publication";
import {
  DOCKET_SIGNING_PACKAGE,
  enterCourtOrder,
  placeEntry,
  placings,
  prepareEntry,
  withdrawEditions,
} from "../../contract.ts";
import { UNDER_WAY } from "../../src/tables.ts";
import {
  aCase,
  files,
  inPublic,
  itemsOf,
  kindsOf,
  response,
  sent,
  signs,
  stands,
  stateOf,
  withdrawal,
} from "./signing.ts";
import { world } from "./world.ts";

/** A letter too large to be carried within a call: two parts. */
const LARGE = bytesOf("We disagree with every word of it.\n".repeat(270_000));
/** Brings it in as a browser does, in two parts. */
async function bringLarge(w: World) {
  const { upload } = await w.done("ann", beginUpload, {
    sha256: sha256(LARGE),
    bytes: LARGE.length,
    name: "letter.txt",
    mediaType: null,
    arrival: { came: "given", from: "the Port, by mail", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
  });
  for (const index of [0, 1]) {
    const bytes = LARGE.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES);
    await w.done("ann", putUploadPart, { upload, index, bytes });
  }
  const { document } = await w.done("ann", finishUpload, { upload });
  await w.settle();
  return { document };
}
async function goingOn(w: World) {
  const one = await aCase(w);
  const letter = await bringLarge(w);
  const filing = await files(w, response(one.case), letter.document);
  const asked = { place: "filing", filing } as const;
  const signed = sent(await signs(w, asked));
  const placed = await w.done("ann", placeEntry, signed);
  assert.equal(placed.state, "going_on");
  assert.deepEqual(inPublic(w, one.case), []);
  assert.equal((await stands(w, filing)).is, "placing");
  const last = async () => (await w.done("bo", placings, { case: one.case, after: null, limit: 9 })).items;
  return { ...one, letter, filing, asked, signed, placed, last, state: stateOf(w) };
}
/** Stops a placing once the first part of its file is put, and has the consumer meet it again after. */
async function isStoppedBy(
  w: World,
  why: string,
  ends: (w: World, document: string, filing: string) => unknown,
  isTold: readonly string[],
): Promise<void> {
  const { last, filing, letter, state, ...one } = await goingOn(w);
  const put = () => state.rows(sql`SELECT n FROM ${UNDER_WAY} WHERE upload LIKE ${`%"size":${UPLOAD_PART_BYTES}%`}`);
  const { transact } = state;
  state.transact = ((...args: Parameters<typeof transact>) => {
    if (put().length > 0) throw new Error("cut off");
    return transact.apply(state, args);
  }) as typeof transact;
  await assert.rejects(w.settle(), /a consumer threw/);
  state.transact = transact;
  assert.equal(put().length, 1);

  await ends(w, letter.document, filing);
  // The scheduler lets a consumer that threw wait before it runs it again.
  await w.pass(DAY);
  const [its] = await last();
  assert.deepEqual([its?.stands.is, its?.stands.is === "stopped" && its.stands.why], ["stopped", why]);
  assert.deepEqual(inPublic(w, one.case), []);
  assert.deepEqual(await stands(w, filing), { is: "to_place" });
  const kept = sql`SELECT n FROM ${UNDER_WAY} WHERE upload IS NOT NULL OR signature IS NOT NULL OR entry_text IS NOT NULL`;
  assert.deepEqual(state.rows(kept), []);
  // All of it was put before the run was cut off, and nothing names it.
  assert.deepEqual(await dropCarried(publicationOf(w), sha256(LARGE)), { ok: true, value: "not_held" });
  const told: string[] = [];
  for (const who of ["ann", "bo", "cy", "dee"])
    for (const { summary } of await itemsOf(w, who, "docket-3")) told.push(`${who} ${summary.code}`);
  assert.deepEqual(
    told,
    isTold.map((who) => `${who} sign_again`),
  );
}

export const Cases = casesObject({
  "a large copy is carried on by the consumer, and nothing is public before all of it is": async (s, env) => {
    const w = world(s, env);
    const { signed, placed, filing, ...one } = await goingOn(w);
    const other = {
      place: "standing_granted",
      case: one.case,
      edition: 1,
      holder: "The Tenants",
      reason: "Why.",
    } as const;
    assert.equal(await w.refused("ann", prepareEntry, other), "placing_goes_on");
    assert.deepEqual(await w.done("ann", placeEntry, signed), placed);
    await w.settle();
    assert.deepEqual(kindsOf(w, one.case), ["response"]);
    assert.deepEqual(await stands(w, filing), { is: "placed", entry: 1, takenBackBy: null });
    const again = await w.done("ann", placeEntry, signed);
    assert.deepEqual([again.placing, again.state], [placed.placing, "placed"]);
    assert.deepEqual(one.state.rows(sql`SELECT n FROM ${UNDER_WAY}`), []);
  },

  "a key revoked while a copy is carried stops it": async (s, env) => {
    await isStoppedBy(world(s, env), "key_not_accepted", (w) => revoke(w, "ann"), ["ann"]);
  },
  "an owner who is one no more has nothing placed, and is told, as the owners are": async (s, env) => {
    const hands = ({ here }: World) => {
      const { owners } = here.projects.get(TIPS) ?? assert.fail("the project is there");
      owners.delete("ann");
      owners.add("bo");
    };
    await isStoppedBy(world(s, env), "not_an_owner", hands, ["ann", "bo"]);
  },
  "a document expunged while its copy is carried is public nowhere": async (s, env) => {
    const ground = { ground: "unlawful_to_hold" } as const;
    const expunges = (w: World, document: string) =>
      w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
    await isStoppedBy(world(s, env), "filing_barred", expunges, ["ann"]);
  },
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a filing whose words are expunged while its copy is carried is public nowhere, and none of them is kept here":
    async (s, env) => {
      const w = world(s, env);
      const expunges = async (_: World, __: string, filing: string) => {
        assert.notDeepEqual(w.keeps(DOCKET_SIGNING_PACKAGE, "the Port Board"), []);
        await w.done("ann", expungeFromDocket, {
          places: [{ at: "filing", filing }],
          ground: { ground: "unlawful_to_hold" },
          reason: "It may not be held.",
        });
        assert.deepEqual(w.keeps(DOCKET_SIGNING_PACKAGE, "the Port Board"), []);
      };
      await isStoppedBy(w, "filing_barred", expunges, ["ann"]);
    },
  "a response its sender withdrew while its copy is carried is not asked to be signed again": async (s, env) => {
    const withdraws = async (w: World, document: string) => {
      const source = await givenBySomeone(w, document);
      const given = new Date(w.clock.now()).toISOString();
      const evidence = { words: "They wrote to us.", cites: null };
      await w.done("ann", recordWithdrawal, { source, of: "everything", given, evidence } as never);
    };
    await isStoppedBy(world(s, env), "filing_barred", withdraws, []);
  },

  "a withdrawal waits for no other placing, whose signer signs again; an order too large to carry goes without its copy":
    async (s, env) => {
      const w = world(s, env);
      const page = await capture(w, "https://example.org/order", `${new TextDecoder().decode(LARGE)}So ordered.\n`);
      const { last, filing, letter, ...one } = await goingOn(w);
      const order = {
        place: "court_order",
        case: one.case,
        editions: 1,
        document: letter.document,
        origin: "The county court",
        printed: { is: "none" },
        order: { effect: "seal", parts: [{ part: "field", edition: 1, at: "title" }] },
        says: "A court ordered part of it sealed.",
        drafted: null,
        filing: null,
      } as const;
      assert.equal(
        await w.refused("ann", prepareEntry, { ...order, document: page.document, carries: true }),
        "copy_would_wait",
      );
      await w.done("ann", withdrawEditions, sent(await signs(w, withdrawal(one.case))));
      await w.settle();
      assert.deepEqual(kindsOf(w, one.case), ["withdrawal"]);
      const stopped = (await last()).find(({ filing: its }) => its === filing)?.stands;
      assert.deepEqual([stopped?.is, stopped?.is === "stopped" && stopped.why], ["stopped", "entry_stale"]);
      assert.deepEqual(await stands(w, filing), { is: "to_place" });
      await w.done("ann", enterCourtOrder, sent(await signs(w, { ...order, carries: false })));
      assert.deepEqual(kindsOf(w, one.case), ["withdrawal", "court_order"]);
    },

  "cut off once the public docket has the entry, a placing is told as placed, by the next run or the same entry sent again":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const state = stateOf(w);
      const whole = state.transact;
      /** Cuts off whatever is being written here once the public docket holds so many entries. */
      const cutAt = (entries: number) => {
        state.transact = ((...args: Parameters<typeof whole>) => {
          if (inPublic(w, one.case).length >= entries) throw new Error("cut off");
          return whole.apply(state, args);
        }) as typeof whole;
      };
      for (const [n, goesOn] of [
        // The call that was cut off armed the consumer itself.
        [1, () => w.pass(MINUTE)],
        [2, null],
      ] as const) {
        const letter = await bring(w, `We disagree ${n} times.\n`);
        const filing = await files(w, response(one.case), letter.document);
        const signed = sent(await signs(w, { place: "filing", filing }));
        cutAt(n);
        await assert.rejects(w.done("ann", placeEntry, signed));
        state.transact = whole;
        assert.equal(inPublic(w, one.case).length, n);
        assert.equal((await stands(w, filing)).is, "placing");
        await goesOn?.();
        const again = await w.done("ann", placeEntry, signed);
        assert.equal(again.state, "placed");
        assert.deepEqual(await stands(w, filing), { is: "placed", entry: n, takenBackBy: null });
        assert.equal(inPublic(w, one.case).length, n);
      }
      await w.pass(20 * MINUTE);
      assert.equal(inPublic(w, one.case).length, 2);
    },
});
