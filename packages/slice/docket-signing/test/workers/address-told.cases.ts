// An entry that says by an address of the web where its document came from, in which a street address stands.
import assert from "node:assert/strict";
import type { InformationId } from "@civicsmith/intake-capture";
import { sha256 } from "@civicsmith/kernel-grammar";
import { fileToDocket } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { published } from "@civicsmith/world-docket/cases";
import { bodyOf, prepared } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "an owner is told of a street address in the web address that an entry gives, and of an e-mail address in its words, before they sign it":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const document = await w.fetched("roll?sig=1", "Kim Lee, 41, holds a berth.\n");
      const files = { kind: "disclosure", case: of, edition: 1, reason: "It bears on the lease." } as const;
      const origin = "https://files.example/permits/412-Elm-Street.pdf";
      const states = {
        ...files,
        says: "We held this roll. Ask jane@mail.example.",
        drafted: null,
        origin,
        printed: { is: "none" },
      } as const;
      const { filing } = await w.done("ann", fileToDocket, { states, rests: { document, came: null } });
      const { told } = await prepared(w, { place: "filing", filing });
      assert.deepEqual(told.contacts.found, [
        { is: "email", in: "says", words: "jane@mail.example" },
        { is: "street_address", in: "origin", words: "412 Elm Street" },
      ]);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "the address that a document was captured at is stated without a street address in it, unless it was public there":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const says = "We held this notice.";
      const stated = async (document: InformationId) => {
        const on = { document, origin: null, printed: { is: "none" } } as const;
        const asked = { place: "disclosure", case: of, edition: 1, says, drafted: null, document: on } as const;
        const made = await prepared(w, { ...asked, answers: null });
        const { captured } = bodyOf(made, "disclosure");
        return [captured?.origin, captured?.archived, made.told.contacts.found.length];
      };
      const where = { address: "https://files.example/permits/412-Elm-Street.txt" };
      const arrival = { came: "given", from: "The Town Clerk's office", where, gave: "office" } as const;
      // No archive is asked: a copy is put there as the team holds one, numbered below its own.
      const find =
        "SELECT name FROM sqlite_master WHERE name LIKE '%intake_attestations__attestation' AND type = 'table'";
      const table = String([...state.storage.sql.exec(find)][0]?.name);
      const saved = (document: string, text: string, n: number, address: string) => {
        const copy = `https://archive.example/web/20240309140503/${address}`;
        state.storage.sql.exec(
          `INSERT INTO "${table}" (attestation, capture, document, kind, service, copy, asked, at) VALUES (?, ?, ?, 'archive_save', 'A stand-in', ?, 'at_capture', '2024-03-09T14:05:03.000Z')`,
          ...[n, sha256(new TextEncoder().encode(text)), document, copy],
        );
        return copy;
      };
      const why = "a street address, a telephone number or an email address stands in it";
      const kept = (site: string) => `${site} (the rest of this address isn't given here, since ${why})`;
      const work = (await w.read("Notice of work.\n", { arrival })) as InformationId;
      saved(work, "Notice of work.\n", -1, where.address);
      assert.deepEqual(await stated(work), [kept("https://files.example"), kept("https://archive.example"), 0]);
      const inbox = { ...arrival, where: { address: "https://files.example/inbox?from=jane%40mail.example" } };
      const mail = (await w.read("Notice of a sale.\n", { arrival: inbox })) as InformationId;
      assert.deepEqual(await stated(mail), [kept("https://files.example"), null, 0]);
      const page = await w.fetched("412-Elm-Street", "Notice of a hearing.\n");
      const open = "https://city.example.org/412-Elm-Street";
      const copy = saved(page, "Notice of a hearing.\n", -2, open);
      assert.deepEqual(await stated(page as InformationId), [open, copy, 1]);
    },
});
