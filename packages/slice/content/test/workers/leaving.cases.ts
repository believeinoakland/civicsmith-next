// What leaves with a document that is expunged or purged, what an export carries, and what a copy put back does.
import assert from "node:assert/strict";
import { documentStanding, heldDocument, linksOf, releaseDocuments, reviewForRelease } from "@civicsmith/intake-review";
import { approveRedaction, redactDocument, redactionsOf } from "@civicsmith/intake-withholding";
import { arm } from "@civicsmith/kernel-scheduler";
import { parseStoreName, purge, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attestText,
  carry,
  contentRebuild,
  markCitable,
  markPhoto,
  photoMarks,
  readContent,
  staleAfter,
  typePart,
  withdrawAttestation,
  withdrawMark,
} from "../../contract.ts";
import { authored, photo } from "./images.ts";
import { pdf, SCAN } from "./made.ts";
import { DAY, everyRow, fakeOcr, id, value, type World, world } from "./support.ts";

const WORD = "quibblesome";
const PARA = { kind: "doc-para", ref: "¶1", para: 0 };
const PAGE = { kind: "pdf-page", ref: "page 1", page: 0 };

async function attest(w: World, document: string, address: string) {
  const { text } = await w.done("bo", readContent, { document, address });
  const shown = "digest" in text ? text.digest : "";
  return w.done("bo", attestText, { document, address, shown, compared: `${WORD} against the page` });
}

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an expunged document takes its pieces, typings, attestations, marks and copies with it, leaving tombstones": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(authored(`It was ${WORD}`, "Ada"));
    const kept = await w.read("Other words.\n");
    const mine = await w.done("ann", markCitable, { document, place: PARA, quote: null });
    const other = await w.done("ann", markCitable, { document: kept, place: PARA, quote: null });
    await w.done("ann", typePart, { document, place: PARA, typed: WORD });
    const attested = await attest(w, document, mine.address);
    const [made] = (await w.done("ann", readContent, { document, address: attested.address })).attestations;
    const taken = { attestation: String(made?.attestation), reason: `it was ${WORD}` };
    await w.done("bo", withdrawAttestation, taken);
    const shot = await w.read(await photo(8, 8));
    const area = { box: [0, 0, 2, 2] as const, shows: "staff" as const, reason: WORD };
    const marked = await w.done("ann", markPhoto, { document: shot, areas: [area] });
    await w.done("ann", withdrawMark, { mark: marked.marks[0]?.mark ?? "", reason: WORD });
    await w.done("ann", markPhoto, { document: shot, areas: [] });
    assert.ok(everyRow(w).includes(WORD));
    const files = w.files.derived().length;
    for (const one of [document, shot]) await w.expunge(one);
    const rows = everyRow(w);
    for (const gone of [WORD, document, shot]) assert.ok(!rows.includes(gone), `${gone} is still held`);
    const left = tombstones(w.start.store, 0, 1000).tombstones.map(({ table }) => String(table));
    for (const table of ["piece", "typing", "attestation", "attestation_withdrawn", "mark", "mark_withdrawn"])
      assert.ok(left.includes(table), `${table} has a tombstone among ${left}`);
    assert.equal(await w.refused("ann", readContent, { document, address: mine.address }), "content_unknown");
    assert.equal(
      (await w.done("ann", readContent, { document: kept, address: other.address })).text.words,
      "Other words.",
    );
    assert.ok(files > 0);
    await w.pass(DAY);
    assert.deepEqual(w.files.derived(), []);
  },
  // What no package of these holds alone: that each lets go of it, from the bytes to a passage, and the copy stands.
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "a page released and redacted leaves nothing of itself anywhere once it is expunged, and its redacted copy stands":
    async (state, env) => {
      const w = await world(state, env);
      const page = (said: string) =>
        `<!doctype html><title>Letter</title><p>It was ${said}.</p><img src="https://city.example.org/${said}.png"><a href="https://city.example.org/${said}">more</a>`;
      const html = { name: `${WORD}.html`, mediaType: "text/html" };
      const arrival = { came: "given", from: `a clerk who was ${WORD}`, where: null } as const;
      const document = await w.read(page(WORD), { ...html, arrival });
      const reason = `I read it, and it is ${WORD}.`;
      const { seen } = await w.done("ann", reviewForRelease, { document });
      const [released] = await w.done("ann", releaseDocuments, {
        documents: [{ document, seen }],
        reason,
        alike: null,
      });
      assert.ok(released?.outcome.ok, JSON.stringify(released));
      await w.done("ann", typePart, { document, place: PARA, typed: WORD });
      const upload = await w.begun("ann", page("covered"), { ...html, name: "copy.html" });
      const removals = [
        { place: { at: "metadata", field: WORD }, class: "identity", reason: "It names somebody." },
      ] as const;
      const { redaction } = await w.done("ann", redactDocument, {
        document,
        removals,
        copy: { made: "by_member", upload },
      });
      await w.settle();
      const { approved } = await w.done("ann", approveRedaction, {
        redaction,
        copyTo: "team",
        reason: "It names nobody any more.",
      });
      const copy = String(approved?.document);
      await w.settle();
      const holds = () =>
        w.state.storage.sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
          .toArray()
          .map(({ name }) => String(name))
          .filter((name) => !name.startsWith("_cf_"))
          .filter((name) =>
            JSON.stringify(w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(WORD),
          );
      for (const owner of [
        "intake_capture",
        "intake_gathering",
        "intake_review",
        "intake_withholding",
        "slice_content",
      ])
        assert.ok(
          holds().some((name) => name.includes(owner)),
          `${owner} holds nothing of it`,
        );
      await w.expunge(document);
      await w.pass(DAY);
      assert.deepEqual(holds(), []);
      assert.equal(await w.refused("ann", heldDocument, { document }), "document_unknown");
      assert.equal(await w.refused("ann", linksOf, { document, after: null, limit: 5 }), "document_unknown");
      assert.equal(await w.refused("ann", redactionsOf, { document }), "document_unknown");
      assert.deepEqual(await w.done("ann", documentStanding, { documents: [document] }), [null]);
      const left = await w.done("ann", heldDocument, { document: copy });
      assert.deepEqual([left.redactedFrom, left.redacted?.withheld.length, left.heldFrom], [null, 1, null]);
      const { items } = await w.done("ann", linksOf, { document: copy, after: null, limit: 5 });
      assert.equal(items[0]?.written, "https://city.example.org/covered");
    },
  // canon:ymz66d — Content is never rewritten, and is removed only when its record is purged
  "a purge of a document clears what is held of it here": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(`${WORD}.\n`);
    await w.done("ann", markCitable, { document, place: PARA, quote: null });
    value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: id(document) }));
    assert.ok(!everyRow(w).includes(WORD));
  },
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  "in a copy put back the feed goes on past the last position given, and the copies are made again": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    ocr.say("page 0", ["The fee is 40"]);
    const document = await w.read(pdf([SCAN]));
    const { address } = await w.done("ann", markCitable, { document, place: PAGE, quote: null });
    ocr.state.engine = { ...ocr.state.engine, version: "9.9.9" };
    await w.again(document, [0]);
    const shot = await w.read(await photo(8, 8));
    await w.done("ann", markPhoto, { document: shot, areas: [] });
    const told = staleAfter(w.contents, null, 5);
    assert.deepEqual(
      told.stale.map((one) => one.address),
      [address],
    );
    w.forget("copy", "copy_file", "covered", "archive", "reached");
    const ann = await w.as("ann");
    assert.deepEqual(await carry(w.contents, ann, [id(shot)], () => []), [{ as: "waiting", is: "photo" }]);
    // Asked again from its start, it comes to the same.
    for (let time = 0; time < 2; time += 1) assert.equal(contentRebuild(w.contents).rebuild(null), null);
    await arm(w.start.scheduler);
    await w.settle();
    assert.equal((await w.done("ann", photoMarks, { document: shot })).copy.is, "made");
    const again = await w.done("ann", markCitable, { document, place: PAGE, quote: null });
    ocr.state.engine = { ...ocr.state.engine, version: "10.0.0" };
    await w.again(document, [0]);
    const next = staleAfter(w.contents, told.next, 5);
    assert.deepEqual(
      next.stale.map((one) => one.address),
      [again.address],
    );
  },
});
