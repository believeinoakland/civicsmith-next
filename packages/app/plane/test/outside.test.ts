// What reaches outside the program, over bindings and a network that stand in for the platform's: what each answer, and
// each lack of one, is taken for.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { pinnedEngine } from "@civicsmith/fleet-sheet-worker";
import type { Calibration } from "@civicsmith/intake-acquisition";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { StoreName } from "@civicsmith/kernel-store";
import type { Installed, Release } from "../contract.ts";
import { fleetOf, ownHosts, ownNetwork, partsProbe, redactorOf, sheetEngine } from "../src/outside.ts";

const utf8 = (text: string) => new TextEncoder().encode(text);
const release = { build: "R9", interfaceBuildAt: "/release/build.txt" } as Release;

// ---- the team's own hosts and network ----

test("the team's own hosts are its address, the host it claimed and those it lists, and unknown with no address", () => {
  const installed = (more: Partial<Installed>) => more as Installed;
  const claimed = () => "claimed.example.org";
  assert.equal(ownHosts(installed({ OWN_HOSTS: "a.example.org" }), claimed), null);
  assert.equal(ownHosts(installed({ ADDRESS: "team.example.org" }), claimed), null, "an address with no scheme");
  const ADDRESS = "https://team.example.org";
  assert.deepEqual(ownHosts(installed({ ADDRESS, OWN_HOSTS: " a.example.org,, b.example.org " }), claimed), [
    "team.example.org",
    "claimed.example.org",
    "a.example.org",
    "b.example.org",
  ]);
  assert.deepEqual(
    ownHosts(installed({ ADDRESS }), () => null),
    ["team.example.org"],
  );
});

test("a request of the program's own follows no redirect, and one with no answer says why", async (t) => {
  const server = createServer((request, response) => {
    if (request.url === "/slow") return;
    response.writeHead(302, { location: "/elsewhere", "x-asked": String(request.headers["x-asked"]) }).end("moved");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.closeAllConnections());
  t.after(() => server.close());
  const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const asked = (address: string) =>
    ({ address, method: "GET", headers: [{ name: "x-asked", value: "yes" }], body: null }) as never;

  const moved = await ownNetwork(asked(`${at}/`), 5_000);
  assert.ok("status" in moved);
  const header = (name: string) => moved.headers.find((one) => one.name === name)?.value;
  assert.deepEqual([moved.status, header("location"), header("x-asked")], [302, "/elsewhere", "yes"]);
  assert.deepEqual(await ownNetwork(asked(`${at}/slow`), 50), { unanswered: "no_answer" });
  assert.deepEqual(await ownNetwork(asked("http://127.0.0.1:1/"), 5_000), { unanswered: "unreachable" });
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("Too many subrequests by single Worker invocation.");
  });
  assert.deepEqual(await ownNetwork(asked(`${at}/`), 5_000), { unanswered: "requests_spent" });
});

// ---- the redactor ----

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a redacted copy is made of the bytes read, without what was removed, or is refused with where it still shows", async () => {
  const made = async (text: string, kind = "personal", stays: readonly string[] = [], isPublic = false) => {
    const file = utf8(text);
    const document = "INFO-2026-1" as Id<"INFO">;
    const original = { document, sha256: "0".repeat(64) as Sha256Hex, mediaType: "text/plain", bytes: file.length };
    const read = async (offset: number, length: number) => file.slice(offset, offset + length);
    const extent = { kind: "doc-para", ref: "¶1", para: 0 };
    const removal = { place: { at: "extent", extent, chars: [5, 17] }, class: kind, reason: "A home number." };
    return redactorOf((asked) => isPublic && asked === document)(original, read as never, [removal] as never, stays);
  };
  const copy = await made("Call 510-555-0147 now\n\nThe end.");
  assert.ok(copy.ok, JSON.stringify(copy));
  const text = new TextDecoder().decode(copy.value.bytes);
  assert.ok(!text.includes("510-555-0147") && text.endsWith("The end."), text);
  const again = await made("Call 510-555-0147 now\n\nOr 510-555-0147, again.");
  assert.ok(!again.ok && again.code === "still_shown");
  assert.deepEqual(
    again.shownAt?.map((place) => (place as { readonly para: number }).para),
    [1],
  );
  assert.deepEqual(again.stands, [{ key: "5105550147", says: "510-555-0147", mayStay: true, at: [0], many: 1 }]);
  // A member may say of words that they stay, but not of a way to reach somebody in a document that wasn't public.
  const stays = ["5105550147"];
  const twice = "Call 510-555-0147 now\n\nOr 510-555-0147, again.";
  assert.ok((await made(twice, "other", stays)).ok);
  const never = await made(twice, "contact", stays);
  assert.ok(!never.ok && never.code === "still_shown");
  assert.ok((await made(twice, "contact", stays, true)).ok);
});

