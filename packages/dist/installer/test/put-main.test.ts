// Putting a copy up: a new one, and one that is there already.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LOCK, tagsOf } from "../src/cloudflare/names.ts";
import { isFields, listIn } from "../src/read.ts";
import { boundIn, founder, inShort, MORE } from "./putting.ts";
import { planOf, released } from "./release.ts";
import { HARBOR, refuses, there } from "./world.ts";

const PLAN = planOf({ place: { near: "wnam" }, aiPrograms: ["codex"] });
const IMAGE = (name: string, version: string) => `registry.cloudflare.com/${HARBOR}/${name}:${version}`;
const MEMBERS = ["keyholder", "agent", "ai-tester", "archive-worker", "browser", "file-scanner", "ocr-worker"].concat(
  "pdf-worker",
);

// The old installer's situation S3.
// canon:j89ef9 — The main program is bound to its members in three acts, in a forced order
// canon:s3kdm8 — Each install step is named and reported as it happens
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
test("a new copy is put up step by step, as its release says", async () => {
  const { account, all } = founder();
  const { steps, stopped } = await all({ plan: PLAN });
  assert.equal(stopped, null);
  assert.deepEqual(steps.map(inShort), [
    ...["check done", "file_stores done", "gateways done", "main_first done", "image browser done", "image codex done"],
    ...MEMBERS.map((name) => `member ${name} done`),
    ...["main_bound done", "address done"],
  ]);

  const { workers, holds } = account;
  const main = there(workers.get("harbor"));
  const host = "harbor-keyholder.port.workers.dev";
  assert.deepEqual(boundIn(main), {
    ...{ STORE: "Store", STORE_LOCATION: "wnam", STORE_NAME: "harbor", PROFILES: "[]" },
    ...{ ADDRESS: "https://harbor.port.workers.dev", OWN_HOSTS: host },
    ...{ CAPTURES: "harbor-captured", PUBLISHED: "harbor-published", SEAL_KEY: "secret_text" },
    ...{ SEARCH_GATEWAY: "harbor-search", AGENT: "harbor-agent", BROWSER: "harbor-browser" },
    ...{ FILE_SCANNER: "harbor-file-scanner", KEYHOLDER: "harbor-keyholder", ASSETS: "assets" },
    ...{ AI_TESTER: "harbor-ai-tester", ARCHIVE_WORKER: "harbor-archive-worker" },
    ...{ OCR_WORKER: "harbor-ocr-worker", PDF_WORKER: "harbor-pdf-worker" },
  });
  assert.deepEqual(main.files, ["/index.html", "/program/app.js"]);
  assert.deepEqual([main.isOpen, main.hasPreviews, main.schedules], [true, false, ["* * * * *"]]);
  const agent = there(workers.get("harbor-agent"));
  assert.deepEqual(boundIn(agent), { GATEWAY_ID: "harbor-ai", DESK: "harbor", KEYHOLDER: "harbor-keyholder" });
  assert.deepEqual([agent.isOpen, agent.hasPreviews], [false, false], "a member is reached from nowhere outside");
  assert.equal(boundIn(workers.get("harbor-keyholder"))["INSTALLED"], '{"codex":"0.1.0"}');
  assert.deepEqual(workers.get("harbor-browser")?.containers, [
    { name: "harbor-browser-pages", class_name: "Pages", images: { browser: IMAGE("browser", "1.3.0") } },
  ]);
  assert.deepEqual(holds.made.get("harbor-captured"), { name: "harbor-captured", locationHint: "wnam" });
  assert.deepEqual(holds.providers, [{ slug: "far-ai", name: "Far AI", base_url: "https://api.far.example" }]);
  const scanner = holds.made.get("harbor-file-scanner-scanner");
  assert.deepEqual([scanner?.["max_instances"], scanner?.["scheduling_policy"]], [2, "default"]);
  assert.equal(holds.made.get("harbor-browser-pages")?.["scheduling_policy"], "durable_object");

  // Each secret is drawn for one binding, and no Worker that shows its texts has it.
  const secrets = [main.secrets?.["SEAL_KEY"], workers.get("harbor-browser")?.secrets?.["SEALING_KEY"]].map(there);
  assert.equal(new Set(secrets).size, 2);
  assert.ok(secrets.every((secret) => secret.length === 43));
  const shown = JSON.stringify([...workers.values()].map(({ bindings, tags }) => [bindings, tags]));
  assert.ok(!secrets.some((secret) => shown.includes(secret)));
});

