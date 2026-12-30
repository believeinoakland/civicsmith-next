// What an account is found to hold.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ReleasedImage } from "@civicsmith/dist-bundler";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { publicDataPath } from "@civicsmith/slice-public-read";
import type { Copy, Looked } from "../contract.ts";
import { look, TEAM_PAGE } from "../src/account.ts";
import { nearestTo } from "../src/offers.ts";
import { HARBOR, permitted, RIVER, refuses, TOKEN, there, world } from "./world.ts";

const provider = { from: "made_in_account", dockerfile: "container/Dockerfile", target: "npm", arguments: {} } as const;
const IMAGES: readonly ReleasedImage[] = [
  { name: "file-scanner-scanner", from: "published", address: "docker.io/example/scanner@sha256:0" },
  { ...provider, name: "browser", supplied: false, version: null },
  { ...provider, name: "codex", supplied: false, version: "0.1.0" },
  { ...provider, name: "given-by-hand", supplied: true, version: null },
];
const RELEASE = { version: "1.3.0", images: IMAGES };

const looks = async (cloud: ReturnType<typeof world>): Promise<Looked> => {
  const said = await look(permitted(), cloud.reach, RELEASE, { continent: "NA", longitude: "-122.27" });
  assert.ok(said.ok, JSON.stringify(said));
  return said.value;
};
const copiesOf = async (cloud: ReturnType<typeof world>): Promise<readonly Copy[]> =>
  there((await looks(cloud)).accounts[0]?.copies);

const teamPage = (team: JsonValue): JsonValue => ({
  format: "civicsmith-public/1",
  address: null,
  identity: { team, domain: null, logo: null, stake: null },
});
const PLAN = {
  ...{ account: HARBOR, name: "harbor", aiPrograms: [], do: "install", level: "team", place: null },
  ...{ profiles: ["oakland-alameda"], forCopy: false },
};

// The old installer's situation S1: an account where another team's Civicsmith already is.
// canon:j1cn7z — An account that already holds a Civicsmith is a supported install situation
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
test("an account is shown with each copy in it, and with nothing else", async () => {
  const cloud = world();
  const account = cloud.account(HARBOR, "Harbor Watch");
  const [harbor, watch] = ["https://harbor.port.workers.dev", "https://watch.example.org"];
  account.put("harbor", { finished: "a-digest" }, { ADDRESS: harbor });
  account.put("harbor-pdf-worker", { copy: "harbor", part: "pdf-worker" });
  account.put("harbor-watch", { finished: "another", release: "1.1.0" }, { ADDRESS: watch });
  account.put("harbor-watch-agent", { copy: "harbor-watch", part: "agent" });
  // The team's own, which only happens to be called so.
  account.put("harbor-agent", null);
  account.put("newsletter", null);
  cloud.account(RIVER, "Somebody else's", "hidden");
  cloud.shows(harbor, teamPage({ slug: "harbor", displayName: "The Harbor Watch" }));
  cloud.shows(watch, teamPage("team_unrecorded"));

  const { accounts, release } = await looks(cloud);
  const untold = { known: false, why: "untold" };
  const finished = { finished: true, begun: null, claimed: untold };
  assert.deepEqual(accounts, [
    {
      account: { id: HARBOR, name: "Harbor Watch" },
      copies: [
        {
          ...{ ...finished, name: "harbor", address: harbor, members: ["pdf-worker"] },
          version: { known: true, value: "1.2.3" },
          team: { known: true, value: "The Harbor Watch" },
          owesTeam: { known: true, value: false },
        },
        {
          ...{ ...finished, name: "harbor-watch", address: watch, members: ["agent"] },
          version: { known: true, value: "1.1.0" },
          team: { known: true, value: null },
          owesTeam: untold,
        },
      ],
    },
    { account: { id: RIVER, name: "Somebody else's" }, copies: null },
  ]);
  assert.equal(release, "1.3.0");
});

// canon:5xt21x — The installer presents no credential to a copy it did not make, and draws what that copy will not tell it as not known
test("a copy is asked as a stranger would, and what it doesn't tell is not known", async () => {
  const cloud = world();
  const address = "https://harbor.example.org";
  cloud.account(HARBOR, "Harbor").put("harbor", { finished: "a-digest" }, { ADDRESS: address });
  const team = async () => (await copiesOf(cloud))[0]?.team;
  assert.deepEqual(await team(), { known: false, why: "silent" }, "nobody answers");
  cloud.shows(address, () => new Promise<Response>(() => undefined));
  assert.deepEqual(await team(), { known: false, why: "silent" }, "no answer comes");
  cloud.shows(address, () => new Response("<!doctype html>"));
  assert.deepEqual(await team(), { known: false, why: "silent" }, "a page that is no data");
  cloud.shows(address, { format: "civicsmith-public/9" });
  assert.deepEqual(await team(), { known: false, why: "older" }, "another format");
  cloud.shows(address, teamPage("team_untold"));
  assert.deepEqual(await team(), { known: false, why: "untold" });

  const toCopy = cloud.asked.filter(({ url }) => url.startsWith(address));
  assert.equal(toCopy.length, 5);
  for (const { headers } of toCopy) {
    assert.equal(headers.get("authorization"), null);
    assert.equal(headers.get("cookie"), null);
  }
  assert.equal(TEAM_PAGE, publicDataPath({ at: "team" }));
});

// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
test("work that was begun and not finished is shown with the plan it goes on by", async () => {
  const cloud = world();
  const account = cloud.account(HARBOR, "Harbor");
  const installing = { copy: "harbor", part: "installing" } as const;
  account.put("harbor-installing", installing, { PLAN: JSON.stringify(PLAN) });
  const none = { finished: false, address: null, version: { known: false, why: "older" }, members: [] };
  const [before] = await copiesOf(cloud);
  assert.deepEqual({ ...none, ...before }, { ...before, ...none }, "nothing but the plan is there");
  assert.deepEqual(before?.begun, { known: true, value: PLAN });

  const address = "https://harbor.port.workers.dev";
  account.put("harbor", {}, { ADDRESS: address }, false);
  assert.equal((await copiesOf(cloud))[0]?.address, null, "the program knows its address, which isn't open yet");
  account.put("harbor", {}, { ADDRESS: address });
  assert.equal((await copiesOf(cloud))[0]?.address, address);

  account.put("harbor-installing", installing, { PLAN: JSON.stringify({ ...PLAN, name: "river" }) });
  assert.deepEqual((await copiesOf(cloud))[0]?.begun, { known: false, why: "older" }, "another copy's plan");
});

test("a copy of which only parts are left is still shown, and isn't finished", async () => {
  const cloud = world();
  cloud.account(HARBOR, "Harbor").put("harbor-agent", { copy: "harbor", part: "agent" });
  const [copy] = await copiesOf(cloud);
  assert.deepEqual([copy?.name, copy?.finished, copy?.members], ["harbor", false, ["agent"]]);
  assert.deepEqual(copy?.begun, { known: false, why: "older" });
});

// The old installer's situation F6: the permission ends in the middle.
test("a permission that has ended is asked for again, and Cloudflare that is away is said to be", async () => {
  const cloud = world();
  const account = cloud.account(HARBOR, "Harbor");
  account.put("harbor", { finished: "a-digest" }, { ADDRESS: "https://harbor.example.org" });
  const asks = () => look(permitted(), cloud.reach, RELEASE, null);
  for (let one = 0; one < 20; one += 1) cloud.faults.push(() => refuses(503, 0, "Away"));
  const away = { ok: false, code: "cloudflare_away", step: null, made: false, detail: "Away" };
  assert.deepEqual(await asks(), away);
  cloud.faults.length = 0;
  cloud.signIn.revoked.push(TOKEN);
  assert.deepEqual(await asks(), { ok: false, code: "permission_needed" });
});

test("every account is shown, however many there are", async () => {
  const cloud = world();
  for (let one = 0; one < 120; one += 1) cloud.account(one.toString(16).padStart(32, "0"), `Account ${one}`);
  assert.equal((await looks(cloud)).accounts.length, 120);
});

// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
// canon:mynezt — The install offers AI providers' programs by name, none preselected, and an update offers them again
test("what an install is offered is what the release holds", async () => {
  const { offers } = await looks(world());
  assert.deepEqual(offers.aiPrograms, ["codex"]);
  assert.deepEqual(offers.aiProgramsNotOffered, ["given-by-hand"]);
  assert.deepEqual(
    offers.levels.filter(({ available }) => available).map(({ level }) => level),
    ["team"],
  );
  assert.equal(offers.near, "wnam");
  assert.deepEqual(offers.keptIn, []);
  const oakland = offers.profiles.find(({ id }) => id === "oakland-alameda");
  assert.equal(oakland?.coverage, "City of Oakland, Alameda County");
});

// canon:c9jebq — Where the founder's location cannot be read, no region is guessed
test("no place is guessed where Cloudflare doesn't say enough", () => {
  for (const from of [
    undefined,
    null,
    {},
    { continent: "NA" },
    { continent: "EU", longitude: "" },
    { continent: "AN" },
  ])
    assert.equal(nearestTo(from), null, JSON.stringify(from));
  assert.equal(nearestTo({ continent: "EU", longitude: "13.4" }), "weur");
  assert.equal(nearestTo({ continent: "AS", longitude: "139.7" }), "apac");
  assert.equal(nearestTo({ continent: "AS", longitude: "-172.9" }), "apac");
  assert.equal(nearestTo({ continent: "NA", longitude: "173.1" }), "wnam");
  assert.equal(nearestTo({ continent: "OC" }), "oc");
});