// ---- the spreadsheet engine ----

const answeredBy = { build: "2", engine: pinnedEngine };
const CAPTURE = "ab".repeat(32) as Sha256Hex;

/** The engine over a worker that answers what is given. */
function engineOver(answer: object, calibration: object | null = null) {
  const asked: string[] = [];
  const SHEET_WORKER = {
    fetch: async (_: string, init?: { body?: string }) => {
      asked.push(init?.body ?? "");
      return { status: 200, json: async () => answer };
    },
  };
  const engine = sheetEngine(
    fleetOf({ SHEET_WORKER } as unknown as Installed),
    "team" as StoreName,
    () => calibration as Calibration | null,
  );
  assert.ok(engine !== null);
  return { engine, asked };
}

// canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
test("an error every program gives is a cell's value, one of this engine's own is a cell not computed, and a doubt is told", async () => {
  const cell = { sheet: "S", cell: "A1", formula: "=1", volatile: false, doubt: null };
  const error = { kind: "error", function: null, via: null, message: null };
  const lacking = { cause: "unsupported-function", function: "FOOBAR", via: null };
  const cells = [
    { ...cell, result: { kind: "number", value: "1.5" } },
    { ...cell, result: { ...error, error: "#DIV/0!", cause: "undetermined" } },
    { ...cell, result: { ...error, error: "#CIRC!", cause: "circular" } },
    { ...cell, volatile: true, result: { kind: "text", value: "x" }, doubt: lacking },
  ];
  const counts = { formulaCells: 4, errors: 2, doubted: 1, volatile: 1, spillCells: 0 };
  const { engine, asked } = engineOver({ ok: true, ...answeredBy, macrosPresent: false, counts, cells });
  const said = await engine.recompute(CAPTURE);
  assert.ok(said.cells.ok, JSON.stringify(said));
  assert.deepEqual(
    said.cells.value.map(({ value, kind, cannotCompute, doubt, volatile }) => [
      value,
      kind,
      cannotCompute,
      doubt,
      volatile,
    ]),
    [
      ["1.5", "number", null, null, false],
      ["#DIV/0!", "error", null, null, false],
      [null, null, "circular", null, false],
      ["x", "text", null, "unsupported-function", true],
    ],
  );
  assert.equal(JSON.parse(asked[0] ?? "").digest, CAPTURE);
});

// canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
test("the engine that answered is named with its agreement as measured, on a refusal too, and none where none answered", async () => {
  const refusal = { ok: false, code: "not-enabled", ...answeredBy };
  const measured = { scores: { cells: "99.1%", workbooks: "97%" }, at: "2026-12-01T10:00:00Z" };
  const { name, version } = pinnedEngine;
  const agreement = { cells: "99.1%", workbooks: "97%", measuredOn: "2026-12-01" };
  const refused = { ok: false, code: "not-enabled" };
  assert.deepEqual(await engineOver(refusal, measured).engine.recompute(CAPTURE), {
    engine: { name, version, agreement },
    cells: refused,
  });
  assert.deepEqual(await engineOver(refusal, { ...measured, scores: { cells: "99.1%" } }).engine.recompute(CAPTURE), {
    engine: { name, version, agreement: null },
    cells: refused,
  });
  assert.deepEqual(await engineOver({ is: "no answer of the worker's" }).engine.recompute(CAPTURE), {
    engine: null,
    cells: { ok: false, code: "answer-unreadable" },
  });
  assert.equal(
    sheetEngine(fleetOf({} as Installed), "team" as StoreName, () => null),
    null,
  );
});

