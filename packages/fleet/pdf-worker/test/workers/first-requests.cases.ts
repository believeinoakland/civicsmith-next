// Requests that all find the worker with no engine loaded. In a file of their own, so that nothing loads it before
// them: each file of cases starts one runtime, in which every object shares the worker's modules.

import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { pdfWorker } from "../../contract.ts";
import worker, { type Env } from "../../src/worker.ts";
import { digestOf, linesOf, textPdf } from "./pdf.ts";

const reads = "a request of its own reads a file";

export const Cases = casesObject({
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "separate requests that are together the first to load the engine are each answered": async (_state, env) => {
    // A call to another object is a request of its own, which cannot await what another request began.
    const others = Array.from(
      { length: 8 },
      () => env.CASES.get(env.CASES.newUniqueId()) as unknown as { run(name: string): Promise<void> },
    );
    await Promise.all(others.map((other) => other.run(reads)));
  },

  [reads]: async () => {
    const bytes = textPdf([linesOf(0), linesOf(1)]);
    const file = new Response(bytes);
    const store = { get: async () => ({ size: bytes.length, arrayBuffer: () => file.arrayBuffer() }) };
    const env = { CAPTURES: store as unknown as NonNullable<Env["CAPTURES"]> };
    const client = pdfWorker({
      fetch: (url, init) => worker.fetch(new Request<unknown, IncomingRequestCfProperties>(url, init), env),
    });
    const read = await client.readText({ capture: digestOf(bytes), namespace: "bio" });
    assert.ok(read.ok);
    assert.deepEqual(
      read.pages.map((page) => page.text),
      [linesOf(0).join("\n"), linesOf(1).join("\n")],
    );
  },
});
