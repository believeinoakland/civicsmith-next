// Which release the installer takes in, and how what it carries is read again.
import assert from "node:assert/strict";
import { test } from "node:test";
import { gzipSync } from "node:zlib";
import { installerConfiguration, releaseToEmbed } from "../contract.ts";
import { deployedAs } from "../src/build/built.ts";
import { unpacked } from "../src/carried.ts";
import { readOf, signedRelease, signer } from "./signed.ts";

// canon:ga2tfk — The installer refuses a release that no key on its list signed
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
// canon:15dxk7 — The installer carries the release embedded in it
test("only a release that is signed, whole, of the version asked for and able to be handed over is taken in", async () => {
  const key = signer();
  const files = await signedRelease("1.3.0", key);
  const refused = (why: string) => ({ ok: false, code: "release_refused", why });
  const taken = await releaseToEmbed(readOf(files), "1.3.0", [key.line]);
  assert.ok(taken.ok, JSON.stringify(taken));
  assert.equal(taken.value.version, "1.3.0");

  assert.deepEqual(await releaseToEmbed(readOf(files), "1.4.0", [key.line]), {
    ...{ ok: false, code: "version_other", holds: "1.3.0" },
  });
  const unknown = refused("signature_refused statement unknown-key");
  assert.deepEqual(await releaseToEmbed(readOf(files), "1.3.0", [signer().line]), unknown);
  assert.deepEqual(await releaseToEmbed(readOf(files), "1.3.0"), unknown, "the release's own keys signed none of this");

  const altered = new Map(files).set("agent/worker.js", new TextEncoder().encode("// another"));
  assert.deepEqual(await releaseToEmbed(readOf(altered), "1.3.0", [key.line]), refused("file_altered agent/worker.js"));
  // Nobody could ask a copy of it what it runs, nor claim it.
  const mute = await signedRelease("1.3.0", key, {});
  assert.deepEqual(await releaseToEmbed(readOf(mute), "1.3.0", [key.line]), refused("credentials_unnamed"));
});

test("what is carried comes out as it went in, and what doesn't unpack can't be had", async () => {
  const bytes = new Uint8Array(300_000).map((_, at) => at % 251);
  const packed = new Uint8Array(gzipSync(bytes)).buffer;
  const read = unpacked({ "main/worker.js": packed, "main/half.js": packed.slice(0, 200) });
  assert.deepEqual(await read("main/worker.js"), bytes);
  for (const place of ["main/half.js", "main/none.js", "constructor"]) assert.equal(await read(place), null, place);
});

// canon:6y1stn — The installer holds nothing of any team's; its configuration has an empty list of bindings, and a test asserts it
test("nothing is bound to the installer, and it keeps no log of requests", () => {
  assert.deepEqual([installerConfiguration.bindings, installerConfiguration.requestLogs], [[], false]);
  const own = deployedAs("https://install.example.org");
  // Whatever it could be bound to would be a field more.
  assert.deepEqual(
    Object.keys(own).sort(),
    ["compatibility_date", "compatibility_flags", "logpush", "main", "name", "no_bundle"].concat(
      ...["observability", "preview_urls", "routes", "rules", "workers_dev"],
    ),
  );
  assert.deepEqual([own.observability, own.logpush, own.preview_urls], [{ enabled: false }, false, false]);
  assert.deepEqual([own.workers_dev, own.routes], [false, [{ pattern: "install.example.org", custom_domain: true }]]);
  const there = deployedAs("https://installer.port.workers.dev");
  assert.deepEqual([there.name, there.workers_dev, there.routes], ["installer", true, undefined]);
});
