// What may be followed, and what is refused.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { FollowSubject } from "@civicsmith/slice-follow-readings";
import { casesObject } from "@civicsmith/workers-test/cases";
import { changeFollow, followSubject } from "../../contract.ts";
import { captured, entity, OPEN_DAILY, type World, world } from "./world.ts";

const register = (address: string): FollowSubject => ({ of: "register", address, about: null });
const filer = (address: string, identifier = "1234"): FollowSubject => ({
  of: "register_query",
  address,
  identifier,
  is: "filer",
  entity: null,
});
const follow = (w: World, subject: FollowSubject) =>
  w.ask("ann", followSubject, { subject, settings: OPEN_DAILY, project: null, until: null });
/** The code each is refused with, or "accepted". */
const judged = async (w: World, subjects: readonly FollowSubject[]): Promise<readonly string[]> => {
  const codes: string[] = [];
  for (const subject of subjects) {
    const answer = await follow(w, subject);
    codes.push(answer.ok ? "accepted" : answer.code);
  }
  return codes;
};
const all = (code: string, of: readonly unknown[]) => of.map(() => code);
const factsOf = async (w: World, subject: FollowSubject) => {
  const answer = await follow(w, subject);
  return answer.ok
    ? null
    : [answer.code, ...(answer.facts ?? []).map(({ name, value, code }) => `${name} ${code ?? value}`)];
};

const SITE = "https://filings.example.gov";

