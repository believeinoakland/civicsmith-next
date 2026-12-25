// A placing whose copy is too large for the call that signed it: carried on by itself, public only once whole, stopped by
// what overtakes it, and found again wherever the instance was stopped.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { docketEntryAt, docketOf } from "@civicsmith/slice-public-docket";
import { carryPart, publishedFileSize } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { publish } from "@civicsmith/world-docket/cases";
import * as C from "../../contract.ts";
import {
  DAY,
  deletionOrdered,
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
  return { edition, document, digest: sha256(body), filing, signed, placing: placed.placing };
}
const entries = (w: World, of: string) => value(docketOf(w.publicDocket, of as never, null, 50)).items.length;
const standsOf = async (w: World, of: string, placing: string) =>
  (await w.done("bo", C.placings, { case: of, ...PAGE })).items.find((one) => one.placing === placing)?.stands;

const REPLY = "Our own words on what was left out.";
/** The name of a table of the docket's. */
const tableOf = ({ state }: World, name: string): string => {
  const { sql } = state.storage;
  const [row] = sql.exec(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?",
    `%slice_docket%${name}`,
  );
  assert.ok(row !== undefined, name);
  return String(row.name);
};
const rowsOf = (w: World, name: string) => w.state.storage.sql.exec(`SELECT * FROM "${tableOf(w, name)}"`).toArray();

