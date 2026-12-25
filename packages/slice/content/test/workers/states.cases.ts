// What a passage and a member's own account go through, each from its beginning to its removal, walked state by state.
import assert from "node:assert/strict";
import { judgeBytes } from "@civicsmith/intake-file-safety";
import { type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attestText,
  type ContentShown,
  cite,
  contentNamed,
  contentOfDocument,
  contentWhere,
  expungeObservation,
  markCitable,
  materialHeld,
  observationsChangedAfter,
  openObservation,
  readContent,
  readObservation,
  recordObservation,
  registerObservationForgetter,
  staleAfter,
  withdrawAttestation,
  withdrawObservation,
} from "../../contract.ts";
import { pdf, SCAN } from "./made.ts";
import { fakeOcr, id, MINUTE, pkg, TIPS, value, type World, world } from "./support.ts";

const PAGE = { kind: "pdf-page", ref: "page 1", page: 0 };
const PARA = { kind: "doc-para", ref: "¶1", para: 0 };
const SAID = "The gate was chained at noon.";
const WHY = "it may not be held";
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;

const record = (w: World, project: string | null = null) =>
  w.done("bo", recordObservation, {
    words: SAID,
    observedAt: "2026-12-20",
    where: null,
    basis: "I stood there",
    relays: null,
    project,
    draft: null,
  });

