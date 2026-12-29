// What becomes of a call whose document is lost to it while it waits.
import assert from "node:assert/strict";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { markCitable, type RowPlaces, registerRowPlaces } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  carry,
  coverDocument,
  markPhoto,
  photoMarks,
  printedDetails,
  privateSite,
  registerTranslator,
  type ToCover,
  translateContent,
  wasPublic,
  withdrawMark,
} from "../../contract.ts";
import { photo } from "./images.ts";
import { container } from "./made.ts";
import { DAY, DUES, everyRow, id, value, type World, world } from "./support.ts";

/** Lifts every hold that stands on a file. */
async function release(w: World): Promise<void> {
  w.verdicts.clear();
  for (const { hold } of (await w.done("ann", standingHolds, { after: null, limit: 5 })).items)
    for (const who of ["ann", "bo"] as const)
      await w.done(who, releaseHold, { hold, reason: "a false alarm" } as never);
  await w.settle();
}
/** The places of what reads as somebody's address or number in a document. */
const found = async (w: World, document: Id<string>): Promise<readonly ToCover[]> =>
  value(await printedDetails(w.renditions, await w.as("ann"), document)).details.flatMap(({ what, stands }) =>
    stands.flatMap(({ places }) => places.map((place) => ({ what, place }))),
  );

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a document expunged while its covered copy is made leaves nothing here, and one limited while it is translated gives nothing":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", "a.txt", "She lives at 12 Quay Street.\n");
      const ctx = await w.as("ann");
      const [detail] = value(await printedDetails(w.renditions, ctx, id(document))).details;
      const places = detail?.stands.flatMap(({ places: all }) => all) ?? [];
      const cover = places.map((place) => ({ what: "home_address" as const, place }));
      assert.equal(cover.length, 1);
      w.files.meanwhile = () => w.expunge(document);
      const copy = await coverDocument(w.renditions, ctx, id(document), cover);
      assert.equal(!copy.ok && copy.code, "document_unknown");
      assert.ok(!everyRow(w).includes(document));
      await w.pass(DAY);
      assert.deepEqual(w.files.derived(), []);

      const lease = await w.read("The lease ends in May.\n");
      const { address } = await w.done("bo", markCitable, {
        document: lease,
        place: { kind: "document", ref: "document" },
        quote: null,
      });
      value(
        registerTranslator(w.renditions, async () => {
          await w.limit("ann", lease, [DUES]);
          return { ok: true, value: { text: "El arriendo", from: "en", model: "reader", version: "9" } };
        }),
      );
      const asked = { document: lease, address, to: "es", project: null, account: null };
      const refused = await w.ask("bo", translateContent, asked);
      assert.deepEqual(
        [!refused.ok && refused.code, JSON.stringify(refused).includes("arriendo")],
        ["content_unknown", false],
      );
    },
  // canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "a photo whose marker lost sight of it while its copy was made has it made by the consumer": async (state, env) => {
    const w = await world(state, env);
    const taken = await photo(12, 12);
    const document = await w.read(taken);
    const areas = [{ box: [0, 0, 4, 4], shows: "person", reason: null }] as const;
    w.files.meanwhile = () => w.limit("ann", document, [DUES]);
    assert.equal(
      await w.refused("bo", markPhoto, { document, areas, lists: false, publicAt: null }),
      "document_unknown",
    );
    await w.settle();
    const shown = await w.done("ann", photoMarks, { document });
    assert.equal(shown.copy.is, "made");

    await w.hold(sha256(taken));
    const refused = await w.ask("ann", withdrawMark, { mark: shown.marks[0]?.mark ?? "", reason: "nobody is there" });
    const { copy } = await w.done("ann", photoMarks, { document });
    assert.ok(!refused.ok && refused.code === "document_not_in_use" && copy.is === "held");
    assert.equal(refused.heldFor, copy.heldFrom);
  },
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  "documents that come into use while another of the same call is waited for are answered as they would be asked alone":
    async (state, env) => {
      const w = await world(state, env);
      const ctx = await w.as("ann");
      const given = "She lives at 14 Quay Street.\n";
      const mine = await w.read(given);
      const files = container({ "a.txt": "The first file.\n", "b.txt": "The second file.\n" });
      const archive = await w.fetched("ann", "two.zip", files, "application/zip");
      const [cut = ""] = await w.entries(archive);
      const other = id(await w.fetched("ann", "a.txt", "She lives at 12 Quay Street.\n"));
      const toCover = await found(w, other);
      const covers = (document: Id<string>) => (document === other ? toCover : document === mine ? null : []);
      for (const file of [new TextEncoder().encode(given), files]) await w.hold(sha256(file));
      w.files.meanwhile = () => release(w);
      const [first, second, third] = await carry(w.renditions, ctx, [id(mine), id(cut), other], covers);
      assert.deepEqual(first, { as: "unchecked", is: "document" });
      assert.deepEqual(second, { as: "whole", is: "document", container: { travels: true, capture: sha256(files) } });
      assert.equal(third?.as, "covered_copy");
    },
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "a document was public where it, its archive or its page was fetched whole without signing in, by no private link":
    async (state, env) => {
      const w = await world(state, env);
      const is = (document: string) => wasPublic(w.renditions, id(document));
      const zip = container({ "a.txt": "The first file.\n" });
      const [cut = ""] = await w.entries(id(await w.fetched("ann", "open.zip", zip, "application/zip")));
      const given = "A letter on the lease.\n";
      const letter = await w.read(given);
      assert.deepEqual([is(cut), is(letter)], [true, false]);
      // What somebody gave was public where the same is found open.
      assert.equal(await w.fetched("ann", "letter.txt", given), letter);
      assert.equal(is(letter), true);
      for (const path of ["one.txt?access_token=x1", "two.txt?X-Amz-Signature=x2", "three.txt?v=1&sig=x3"])
        assert.equal(is(await w.fetched("ann", path, `It is at ${path}\n`)), false, path);
      const shares = [
        "drive.usercontent.google.com/download?id=1",
        "dl.dropboxusercontent.com/s/1",
        "city.box.com/s/1",
      ];
      for (const one of shares) assert.equal(privateSite(`https://${one}`), `https://${one.split("/")[0]}`);
      assert.equal(privateSite("https://city.example.org/mailbox.com?ID=4"), null);
      assert.equal(is(await w.fetched("ann", "four.txt?ID=4&GUID=8F-2", "The fourth.\n")), true);

      // Each arrival counts by its own address and its own way.
      const [table] = state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%capture%_arrival'")
        .toArray();
      const open = await w.fetched("ann", "five.txt", "The fifth.\n");
      for (const column of ["address_cut", "signed_in"]) {
        state.storage.sql.exec(`UPDATE "${table?.name}" SET ${column} = 1 WHERE document = ?`, open);
        assert.equal(is(open), false, column);
        state.storage.sql.exec(`UPDATE "${table?.name}" SET ${column} = 0 WHERE document = ?`, open);
      }
      assert.equal(is(open), true);

      // Of a register it is enough that whoever gave the file says where it was published.
      const where = { address: "https://city.example.org/rows.csv" };
      const rows = [
        await w.read("Ada Marsh,1\n"),
        await w.read("Ben Marsh,2\n", { arrival: { came: "given", from: "a clerk", where } as never }),
      ];
      const places = { holds: (one: string) => rows.includes(id(one)), size: () => null, limitOn: () => null };
      value(
        registerRowPlaces(w.contents, { ...places, cells: async () => ({ ok: false, code: "not_a_row" }) } as never),
      );
      const how = await carry(w.renditions, await w.as("ann"), rows.map(id), () => null);
      assert.deepEqual(
        how.map((one) => one?.as),
        ["private_list", "register_extract"],
      );
    },
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  "a document filed as a register's kept file while its covered copy is made travels as an extract": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    let isKept = false;
    const places: RowPlaces = {
      holds: () => isKept,
      size: () => null,
      cells: async () => ({ ok: false, code: "not_a_row" }),
      limitOn: () => null,
    };
    value(registerRowPlaces(w.contents, places));
    const document = id(await w.fetched("ann", "a.txt", "She lives at 12 Quay Street.\n"));
    const toCover = await found(w, document);
    w.files.meanwhile = async () => {
      isKept = true;
    };
    const carried = await carry(w.renditions, await w.as("ann"), [document], () => toCover);
    assert.deepEqual(carried, [{ as: "register_extract", useLimit: null }]);
    assert.ok(!everyRow(w).includes("12quaystreet"));
  },
});
