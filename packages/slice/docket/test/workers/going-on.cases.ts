// A placing whose copy is too large for the call that signed it: carried on by itself, public only once whole, stopped by
// what overtakes it, and found again wherever the instance was stopped.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { docketEntryAt, docketOf, publishedFileSize } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { publish } from "./editions.ts";
import {
  DAY,
  HOUR,
  OFFICE,
  outcome,
  PAGE,
  published,
  response,
  TIPS,
  UNLAWFUL,
  value,
  type World,
  world,
} from "./support.ts";

const LARGE = 9 * 1024 * 1024;
/** A file past what goes within one call, of no kind that is read. */
function large(): Uint8Array {
  const body = new Uint8Array(LARGE);
  for (let i = 0; i < body.length; i += 1) body[i] = (i * 31 + (i >> 9)) & 0xff;
  return body;
}

/** Signs a response whose copy is large, and leaves it going on. */
async function begun(w: World) {
  const edition = await published(w);
  const body = large();
  const document = await w.brought(body);
  await w.settle();
  const filing = await w.filed(response(edition), { document });
  const signed = await w.signed({ place: "filing", filing });
  const placed = await w.done("bo", C.placeEntry, signed);
  assert.equal(placed.state, "going_on");
  return { edition, digest: sha256(body), filing, signed, placing: placed.placing };
}
const entries = (w: World, of: string) => value(docketOf(w.publication, of as never, null, 50)).items.length;
const standsOf = async (w: World, of: string, placing: string) =>
  (await w.done("bo", C.placings, { case: of, ...PAGE })).items.find((one) => one.placing === placing)?.stands;