export const Cases = casesObject({
  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  // canon:008bcy — There is never an unattended crawl of, or search for, a person
  "an address that asks by the name of a person the registry holds is refused, however it is written": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await entity(w, "person", "Jane Q. Doe", ["Jane Doe"]);
    await entity(w, "person", "Sean O'Brien");
    await entity(w, "person", "Prince");
    await entity(w, "body", "Harbor Commission");
    const asking = [
      `${SITE}/search?name=Jane+Doe`,
      `${SITE}/search?last=doe&first=JANE`,
      `${SITE}/search?q=%4aane%2520Doe`,
      `${SITE}/people/doe-jane/filings`,
      `${SITE}/search?q=obrien,sean`,
      `${SITE}/people/sean/o-brien`,
      `${SITE}/search?jane+doe=1`,
      `${SITE}/search?name=prince`,
      `${SITE}/prince/filings`,
    ].map(register);
    assert.deepEqual(await judged(w, asking), all("asks_by_name", asking));
    assert.deepEqual(
      await judged(w, [
        { of: "dataset", address: `${SITE}/rows.csv?filer=jane%20doe`, key: "id" },
        { of: "policy_portal", listings: [`${SITE}/by/jane-doe`], under: [`${SITE}/policies/`] },
      ]),
      ["asks_by_name", "asks_by_name"],
    );
    // One word of a name, a longer word, a street called for somebody, and a body's name are no person's name.
    const others = [
      `${SITE}/search?name=doe`,
      `${SITE}/janet/doe`,
      `${SITE}/prince-street/permits`,
      `${SITE}/harbor-commission/filings`,
    ].map(register);
    assert.deepEqual(await judged(w, others), all("accepted", others));
  },

  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  "an identifier is one the address itself names, and may have a name beside it but not in its place": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await entity(w, "person", "Jane Doe");
    const named = [
      filer(`${SITE}/filer/1234-jane-doe`),
      filer(`${SITE}/filer?id=1234`),
      filer(`${SITE}/filer?id=ab%2D12`, "AB-12"),
      filer(`${SITE}/case/24/0117`, "24/0117"),
    ];
    assert.deepEqual(await judged(w, named), all("accepted", named));
    assert.equal((await judged(w, [filer(`${SITE}/filer?id=1234&name=jane+doe`)]))[0], "asks_by_name");
    const unnamed = [
      filer(`${SITE}/filer?id=51234`),
      filer("https://site1234.example.gov/filer?id=9"),
      filer(`${SITE}/filer?id=1234`, "  "),
      filer(`${SITE}/filer?id=smith`, "smith"),
    ];
    assert.deepEqual(await judged(w, unnamed), all("identifier_unnamed", unnamed));
    const long = "1".repeat(101);
    assert.deepEqual(await factsOf(w, filer(`${SITE}/filer?id=${long}`, long)), [
      "identifier_unnamed",
      "size 101",
      "bound 100",
    ]);
  },

  "what a subject names beside its address is judged, and a refusal tells which part and how much": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const person = await entity(w, "person", "Ola Brandt");
    const body = await entity(w, "body", "Harbor Commission");
    const period = { from: "2026-01-01", until: null };
    const about = (of: "proceeding" | "standard" | "entity", id: string): FollowSubject => ({
      of: "register",
      address: `${SITE}/register`,
      about: { of, id },
    });
    assert.deepEqual(
      await judged(w, [
        { of: "body", body: person, period },
        { of: "body", body: "ENT-2026-9999", period },
        { of: "body", body, period: { from: "2026-02-30", until: null } },
        { of: "body", body, period: { from: "2026-03-01", until: "2026-02-01" } },
        { of: "body", body, period },
        about("proceeding", body),
        about("entity", "ENT-2026-9999"),
        about("standard", "STD-2026-0001"),
        about("entity", body),
        register("ftp://files.example.gov/list"),
        register("https://team.example.org/list"),
      ]),
      [
        "entity_unknown",
        "entity_unknown",
        "period_malformed",
        "period_malformed",
        "body_unread",
        "entity_unknown",
        "entity_unknown",
        "standard_unknown",
        "accepted",
        "address_not_https",
        "own_host",
      ],
    );
    const dataset = (key: string): FollowSubject => ({ of: "dataset", address: `${SITE}/rows.csv`, key });
    assert.deepEqual(await factsOf(w, dataset(" ")), ["key_malformed"]);
    assert.deepEqual(await factsOf(w, dataset("k".repeat(201))), ["key_malformed", "size 201", "bound 200"]);
    const portal = (listings: readonly string[], under: readonly string[]): FollowSubject => ({
      of: "policy_portal",
      listings,
      under,
    });
    const pages = (many: number) => Array.from({ length: many }, (_, n) => `${SITE}/list/${n}`);
    assert.deepEqual(
      [
        await factsOf(w, portal([], pages(1))),
        await factsOf(w, portal(pages(1), [])),
        await factsOf(w, portal(pages(11), pages(1))),
        await factsOf(w, portal(pages(1), pages(21))),
        await factsOf(w, portal([...pages(1), "https://other.example.gov/list"], pages(1))),
        await factsOf(w, portal(pages(10), pages(20))),
      ],
      [
        ["portal_malformed", "field listings"],
        ["portal_malformed", "field under"],
        ["portal_malformed", "field listings", "size 11", "bound 10"],
        ["portal_malformed", "field under", "size 21", "bound 20"],
        ["portal_malformed", "field listings"],
        null,
      ],
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an address closed by an expunging isn't followed until a member captures it again": async (state, env) => {
    const w = world(state, env);
    const address = `${SITE}/list`;
    const document = await captured(w, address, "A filing nobody may hold.");
    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "unlawful_to_hold" },
      reason: "Nobody may hold it.",
    });
    await w.settle();
    assert.deepEqual(await judged(w, [register(address)]), ["address_closed"]);
    await captured(w, address, "Another filing.");
    assert.deepEqual(await judged(w, [register(address)]), ["accepted"]);
  },

  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  "a change is judged as a new follow is": async (state, env) => {
    const w = world(state, env);
    const made = await follow(w, register(`${SITE}/people/jane-doe`));
    assert.ok(made.ok);
    await entity(w, "person", "Jane Doe");
    const change = { follow: made.value.follow.follow, version: made.value.follow.version, settings: OPEN_DAILY };
    assert.equal(
      await w.refused("ann", changeFollow, { ...change, subject: register(`${SITE}/people/jane-doe`) }),
      "asks_by_name",
    );
  },
});
