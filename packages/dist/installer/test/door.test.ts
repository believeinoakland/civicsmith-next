// The installer's door: whose requests it takes, and a whole install as a browser has it done.
import assert from "node:assert/strict";
import { test } from "node:test";
import { program } from "../src/program.ts";
import { isFields } from "../src/read.ts";
import { founder, MORE, makes } from "./putting.ts";
import { planOf, released } from "./release.ts";
import { BUILD, browser, TOKEN, there } from "./world.ts";

const [PERMISSION, WORK] = ["__Host-civicsmith-permission", "__Host-civicsmith-work"];
const images = {
  names: async () => ({ ok: true, value: [] }) as const,
  takeAway: async () => ({ ok: true, value: null }) as const,
  clear: async () => ({ ok: true, value: true }) as const,
};

/** The program before an account that is ready, and a browser with its page open. */
function opened(release: ReturnType<typeof released> | null = released("1.3.0", undefined, MORE)) {
  const { cloud } = founder();
  const parts = { release: async () => release, pages: async () => null, makeImage: makes, images };
  const { fetch } = program(BUILD, cloud.reach, parts);
  const mine = browser();
  /** A request of the page's own, but for the headers given. */
  const posts = async (path: string, sent: unknown, over: Record<string, string> = {}) => {
    const headers = new Headers(mine.asks(BUILD.address).headers);
    for (const [name, value] of Object.entries({ origin: BUILD.address, "content-type": "application/json", ...over }))
      headers.set(name, value);
    const response = await fetch(
      new Request(`${BUILD.address}${path}`, { method: "POST", headers, body: JSON.stringify(sent) }),
    );
    mine.takes(response.headers.getSetCookie());
    assert.equal(response.headers.get("cache-control"), "no-store");
    const text = await response.text();
    const told: unknown = JSON.parse(text);
    assert.ok(isFields(told));
    return { status: response.status, told, text };
  };
  /** The founder signs in at Cloudflare and allows all of it. */
  const allows = async () => {
    const { told } = await posts("/api/begin", { for: "install" });
    const back = await fetch(mine.asks(cloud.allows(String(told["value"])), "elsewhere"));
    mine.takes(back.headers.getSetCookie());
    return [back.status, back.headers.get("location")];
  };
  return { cloud, fetch, mine, posts, allows };
}

// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
test("a request that isn't the installer's own page's has nothing done", async () => {
  const { cloud, fetch, mine, posts, allows } = opened();
  assert.deepEqual(await posts("/api/look", null).then(({ status, told }) => [status, told]), [
    401,
    { ok: false, code: "permission_needed" },
  ]);
  assert.deepEqual(await allows(), [303, `${BUILD.address}/`]);
  const from = cloud.asked.length;
  const refused = [403, { ok: false, code: "origin_refused" }];
  for (const origin of ["https://elsewhere.example", "null", "https://harbor.port.workers.dev", ""])
    for (const path of ["/api/carry-on", "/api/remove", "/api/begin", "/api/end"]) {
      const { status, told } = await posts(path, planOf(), { origin });
      assert.deepEqual([status, told], refused, `${path} from ${origin}`);
    }
  const { status } = await fetch(mine.asks(`${BUILD.address}/api/end`));
  assert.equal(status, 405, "nor by a link");
  const malformed = [400, { ok: false, code: "request_malformed" }];
  const sent = [await posts("/api/carry-on", planOf(), { "content-type": "text/plain" })];
  sent.push(await posts("/api/carry-on", { ...planOf(), name: "Harbor!" }));
  sent.push(await posts("/api/remove", { account: planOf().account, name: "harbor" }));
  for (const { status, told } of sent) assert.deepEqual([status, told], malformed);
  assert.equal(cloud.asked.length, from, "and Cloudflare was asked nothing");
  assert.ok(mine.cookies.has(PERMISSION));
  assert.equal((await fetch(new Request(`${BUILD.address}/nothing-here`))).status, 404);
});

// canon:ga2tfk — The installer refuses a release that no key on its list signed
test("with no release that it may install the program gives the permission back, and does nothing else", async () => {
  const refused = [503, { ok: false, code: "release_refused" }];
  // The second names no credential by which a copy could be asked what it serves.
  for (const release of [null, released("1.3.0")]) {
    const { cloud, posts } = opened(release);
    for (const path of ["/api/begin", "/api/look", "/api/carry-on"]) {
      const { status, told } = await posts(path, { for: "install" });
      assert.deepEqual([status, told], refused);
    }
    const { told } = await posts("/api/end", null);
    assert.deepEqual(told, { ok: true, value: { givenBack: false } });
    assert.equal(cloud.asked.length, 0);
  }
});

// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
// canon:c08514 — No credential travels in a URL
test("a founder's whole install holds no credential but where its last answer says so", async () => {
  const { cloud, mine, posts, allows } = opened();
  await allows();
  const answers = [await posts("/api/look", null), await posts("/api/check", planOf())];
  let last: Awaited<ReturnType<typeof posts>> | null = null;
  const credentials = new Set([TOKEN, encodeURIComponent(TOKEN)]);
  for (let times = 0; times < 60 && last === null; times += 1) {
    const said = await posts("/api/carry-on", planOf());
    assert.ok(said.told["ok"] === true, said.text);
    if (isFields(said.told["value"]) && "finished" in said.told["value"]) last = said;
    else {
      answers.push(said);
      credentials.add(there(mine.cookies.get(WORK)).value);
    }
  }
  const value = there(last).told["value"];
  assert.ok(isFields(value) && isFields(value["finished"]) && isFields(value["finished"]["once"]));
  const { password, probe } = value["finished"]["once"];
  assert.ok(typeof password === "string" && typeof probe === "string");
  assert.equal(credentials.size, 3, "one credential of the work's own, all along");
  const shown = JSON.stringify([answers.map(({ text }) => text), cloud.asked.map(({ url }) => url)]);
  for (const secret of [...credentials, password, probe]) assert.ok(!shown.includes(secret));
  for (const secret of credentials) assert.ok(!there(last).text.includes(secret));
  assert.equal(mine.cookies.size, 0, "the browser keeps nothing");
  assert.deepEqual(cloud.signIn.revoked, [TOKEN], "and the permission is given back");
});