/** A placing as it stands where the instance was stopped after the public docket took its entry and before it was marked. */
async function unmarked(w: World) {
  const made = await begun(w);
  const { sql } = w.state.storage;
  const [row = {}] = rowsOf(w, "under_way");
  await w.settle();
  assert.equal(entries(w, made.edition.case), 1);
  sql.exec(`DELETE FROM "${tableOf(w, "placed")}"`);
  const columns = Object.keys(row);
  sql.exec(
    `INSERT INTO "${tableOf(w, "under_way")}" (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
    ...Object.values(row),
  );
  return made;
}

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
      const { edition, filing, placing } = await unmarked(w);
      const at = value(docketEntryAt(w.publicDocket, edition.case, 1)).publishedAt;
      w.here.revoked.add("bo");
      await w.settle();
      assert.deepEqual(await standsOf(w, edition.case, placing), { is: "placed", at, destroyed: null });
      assert.equal(entries(w, edition.case), 1);
      assert.deepEqual((await w.shown(filing)).stands, { is: "placed", entry: 1, takenBackBy: null });
    },

  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  "a placing the public docket has taken is stopped by nothing, though it is not marked yet: it is marked, and once":
    async (state, env) => {
      const w = await world(state, env);
      const { edition, filing, placing } = await unmarked(w);
      const { case: of } = edition;
      const place = { at: "filing", filing } as const;
      await w.done("dee", C.expungeFromDocket, { places: [place], ground: UNLAWFUL, reason: "It shows a child." });
      const asked = { place: "withdrawal", case: of, editions: 1, reason: "We were wrong." } as const;
      assert.equal((await w.done("bo", C.withdrawEditions, await w.signed(asked))).entry, 2);
      await w.pass(HOUR);
      assert.equal(entries(w, of), 2, "it is placed once");
      assert.deepEqual((await w.shown(filing)).stands, { is: "placed", entry: 1, takenBackBy: null });
      const { items } = await w.done("dee", C.placings, { case: of, ...PAGE });
      assert.deepEqual(
        items.map(({ placing: named, entry, by, stands }) => [named === placing, entry, by, stands.is]),
        [
          [false, 2, "bo", "placed"],
          [true, 1, "bo", "placed"],
        ],
      );
      assert.deepEqual((await w.owed(of)).items, []);
    },

  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "the same withdrawal or deletion sent twice at once is placed once, answered alike to both, and its session kept":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of, finding } = await published(w);
      const other = await publish(w, { project: TIPS, title: "Another", findings: [{ ...finding, office: OFFICE }] });
      const third = await publish(w, { project: TIPS, title: "A third", findings: [{ ...finding, office: OFFICE }] });
      const reason = "We were wrong.";
      const withdrawal = (on: string) =>
        w.signed({ place: "withdrawal", case: on, editions: 1, reason } as C.WithdrawalAsked);
      const alike = async (send: () => ReturnType<typeof w.ask>) => {
        const [one, two] = await Promise.all([send(), send()]);
        assert.ok(one.ok && two.ok, JSON.stringify([one, two]));
        assert.deepEqual(one.value, two.value);
        const { placing } = one.value as C.Placed;
        assert.deepEqual(
          rowsOf(w, "session")
            .filter(({ thing }) => thing === placing)
            .map(({ session }) => session),
          ["s-bo"],
        );
      };
      const first = await withdrawal(of);
      await alike(() => w.ask("bo", C.withdrawEditions, first));
      assert.equal(entries(w, of), 1);

      // The call that signed it was stopped, and two find it going on.
      const left = await withdrawal(other.case);
      w.here.asked = 0;
      w.here.stopsAt = 2;
      await assert.rejects(w.ask("bo", C.withdrawEditions, left), /stopped/);
      w.here.stopsAt = null;
      await alike(() => w.ask("bo", C.withdrawEditions, left));
      assert.equal(entries(w, other.case), 1);

      const ground = await deletionOrdered(w, third.case);
      const asked: C.DeletionAsked = { place: "deletion", case: third.case, what: { edition: 1 }, ground, reason };
      const { seen } = await w.done("bo", C.beforeDeletion, asked);
      const deleting = { ...(await w.signed(asked)), seen };
      await alike(() => w.ask("bo", C.deleteForCause, deleting));
      assert.equal(entries(w, third.case), 2, "the order, and one deletion");
      await w.pass(HOUR);
      assert.deepEqual([entries(w, of), entries(w, other.case), entries(w, third.case)], [1, 1, 2]);
    },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "the parts put of a file whose placing is stopped are dropped, asked again until the bucket answers": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { edition, filing, placing } = await begun(w);
    const upload = () => {
      const kept = rowsOf(w, "under_way")[0]?.upload;
      return kept == null ? null : (JSON.parse(String(kept)) as { readonly parts: readonly unknown[] });
    };
    // The bucket stops answering once it holds a part.
    Object.defineProperty(w.here, "publishedDown", {
      configurable: true,
      get: () => (upload()?.parts.length ?? 0) > 0,
    });
    await w.settle();
    const put = upload();
    assert.equal(put?.parts.length, 1);
    Object.defineProperty(w.here, "publishedDown", { configurable: true, writable: true, value: true });
    const place = { at: "filing", filing } as const;
    await w.done("dee", C.expungeFromDocket, { places: [place], ground: UNLAWFUL, reason: "It shows a child." });
    const stands = await standsOf(w, edition.case, placing);
    assert.ok(stands?.is === "stopped" && stands.why === "filing_barred");
    await w.settle();
    assert.equal(rowsOf(w, "parts_left").length, 1, "the bucket does not answer");
    w.here.publishedDown = false;
    await w.pass(HOUR);
    assert.deepEqual(rowsOf(w, "parts_left"), []);
    const more = await carryPart(w.publication, put as never, new Uint8Array(10));
    assert.equal(more.ok ? "accepted" : more.code, "upload_lost");
    assert.equal(w.alarm() === null || Number(w.alarm()) > w.clock.now(), true, "nothing is left to do");
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a text sent before is answered only for what it was signed for, and the words of one stopped are kept nowhere":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const document = await w.fetched("scan", "A scan of the ledger. ".repeat(450_000));
      const asked: C.ListingAsked = {
        place: "disclosure",
        case: of,
        edition: 1,
        says: REPLY,
        drafted: null,
        document: { document, origin: null },
        answers: null,
      };
      const withdrawal = { place: "withdrawal", case: of, editions: 1, reason: "We were wrong." } as const;
      const signed = await w.signed(asked);
      const { placing, state: is } = await w.done("bo", C.placeEntry, signed);
      assert.equal(is, "going_on");
      const other = () => w.refused("bo", C.withdrawEditions, { ...signed, asked: withdrawal });
      const elsewhere = { ...signed, asked: { ...asked, says: "Something else." } };
      assert.deepEqual(
        [await other(), await w.refused("bo", C.placeEntry, elsewhere)],
        ["entry_differs", "entry_differs"],
      );
      assert.deepEqual(w.keeps(REPLY), ["under_way"]);
      await w.done("bo", C.withdrawEditions, await w.signed(withdrawal));
      assert.equal((await standsOf(w, of, placing))?.is, "stopped");
      assert.deepEqual(w.keeps(REPLY), []);

      const again = await w.signed(asked);
      await w.done("bo", C.placeEntry, again);
      await w.pass(HOUR);
      assert.equal((await w.done("bo", C.placeEntry, again)).state, "placed");
      assert.equal(await w.refused("bo", C.withdrawEditions, { ...again, asked: withdrawal }), "entry_differs");
      assert.equal(await standsOf(w, of, placing), undefined, "the one placed takes the place of the one stopped");
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a placing of a filing on what only some may see is told to them alone, going on or stopped, and its id is no position to others":
    async (state, env) => {
      const w = await world(state, env);
      w.here.owners.set(TIPS, ["bo", "cy"]);
      const { edition, placing, document } = await begun(w);
      const { case: of } = edition;
      const told = async (who: "bo" | "cy" | "dee") => [
        (await w.done(who, C.placings, { case: of, ...PAGE })).items.map((one) => one.stands.is),
        (await w.items(who)).filter((one) => one.kind.name === "docket_placing_stopped").length,
      ];
      const from = (who: "bo" | "cy" | "dee") => w.refused(who, C.placings, { case: of, after: placing, limit: 5 });
      assert.deepEqual([await told("dee"), await from("dee")], [[["going_on"], 0], "accepted"]);
      await w.limit(document, [TIPS]);
      for (const who of ["cy", "dee"] as const)
        assert.deepEqual([await told(who), await from(who)], [[[], 0], "position_malformed"], who);
      assert.deepEqual([await told("bo"), await from("bo")], [[["going_on"], 0], "accepted"]);
      await w.settle();
      assert.deepEqual(await told("bo"), [["stopped"], 1]);
      for (const who of ["cy", "dee"] as const) {
        assert.deepEqual([await told(who), await from(who)], [[[], 0], "position_malformed"], who);
        assert.ok(!JSON.stringify(await w.items(who)).includes(placing));
      }
    },
});