export const Cases = casesObject({
  // canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a large copy is carried on alone, and nothing of its entry is public until all of it is": async (state, env) => {
    const w = await world(state, env);
    const { edition, digest, filing, signed, placing } = await begun(w);
    assert.equal(entries(w, edition.case), 0);
    assert.deepEqual((await w.shown(filing)).stands, { is: "placing", placing });
    assert.deepEqual(await standsOf(w, edition.case, placing), { is: "going_on" });
    assert.equal((await w.done("bo", C.placeEntry, signed)).state, "going_on", "sent again, it is as it stands");
    const other = await w.filed(outcome(edition), null);
    assert.equal(await w.refused("bo", C.prepareEntry, { place: "filing", filing: other }), "placing_goes_on");
    // The bucket fails for a while, and is asked again.
    w.here.publishedDown = true;
    await w.settle();
    assert.equal(entries(w, edition.case), 0);
    assert.deepEqual(await standsOf(w, edition.case, placing), { is: "going_on" });
    w.here.publishedDown = false;
    await w.pass(HOUR);
    assert.equal(entries(w, edition.case), 1);
    assert.equal(value(publishedFileSize(w.publication, digest)), LARGE);
    assert.deepEqual((await w.shown(filing)).stands, { is: "placed", entry: 1, takenBackBy: null });
    assert.deepEqual(w.keeps("SSH SIGNATURE"), [], "nothing of the signed text is kept here once it is placed");
    await w.place({ place: "filing", filing: other });
    assert.equal(await w.alarm(), await w.alarm());
  },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "a withdrawal waits for no other placing: that one stops, and its signer and the owners are asked to sign again":
    async (state, env) => {
      const w = await world(state, env);
      const { edition, filing, placing } = await begun(w);
      const { case: of } = edition;
      const asked = { place: "withdrawal", case: of, editions: 1, reason: "We were wrong." } as const;
      const placed = await w.done("bo", C.withdrawEditions, await w.signed(asked));
      assert.deepEqual([placed.state, placed.entry], ["placed", 1]);
      const stopped = await standsOf(w, of, placing);
      assert.ok(stopped?.is === "stopped" && stopped.why === "entry_stale");
      assert.deepEqual((await w.shown(filing)).stands, { is: "to_place" });
      const about = async () => (await w.items()).filter((one) => one.kind.name === "docket_placing_stopped");
      const [item] = await about();
      assert.deepEqual([item?.summary.code, item?.summary.values.why], ["sign_again", "entry_stale"]);
      assert.deepEqual(item?.addressed, [
        { to: "member", member: "bo" },
        { to: "owners", project: "PROJ-2026-aaaaaaaaaaaaaaaa" },
      ]);
      assert.deepEqual(w.keeps("SSH SIGNATURE"), []);
      // It leaves by an act that places the same.
      await w.done("bo", C.placeEntry, await w.signed({ place: "filing", filing }));
      await w.pass(HOUR);
      assert.deepEqual(await about(), []);
      assert.equal(await standsOf(w, of, placing), undefined);
    },

  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  "what was signed is judged again before it is public: the key, the ownership and what it rests on": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { edition, placing, signed, filing } = await begun(w);
    w.here.revoked.add("bo");
    await w.settle();
    let stands = await standsOf(w, edition.case, placing);
    assert.ok(stands?.is === "stopped" && stands.why === "key_not_accepted");
    w.here.revoked.delete("bo");
    const second = await w.done("bo", C.placeEntry, signed);
    w.here.owners.set("PROJ-2026-aaaaaaaaaaaaaaaa", ["cy"]);
    await w.settle();
    w.here.owners.set("PROJ-2026-aaaaaaaaaaaaaaaa", ["bo"]);
    stands = await standsOf(w, edition.case, second.placing);
    assert.ok(stands?.is === "stopped" && stands.why === "not_an_owner");
    const third = await w.done("bo", C.placeEntry, signed);
    const place = { at: "filing", filing } as const;
    await w.done("dee", C.expungeFromDocket, { places: [place], ground: UNLAWFUL, reason: "It shows a child." });
    stands = await standsOf(w, edition.case, third.placing);
    assert.ok(stands?.is === "stopped" && stands.why === "filing_barred");
    await w.pass(DAY);
    assert.equal(entries(w, edition.case), 0);
  },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a withdrawal stopped after it was signed is finished by the same call sent again, or by itself soon after": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const asked = { place: "withdrawal", case: of, editions: 1, reason: "We were wrong." } as const;
    const signed = await w.signed(asked);
    const stopped = async (args = signed) => {
      // The key is asked of before the entry is kept, and again as it is placed.
      w.here.asked = 0;
      w.here.stopsAt = 2;
      await assert.rejects(w.ask("bo", C.withdrawEditions, args), /stopped/);
      w.here.stopsAt = null;
    };
    await stopped();
    assert.equal(entries(w, of), 0);
    const again = await w.done("bo", C.withdrawEditions, signed);
    assert.deepEqual([again.state, entries(w, of)], ["placed", 1]);

    const { finding } = await published(w);
    const second = await publish(w, { project: TIPS, title: "Another", findings: [{ ...finding, office: OFFICE }] });
    await stopped(await w.signed({ ...asked, case: second.case }));
    await w.pass(HOUR);
    assert.equal(entries(w, second.case), 1);
  },

  "a small copy whose bucket does not answer is refused to the owner, and nothing of the entry is kept": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const filing = await w.filed(response(edition), { document: await w.read("We put it to a vote.\n") });
    const signed = await w.signed({ place: "filing", filing });
    w.here.publishedDown = true;
    assert.equal(await w.refused("bo", C.placeEntry, signed), "files_unavailable");
    assert.deepEqual((await w.shown(filing)).stands, { is: "to_place" });
    assert.deepEqual(w.keeps("SSH SIGNATURE"), []);
    w.here.publishedDown = false;
    assert.equal((await w.done("bo", C.placeEntry, signed)).state, "placed");
  },

  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "stopped after the public docket had it and before it was marked, a placing is found done, whatever became of the key":
    async (state, env) => {
      const w = await world(state, env);
      const { edition, filing, placing } = await begun(w);
      const { sql } = state.storage;
      const [under, placed] = ["under_way", "placed"].map((name) =>
        String(
          sql
            .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?", `%slice_docket%${name}`)
            .toArray()[0]?.name,
        ),
      );
      const [row = {}] = sql.exec(`SELECT * FROM "${under}"`).toArray();
      await w.settle();
      assert.equal(entries(w, edition.case), 1);
      const at = value(docketEntryAt(w.publication, edition.case, 1)).publishedAt;
      // As it stood when the instance was stopped: the entry public, and the placing still under way.
      sql.exec(`DELETE FROM "${placed}"`);
      const columns = Object.keys(row);
      sql.exec(
        `INSERT INTO "${under}" (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
        ...Object.values(row),
      );
      w.here.revoked.add("bo");
      await w.settle();
      assert.deepEqual(await standsOf(w, edition.case, placing), { is: "placed", at, destroyed: null });
      assert.equal(entries(w, edition.case), 1);
      assert.deepEqual((await w.shown(filing)).stands, { is: "placed", entry: 1, takenBackBy: null });
    },
});