// ---- the report on each part ----

const MEMBERS = [
  "BROWSER",
  "FILE_SCANNER",
  "ARCHIVE_WORKER",
  "PDF_WORKER",
  "OCR_WORKER",
  "SHEET_WORKER",
  "KEYHOLDER",
  "AI_TESTER",
];
const bucket = { head: async () => null };

/** What the probe says of every part, each as its name, its build and its binding. */
async function reported(env: Readonly<Record<string, unknown>>) {
  const installed = { CAPTURES: bucket, PUBLISHED: bucket, ...env } as unknown as Installed;
  const said = await partsProbe(installed, release, fleetOf(installed))();
  return said.map((one) => [one.part === "fleet_member" ? one.name : one.part, one.build, one.binding]);
}
const assets = (answer: () => Response) => ({ ASSETS: { fetch: async () => answer() } });

// canon:cwnwzn — An instance reports which build each part serves and whether its bindings are healthy
test("a part that does not answer is reported so, whichever way it fails, and one not installed is not reported", async () => {
  const failing: Readonly<Record<string, () => Promise<Response>>> = {
    throws: async () => Promise.reject(new Error("no worker")),
    "answers an error": async () => new Response("error 1102", { status: 500 }),
    "answers something else": async () => Response.json({ hello: "there" }),
  };
  const names = [
    "browser",
    "file-scanner",
    "archive-worker",
    "pdf-worker",
    "ocr-worker",
    "sheet-worker",
    "keyholder",
    "ai-tester",
  ];
  for (const [how, fetch] of Object.entries(failing)) {
    const said = await reported(Object.fromEntries(MEMBERS.map((name) => [name, { fetch }])));
    assert.deepEqual(
      said.slice(6),
      names.map((name) => [name, null, "unhealthy"]),
      how,
    );
  }
  const lost = { head: async () => Promise.reject(new Error("no bucket")) };
  assert.deepEqual(await reported({ PUBLISHED: lost }), [
    ["main", "R9", "healthy"],
    ["store", "R9", "healthy"],
    ["captured_files", null, "healthy"],
    ["published_files", null, "unknown"],
    ["interface", null, "unhealthy"],
    ["front_page", null, "unhealthy"],
  ]);
  const answering = { ok: false, code: "route-unknown", ...answeredBy };
  const tester = { build: "T3", container: true, keyholder: true, seals: "ready", service: true };
  const json = (body: object) => ({
    fetch: async () => Response.json(body, { headers: { "x-answered-by": "ai-tester" } }),
  });
  const said = await reported({ SHEET_WORKER: json(answering), AI_TESTER: json(tester) });
  assert.deepEqual(said.slice(6), [
    ["sheet-worker", "2", "unhealthy"],
    ["ai-tester", "T3", "healthy"],
  ]);
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("the interface and the front page are reported at the build their own files state, and at none where they state none", async () => {
  const pages = async (answer: () => Response) => (await reported(assets(answer))).slice(4, 6);
  const both = (build: string | null, binding: string) => [
    ["interface", build, binding],
    ["front_page", build, binding],
  ];
  assert.deepEqual(await pages(() => new Response("R8\n")), both("R8", "healthy"));
  assert.deepEqual(await pages(() => new Response("<!doctype html><title>Home</title>")), both(null, "unhealthy"));
  assert.deepEqual(await pages(() => new Response("none", { status: 404 })), both(null, "unhealthy"));
});
