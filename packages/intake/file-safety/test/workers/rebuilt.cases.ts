// A team's copy put back into an empty store with files of its own, over the real capture: every file is scanned there,
// each document comes into use or stays out of it as its files are found, and what is in use reads as it did.
import assert from "node:assert/strict";
import { partsOf } from "@civicsmith/intake-gathering";
import { companionOf, digestsOf, linksOf } from "@civicsmith/intake-review";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import * as kernelStore from "@civicsmith/kernel-store";
import { putFile, readFile } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { captureFamilyRebuilds } from "@civicsmith/world-capture";
import { judgeBytes, readForUse, soundSince } from "../../contract.ts";
import { at, foundAs, PAGE, value, type World, world } from "./support.ts";

const BY = "@civicsmith/slice-restore";

/** What a member reads of a page in use, but for when it was made. */
async function pageRead(w: World, document: Id<string>) {
  const ann = await w.as("ann");
  const looked = value(await companionOf(w.reviewing, ann, document));
  return {
    looked: { ...looked, made: null },
    digests: value(digestsOf(w.reviewing, ann, document)),
    parts: (await w.done("ann", partsOf, { document, after: null, limit: 50 })).items,
    links: (await w.done("ann", linksOf, { document, after: null, limit: 50 })).items.map(({ written, partition }) => [
      written,
      partition,
    ]),
  };
}

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
  // canon:1a42tc — The intake package keeps a capture as evidence at once, and releases it to use only after a verdict
  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  "in a copy put back every file is scanned, and pages, parts and files are in use and read as they did": async (
    state,
    env,
  ) => {
    const old = await world(state, env);
    old.scanner.say("clamav", "bad", foundAs("Win.Test"));
    old.net.on("https://records.example.gov/seal.png", { headers: { "content-type": "image/png" }, body: "a seal" });
    const page = await old.fetched(
      "ann",
      PAGE,
      '<!doctype html><html><head><title>t</title></head><body><img src="/seal.png"><a href="/agenda">agenda</a></body></html>',
      "text/html",
    );
    const minutes = await old.bring("ann", "the minutes");
    const bad = await old.scanned("ann", "bad", { name: "bad.txt" });
    await old.settle();
    const read = await pageRead(old, page);
    assert.equal(read.parts[0]?.heldFrom, null);
    // One whose bytes were others as the copy was taken, and are its own where that is put back.
    const mended = await old.scanned("ann", "altered as the copy was taken");
    const { raw } = old.start;
    Object.assign(old.start, { raw: { ...raw, size: async () => ({ ok: true, value: 1 }) } });
    await judgeBytes(old.safety, await old.as("ann"), mended, null, at(old.clock.now()));
    Object.assign(old.start, { raw });
    const late = await old.bring("ann", "brought as the copy was taken");
    assert.equal(await old.why(late), "awaiting_scan");
    const [badly, wasSeal] = [await old.why(bad), sha256("a seal")];
    assert.notEqual(badly, null);

    const copy = takeCopy(kernelStore, state, old.store, BY);
    const digests = [
      ...new Set((copy.rows["corpus/intake-captured-files/named"] ?? []).map((row) => String(row.capture))),
    ];
    const files = await Promise.all(
      digests.map(async (digest) => {
        const whole = value(await readFile(old.captured, digest as Sha256Hex, { offset: 0, length: 10_000 }));
        return [digest as Sha256Hex, whole.bytes] as const;
      }),
    );
    await state.storage.deleteAll();

    const w = await world(state, env, { startedAt: old.clock.now(), newFiles: true });
    w.scanner.say("clamav", "bad", foundAs("Win.Test"));
    putBack(kernelStore, w.store, BY, copy);
    for (const [digest, bytes] of files) value(await putFile(w.captured, digest, bytes));
    for (const each of captureFamilyRebuilds(w.family)) rebuilt(each);
    // What was found in the earlier copy stands until each is scanned here; what was never scanned waits.
    const ann = await w.as("ann");
    const readMinutes = () => readForUse(w.safety, ann, minutes, null, { offset: 0, length: 100 });
    for (const document of [page, minutes]) assert.equal(await w.why(document), null);
    assert.equal(new TextDecoder().decode(value(await readMinutes()).bytes), "the minutes");
    assert.equal(await w.why(bad), badly);
    assert.equal(await w.why(late), "awaiting_scan");
    assert.equal(await w.why(mended), "file_altered");
    assert.equal(w.scanner.calls.length, 0, "nothing is scanned yet");
    const putBackAt = at(w.clock.now());
    await arm(w.start.scheduler);
    await w.settle();

    const scanned = w.scanner.calls
      .filter(({ method }) => method === "scan")
      .flatMap(({ given: [targets] }) =>
        (targets as readonly { readonly digest: string }[]).map(({ digest }) => digest),
      );
    assert.deepEqual([...new Set(scanned)].sort(), digests.sort(), "each is scanned here, whatever was found before");
    for (const document of [page, minutes, late, mended]) assert.equal(await w.why(document), null);
    assert.equal(await w.why(bad), badly);
    assert.ok((soundSince(w.safety, mended, null) ?? "") >= putBackAt, "what was read of it before is of other bytes");
    assert.equal(soundSince(w.safety, minutes, null), null);
    assert.equal((await w.use("ann", page, wasSeal)).use, "released");
    const { bytes } = value(await readMinutes());
    assert.equal(new TextDecoder().decode(bytes), "the minutes");
    assert.deepEqual(await pageRead(w, page), read);
    assert.deepEqual(
      w.net.asked().filter((address) => address.startsWith("https://records.example.gov")),
      [],
    );
  },
});