export const Cases = casesObject({
  // canon:ymz66d — Content is never rewritten, and is removed only when its record is purged
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  // canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
  // canon:jzrssh — When the chain moves, an attestation becomes stale and is not deleted
  "a piece is never rewritten, whatever its document goes through, and says at each step how it stands": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const [first, second] = [ocr.state.engine, { ...ocr.state.engine, version: "9.9.9" }];
    ocr.say("page 0", ["The fee is 40"]);
    const file = pdf([SCAN]);
    const document = await w.read(file);
    const ann = await w.as("ann");
    const listed = async () =>
      (await w.done("ann", contentOfDocument, { document, after: null, limit: 9 })).items.length;
    const sought = { stale: null, madeBy: null, cap: null, how: null, cited: null, document: null, words: null };
    value(contentWhere(w.contents, ann, { ...sought, place: "pdf-page" }, null, 9));
    assert.equal(await listed(), 0, "a search makes none");

    const marked = await w.done("ann", markCitable, { document, place: PAGE, quote: null });
    const { address } = marked;
    const piece = { document: id(document), address };
    const read = () => w.done("ann", readContent, piece);
    /** Whether it is stale, is of the current reading, has a standing attestation, and rests on an earlier reading. */
    const stands = async (): Promise<string> => {
      const { stale, current, standing } = await read();
      const [named] = contentNamed(w.contents, ann, [piece]);
      const said = [stale && "stale", current && "current", standing.attested && "attested"];
      return [...said, named?.earlierSince !== null && "earlier"].filter(Boolean).join(" ");
    };
    const attest = async (): Promise<string> => {
      const { text, attestations } = await read();
      const shown = "digest" in text ? text.digest : "";
      const before = attestations.length;
      const { attestations: made } = await w
        .done("bo", attestText, { ...piece, shown, compared: "I read it beside the scan" })
        .then(read);
      assert.equal(made.length, before + 1);
      return String(made.at(-1)?.attestation);
    };
    let told = staleAfter(w.contents, null, 9);
    /** Whether the feed tells of the piece anew. */
    const isTold = (): boolean => {
      told = staleAfter(w.contents, told.next, 9);
      return told.stale.some((one) => one.address === address);
    };
    assert.equal(await stands(), "current");
    assert.equal(value(await cite(w.contents, await w.as("run"), id(document), PAGE)).address, address);
    assert.deepEqual([await listed(), (await read()).madeBy], [1, "member"]);

    const one = await attest();
    assert.equal(await stands(), "current attested");
    await w.done("bo", withdrawAttestation, { attestation: one, reason: "I looked at another page" });
    assert.equal(await stands(), "current");
    await attest();
    await w.again(document);
    assert.deepEqual([await stands(), isTold()], ["current attested", false], "the same chain again");

    ocr.state.engine = second;
    await w.again(document, [0]);
    const since = contentNamed(w.contents, ann, [piece])[0]?.earlierSince;
    assert.deepEqual([await stands(), isTold()], ["stale earlier", true]);
    assert.ok(since !== null && since !== undefined && Date.parse(since) <= w.clock.now());
    ocr.state.engine = first;
    await w.again(document, [0]);
    assert.deepEqual([await stands(), isTold()], ["stale current", false], "its chain again");
    await attest();
    assert.equal(await stands(), "stale current attested");

    const digest = sha256(file);
    /** Has the storage hold other bytes in the place of the file's, and has that found, which clears the text. */
    const store = async (bytes: Uint8Array) => {
      const { objects } = await env.FILES.list();
      for (const { key } of objects) if (key.includes(digest)) await env.FILES.put(key, bytes);
    };
    await store(new Uint8Array(file.length));
    const from = new Date(w.clock.now()).toISOString() as Instant;
    w.clock.advance(MINUTE);
    const judged = await judgeBytes(w.safety, await w.as("scheduler"), id(document), digest, from);
    assert.deepEqual(judged, { ok: true, value: "altered" });
    await w.settle();
    assert.deepEqual([await stands(), isTold()], ["stale earlier", true], "its text cleared");
    const out = await read();
    assert.ok(out.heldFrom !== null);
    assert.deepEqual(out.text, { words: null, why: "held" });
    assert.equal(out.attestations.at(-1)?.stale, true);
    await store(file);
    await w.pass(2 * 24 * 60 * MINUTE);
    const back = await read();
    assert.deepEqual([await stands(), isTold(), back.text.words], ["stale current", false, "The fee is 40"]);
    /** What a piece's row says of it, which nothing above has changed. */
    const written = ({ stale: _, standing: __, ...one }: ContentShown) =>
      Object.fromEntries(
        Object.keys(marked).flatMap((key) => (key in one ? [[key, one[key as keyof typeof one]]] : [])),
      );
    assert.deepEqual(written(back), written(marked));

    await w.expunge(document);
    assert.equal(await w.refused("ann", readContent, piece), "content_unknown");
    assert.deepEqual(contentNamed(w.contents, ann, [piece]), [null]);
  },
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:wtjztg — The evidence stays shared, with named exceptions
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  "an account goes from recorded to removed, and each package that keeps its id is told in that commit, or none is":
    async (state, env) => {
      const [keeper, other] = [pkg("slice-keeper"), pkg("slice-other")];
      const w = await world(state, env, { forgetters: [keeper] });
      const { observation } = await record(w, TIPS);
      const seen = async (who: "ann" | "cy") => w.refused(who, readObservation, { observation });
      assert.deepEqual([await seen("ann"), await seen("cy")], ["accepted", "observation_unknown"]);
      await w.done("bo", openObservation, { observation, reason: "the project has ended" });
      assert.equal(await seen("cy"), "accepted");
      assert.equal(value(await cite(w.contents, await w.as("ann"), observation, PARA)).withdrawn, false);

      assert.deepEqual(observationsChangedAfter(w.contents, null, 9), { changes: [], next: null });
      await w.done("bo", withdrawObservation, { observation, reason: "I had the wrong day" });
      const withdrawn = observationsChangedAfter(w.contents, null, 9);
      assert.deepEqual(
        withdrawn.changes.map((one) => [one.observation, one.did]),
        [[observation, "withdrawn"]],
      );
      w.here.left.add("bo");
      assert.deepEqual((await w.done("cy", readObservation, { observation })).words, SAID);
      assert.deepEqual(materialHeld(w.contents, observation), { is: "observation" });

      const asked = { observation, ground: UNLAWFUL, reason: WHY };
      await assert.rejects(w.ask("cy", expungeObservation, asked), TypeError);
      const forgotten: JsonValue[] = [];
      let fails = true;
      const forget: Parameters<typeof registerObservationForgetter>[2] = (_tx, one, ground, by, hold) => {
        if (fails) throw new Error("it could not be forgotten");
        forgotten.push([one, ground.ground, by, hold.stands]);
      };
      const unnamed = registerObservationForgetter(w.contents, other, forget);
      assert.equal(!unnamed.ok && unnamed.code, "observation_forgetter_unexpected");
      value(registerObservationForgetter(w.contents, keeper, forget));
      const twice = registerObservationForgetter(w.contents, keeper, forget);
      assert.equal(!twice.ok && twice.code, "observation_forgetter_registered");
      await assert.rejects(w.ask("cy", expungeObservation, asked), /could not be forgotten/);
      assert.deepEqual(await seen("cy"), "accepted", "a throw leaves it whole");
      assert.deepEqual(observationsChangedAfter(w.contents, withdrawn.next, 9).changes, []);
      fails = false;
      await w.done("cy", expungeObservation, asked);
      assert.deepEqual(forgotten, [[observation, "unlawful_to_hold", "cy", false]]);
      assert.equal(await seen("cy"), "observation_unknown");
      assert.equal(materialHeld(w.contents, observation), null);
      assert.deepEqual(
        observationsChangedAfter(w.contents, withdrawn.next, 9).changes.map(({ position: _, at: __, ...one }) => one),
        [{ observation, did: "expunged", ground: UNLAWFUL, by: "cy" }],
      );
    },
});
