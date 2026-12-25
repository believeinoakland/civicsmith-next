// What becomes of a call whose document is lost to it while it waits.
import assert from "node:assert/strict";
import { markCitable } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import { coverDocument, printedDetails, registerTranslator, translateContent } from "../../contract.ts";
import { DAY, DUES, everyRow, id, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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
});
