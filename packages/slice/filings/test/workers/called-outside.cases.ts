// What a document is called in a letter or a packet that leaves the team, by who gave it.
import assert from "node:assert/strict";
import { recordConsent, recordDisclosure } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { calledOutside, FILINGS_PAGE_MAX } from "../../contract.ts";
import { world } from "./world.ts";

const PAGE = "https://harbour.example/minutes";
const LINK = "https://files.example/from-jane/7";
const evidence = { words: "She told me.", cites: null };
const bringing = async (w: World, text: string, name: string | null, gave: "office" | "person", address = LINK) => {
  const [from, who] = gave === "office" ? (["The Town Clerk's office", "bo"] as const) : (["a friend", "ann"] as const);
  return (await bring(w, text, { name, arrival: { came: "given", from, where: { address }, gave } }, who)).document;
};
/** Has ann bring in what somebody gave her, by a link. */
const byPerson = async (w: World, text: string, name: string | null) => {
  const document = await bringing(w, text, name, "person");
  return { document, source: (await givenBySomeone(w, document)) ?? assert.fail("no source") };
};

export const Cases = casesObject({
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "a document leaves the team by no address of a person's, and by no name of theirs where it came otherwise too":
    async (state, env) => {
      const w = world(state, env);
      const called = async (document: string, who: Who = "ann") => {
        const [one] = await w.done(who, calledOutside, { documents: [document] });
        assert.equal(one?.document, document);
        return [one?.name, one?.address, one?.linkKept];
      };
      const { document: page } = await capture(w, PAGE, "The minutes of May.");
      assert.deepEqual(await called(page), [null, PAGE, false]);

      const linked = await byPerson(w, "A lease of the pier.", null);
      assert.deepEqual(await called(linked.document), [null, null, false]);
      const named = await byPerson(w, "A deed of the pier.", "deed.txt");
      assert.deepEqual(await called(named.document), ["deed.txt", null, false]);
      // One who may be named gives the document its name too, and their link stays theirs.
      const { entry } = await w.done("ann", recordDisclosure, {
        ...{ source: named.source, revealed: { kind: "name", value: "Rosa Diaz" }, revealing: { how: "source" } },
        ...{ knownTo: "team", publicAt: null, evidence, readers: ["ann"], supersedes: null, confirms: null },
      });
      const to = { detail: { entry }, audience: "public" } as const;
      await w.done("ann", recordConsent, { source: named.source, to, given: at(w.clock.now()), evidence });
      assert.deepEqual(await called(named.document), ["deed.txt", null, false]);

      // What an office gave as well goes by the office's name and address, and by nothing of whoever gave it first.
      const map = await byPerson(w, "A map of the pier.", "map from jane.txt");
      await w.pass(SECOND);
      assert.equal(await bringing(w, "A map of the pier.", "map.txt", "office", `${PAGE}/map`), map.document);
      assert.deepEqual(await called(map.document), ["map.txt", `${PAGE}/map`, false]);

      const shared = await bringing(w, "The fees.", null, "office", "https://www.dropbox.com/s/k3y/fees.pdf");
      assert.deepEqual(await called(shared), [null, "https://www.dropbox.com", true]);

      const { document: limited } = await bring(w, "A note on the pier.", { name: "note.txt", limitedTo: [TIPS] });
      assert.deepEqual(await called(limited), ["note.txt", null, false]);
      assert.deepEqual(await called(limited, "cy"), [null, null, false]);
      const documents = Array.from({ length: FILINGS_PAGE_MAX + 1 }, () => page);
      assert.equal(await w.refused("ann", calledOutside, { documents }), "arguments_malformed");
    },
});
