// A document whose name, or the address it came from, holds a street address, as a case states it.
import assert from "node:assert/strict";
import { ATTESTATIONS_PACKAGE } from "@civicsmith/intake-attestations";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Attribution, run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, bytesOf, SECOND, value } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { composed, drafted, finding, rowFrom, wants } from "./support.ts";
import { world } from "./world.ts";

const WHY = "a street address, a telephone number or an email address stands in it";

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a case gives no street address in a document's name or its web address, unless that was public or a member says whose it is":
    async (state, env) => {
      const w = world(state, env);
      const over = async (document: string) => drafted(w, [await finding(w, [document])], [document]);
      const stated = async (draft: string, offices: readonly string[] = []) => {
        const made = await composed(w, draft, {}, "ann", { offices });
        const [one] = made.evidence.facts.materials ?? assert.fail(wants(made).join(", "));
        if (one === undefined || one.is === "observation") assert.fail("no document");
        return [one.title, one.origin];
      };
      const given = async (text: string, name: string, address: string | null) => {
        const where = address === null ? null : { address };
        const arrival = { came: "given", from: "The Town Clerk's office", where, gave: "office" } as const;
        return (await bring(w, text, { name, arrival })).document;
      };
      const [name, address] = ["Notice 412-Elm-Street.txt", "https://files.example/412-Elm-Street"];
      const notice = await over(await given("Notice of work.", name, address));
      const kept = `https://files.example (the rest of this address isn't given here, since ${WHY})`;
      assert.deepEqual(await stated(notice), [null, kept]);
      assert.deepEqual(await stated(notice, ["412 Elm Street"]), [name, address]);

      // What was public at an address keeps that, and not the name by which an office gave it.
      const page = "https://harbour.example/412-Elm-Street";
      const { document } = await capture(w, page, "Notice of a hearing.");
      await w.pass(SECOND);
      assert.equal(await given("Notice of a hearing.", name, null), document);
      assert.deepEqual(await stated(await over(document)), [null, page]);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "the address of a document's copy in a public archive is given whole only where the document's own may be": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { name, tables } = ATTESTATIONS_PACKAGE;
    const table = tables.find((one) => String(one.name) === "attestation") ?? assert.fail("no such table");
    const by = { producedBy: { component: name, version: "0.0.1" }, actor: actor("ann") } as Attribution;
    const own = "https://harbour.example/412-Elm-Street";
    const copy = `https://archive.example/web/20240309140503/${own}`;
    // No archive is asked: a copy is put there as the team holds one, numbered below its own.
    const stated = async (document: string, text: string, n: number) => {
      const now = at(w.clock.now());
      value(
        transact(w.holds(ATTESTATIONS_PACKAGE).store, by, (tx) =>
          run(
            tx,
            sql`INSERT INTO ${table} (attestation, capture, document, kind, service, copy, asked, at) VALUES (${n}, ${sha256(bytesOf(text))}, ${document}, 'archive_save', 'A stand-in', ${copy}, 'at_capture', ${now})`,
          ),
        ),
      );
      const made = await composed(w, await drafted(w, [await finding(w, [document])], [document]));
      const [one] = made.evidence.facts.materials ?? assert.fail(wants(made).join(", "));
      const locators = one?.attestations.flatMap((its) => (its.by === "archive" ? [its.locator] : []));
      return [one?.origin, one?.archivedCopy, locators];
    };
    const arrival = {
      came: "given",
      from: "The Town Clerk's office",
      where: { address: own },
      gave: "office",
    } as const;
    const { document: given } = await bring(w, "Notice of work.", { name: "notice.txt", arrival });
    const kept = (site: string) => `${site} (the rest of this address isn't given here, since ${WHY})`;
    const site = kept("https://archive.example");
    assert.deepEqual(await stated(given, "Notice of work.", -1), [kept("https://harbour.example"), site, [site]]);

    const { document: page } = await capture(w, `${own}/2`, "Notice of a hearing.");
    assert.deepEqual(await stated(page, "Notice of a hearing.", -2), [`${own}/2`, copy, [copy]]);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  "the address of a register's file is told in its row's extract as it is of the document": async (state, env) => {
    const w = world(state, env);
    const own = "https://files.example/412-Elm-Street";
    const arrival = {
      came: "given",
      from: "The Town Clerk's office",
      where: { address: own },
      gave: "office",
    } as const;
    const file = new TextEncoder().encode("7|Harbor Tugs|10.00\n");
    const { document } = await bring(w, file, { name: "licenses.txt", arrival });
    const { document: kept, address } = await rowFrom(w, document);
    const target = { kind: "content", document: kept, address };
    const made = await composed(w, await drafted(w, [await finding(w, [{ target } as never])], []));
    const [one] = made.evidence.facts.materials ?? assert.fail(wants(made).join(", "));
    const row = (one?.travels.as === "register_extract" ? one.travels.rows[0] : null) ?? assert.fail("no row");
    const { origin } = row.file;
    const cut = `https://files.example (the rest of this address isn't given here, since ${WHY})`;
    assert.deepEqual([origin.came, "published" in origin && origin.published], ["given", cut]);
    assert.ok(!JSON.stringify(one).includes("412-Elm"), JSON.stringify(one));
  },
});
