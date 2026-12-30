// The installer built with a release in it, and run as Cloudflare runs it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";
import { installerConfiguration } from "../contract.ts";
import { builtInstaller } from "../src/build/built.ts";
import { readOf, signedRelease, signer } from "./signed.ts";
import { BUILD, there } from "./world.ts";

// canon:15dxk7 — The installer carries the release embedded in it
// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
test("the built installer runs with nothing bound, opens the release in it, and serves its page", async () => {
  const key = signer();
  const files = await signedRelease("1.3.0", key);
  const given = new Map(files).set("main/notes.txt", new TextEncoder().encode("signed by nobody"));
  const asked = { ...BUILD, version: "1.3.0", keys: [key.line] };
  const built = await builtInstaller({ ...asked, read: readOf(given) });
  assert.ok(built.ok, JSON.stringify(built));
  const { files: made } = built.value;
  const carried = [...made.keys()].filter((name) => name.startsWith("release/"));
  assert.equal(carried.length, files.size, "every file that was signed, and no other");
  assert.deepEqual(await builtInstaller({ ...asked, read: readOf(given), address: "http://install.example.org" }), {
    ...{ ok: false, code: "build_malformed", field: "address" },
  });

  const textOf = (name: string): string => new TextDecoder().decode(there(made.get(name)));
  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      modules: [
        ...["worker.js", "program.js"].map((path) => ({ type: "ESModule" as const, path, contents: textOf(path) })),
        ...[...made]
          .filter(([name]) => name.endsWith(".bin"))
          .map(([path, contents]) => ({ type: "Data" as const, path, contents })),
      ],
      compatibilityDate: installerConfiguration.compatibilityDate,
      compatibilityFlags: [...installerConfiguration.compatibilityFlags],
      cf: false,
    }),
  );
  try {
    const gets = async (path: string) => {
      const answer = await runtime.dispatchFetch(`${BUILD.address}${path}`);
      return [answer.status, answer.headers.get("content-type"), await answer.text()] as const;
    };
    const [status, type, page] = await gets("/");
    assert.deepEqual([status, type], [200, "text/html; charset=utf-8"]);
    assert.deepEqual(await gets("/update"), [status, type, page]);
    assert.ok(page.includes("/program/start.js"));
    const [found, script] = await gets("/program/start.js");
    assert.deepEqual([found, script], [200, "text/javascript; charset=utf-8"]);
    for (const nowhere of ["/index.html", "/release/0.bin", "/main/worker.js"])
      assert.equal((await gets(nowhere))[0], 404, nowhere);

    const offers = await runtime.dispatchFetch(`${BUILD.address}/api/offers`, {
      method: "POST",
      headers: { origin: BUILD.address, "content-type": "application/json" },
      body: "null",
    });
    const told = (await offers.json()) as { readonly value?: { readonly release?: string } };
    assert.equal(told.value?.release, "1.3.0", JSON.stringify(told));
  } finally {
    await runtime.dispose();
  }
});