// The old installer's situation S7.
// canon:vxg0er — An update first binds the main program to all the members the copy already has
// canon:dcadhk — Every later upload of the main program restates the store's place and generation the held program carries, and never invents one
// canon:49xw68 — An update never restates a held key that seals members' account references
test("an update leaves the copy's place, secrets and own settings, and draws only what the release adds", async () => {
  const { account, all } = founder();
  await all({ plan: PLAN });
  const { workers } = account;
  // The work ends, the team takes a host of its own, and whoever holds the account sets a credential.
  const before = there(workers.get("harbor"));
  const address = "https://cases.harbor.example";
  workers.set("harbor", {
    ...before,
    tags: tagsOf({ copy: "harbor", part: "main", release: "1.3.0", finished: "a-digest" }),
    bindings: [
      ...before.bindings.map((one) => (isFields(one) && one["name"] === "ADDRESS" ? { ...one, text: address } : one)),
      { type: "secret_text", name: "OPERATOR_TOKEN" },
    ],
    secrets: { ...before.secrets, OPERATOR_TOKEN: "whoever-holds-the-account" },
  });
  workers.delete("harbor-installing");
  workers.delete(LOCK);

  const main = there(MORE.main);
  const link = { name: "LINK_KEY", needed: true, is: "secret", secret: "drawn" } as const;
  const more = { ...MORE, main: { ...main, bindings: [...(main.bindings ?? []), link] } };
  const { steps, stopped } = await all({
    release: released("1.4.0", undefined, more),
    plan: planOf({ do: "update", version: "1.4.0" }),
  });
  assert.equal(stopped, null);
  assert.deepEqual(steps.map(inShort), [
    ...["check done", "file_stores already", "gateways already", "main_first done"],
    ...["image browser done", "image codex done"],
    ...MEMBERS.map((name) => `member ${name} done`),
    ...["main_bound already", "address already"],
  ]);
  const after = there(workers.get("harbor"));
  const { LINK_KEY: added, ...secrets } = after.secrets ?? {};
  assert.deepEqual(secrets, { SEAL_KEY: before.secrets?.["SEAL_KEY"], OPERATOR_TOKEN: "whoever-holds-the-account" });
  assert.equal(added?.length, 43);
  const bound = { ...boundIn(before), ADDRESS: address, OPERATOR_TOKEN: "secret_text", LINK_KEY: "secret_text" };
  assert.deepEqual(boundIn(after), bound);
  assert.deepEqual(after.tags, tagsOf({ copy: "harbor", part: "main", release: "1.4.0", finished: null }));
  assert.equal(boundIn(workers.get("harbor-keyholder"))["INSTALLED"], '{"codex":"0.1.0"}', "a program it had stays");
});

// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
test("a refusal that repeats what was sent holds no secret, and says that something was made", async () => {
  const { cloud, one, all } = founder();
  const reach = {
    ...cloud.reach,
    fetch: async (request: Request) => {
      if (request.method !== "PUT" || !/\/harbor\?/.test(request.url)) return cloud.reach.fetch(request);
      const metadata = (await request.formData()).get("metadata");
      assert.ok(metadata instanceof Blob);
      const told: unknown = JSON.parse(await metadata.text());
      const secret = listIn(isFields(told) ? told["bindings"] : null)
        .filter(isFields)
        .find(({ type }) => type === "secret_text");
      return refuses(400, 10021, `Invalid binding: ${String(secret?.["text"])}`);
    },
  };
  const { stopped } = await all({ reach });
  const detail = "Invalid binding: …";
  assert.deepEqual(stopped, { ok: false, code: "cloudflare_refused", step: "main_first", made: true, detail });
  const next = await one();
  assert.ok(next.ok && "told" in next.value);
  assert.equal(inShort(next.value.told), "main_first done", "and the work goes on from there");
});
