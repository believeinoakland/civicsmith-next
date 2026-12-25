// The team's own web domain: each verdict and why, what nothing asked for is worth, when it is asked again, checks that
// overlap, and what administrators are told once it is no longer shown.
import assert from "node:assert/strict";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { fire } from "@civicsmith/kernel-scheduler";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  claimedHost,
  DOMAIN_FILE_MAX,
  DOMAIN_FILE_PATHS,
  DOMAIN_STANDS_DAYS,
  type DomainAsked,
  type DomainClaim,
  domainFile,
  type IdentitySettings,
  teamIdentityOf,
} from "../../contract.ts";
import { ANA_M, act, ask, DAY, type DomainAnswer, now, ORIGIN, ranOf, settle, type World, world } from "./support.ts";

const HOST = "harbor.example.org";
const HOUR = 60 * 60_000;
const SLUG = "harbor-watch" as never;
const [FILE, OLDER] = DOMAIN_FILE_PATHS;

const held = (until: Instant): DomainAnswer => ({
  ok: false,
  code: "host_held",
  host: HOST,
  why: "allowance_spent",
  until,
});
const SPENT: DomainAnswer = { ok: false, code: "requests_spent" };

const sound = (origin = ORIGIN): DomainAnswer => ({ status: 200, body: domainFile(origin, SLUG) });
const claim = (w: World, host: string | null = HOST) =>
  act<DomainAsked<DomainClaim | null>>(w, "claim_domain", { host });
const recheck = (w: World) => act<DomainAsked<DomainClaim>>(w, "check_domain");
const verdictOf = ({ claim }: DomainAsked<DomainClaim | null>) => {
  const latest = claim?.latest ?? null;
  return latest === null ? null : [latest.verdict, "why" in latest ? latest.why : null];
};
const shown = (w: World) => teamIdentityOf(w.publicRead).domain;
const settings = async (w: World) =>
  ((await ask(w, "identity_settings", {}, "ana")) as { readonly value: unknown }).value as IdentitySettings;

/** Every item about the domain an asker is given. */
async function items(w: World) {
  const { readItems } = await import("@civicsmith/kernel-notice");
  const { admitCaller } = await import("@civicsmith/kernel-ops");
  const asker = await admitCaller(w.ops, "ana");
  assert.ok(asker.ok);
  const reading = await readItems(w.reader, asker.value, 10, new Promise(() => {}));
  assert.ok(reading.ok);
  const [producer] = reading.value.producers;
  assert.ok(producer?.answered, JSON.stringify(producer));
  return producer.items;
}

/** The copy with a domain that is verified. */
async function verified(w: World): Promise<void> {
  w.now.domain = () => sound();
  await settle(w);
  assert.deepEqual(verdictOf(await claim(w)), ["verified", null]);
}

export const Cases = casesObject({
  // canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
  // canon:8ghvb1 — Undetermined is a first-class answer
  "each answer of the domain has its verdict and its reason, and only a verified one is shown": async (state, env) => {
    const w = await world(state, env);
    await settle(w);
    const other = { status: 404 } as const;
    const older =
      (answer: DomainAnswer, first: DomainAnswer = other) =>
      (path: string) =>
        path === OLDER ? answer : first;
    const text = (body: string) => () => ({ status: 200, body });
    for (const [domain, expected, asked] of [
      [() => sound(), ["verified", null], [FILE]],
      [text(JSON.stringify({ instance: `${ORIGIN}/`, group: SLUG, more: 1 })), ["verified", null], [FILE]],
      [older(sound()), ["verified", null], [FILE, OLDER]],
      [older(sound(), { status: 301 }), ["verified", null], [FILE, OLDER]],
      [() => other, ["absent", "no_file"], [FILE, OLDER]],
      [() => ({ status: 410 }), ["absent", "no_file"], [FILE, OLDER]],
      [older(other, { status: 302 }), ["absent", "redirected"], [FILE, OLDER]],
      [older({ status: 308 }), ["absent", "redirected"], [FILE, OLDER]],
      [() => sound("https://elsewhere.example.org"), ["mismatched", "other_address"], [FILE]],
      [text(domainFile(ORIGIN, "another-team" as never)), ["mismatched", "other_team"], [FILE]],
      [text("<html>Not found</html>"), ["mismatched", "not_the_file"], [FILE]],
      [text("null"), ["mismatched", "not_the_file"], [FILE]],
      [text(JSON.stringify({ instance: ORIGIN })), ["mismatched", "not_the_file"], [FILE]],
      [() => ({ status: 200, body: new Uint8Array([0xff, 0xfe]) }), ["mismatched", "not_the_file"], [FILE]],
      [text(`${" ".repeat(DOMAIN_FILE_MAX)}{}`), ["mismatched", "not_the_file"], [FILE]],
      [older(text("no")(), other), ["mismatched", "not_the_file"], [FILE, OLDER]],
      [() => ({ status: 500 }), ["undetermined", "other_answer"], [FILE]],
      [() => ({ status: 403 }), ["undetermined", "other_answer"], [FILE]],
      [
        () => ({ ok: false, code: "body_too_large", statedBytes: null, limitBytes: DOMAIN_FILE_MAX }),
        ["undetermined", "other_answer"],
        [FILE],
      ],
      [
        () => ({ ok: false, code: "source_failed", reason: "unreachable", status: null }),
        ["undetermined", "no_answer"],
        [FILE],
      ],
      [
        () => ({ ok: false, code: "source_failed", reason: "empty", status: 404 }),
        ["absent", "no_file"],
        [FILE, OLDER],
      ],
      [() => ({ status: 200, body: "{", breaks: true }), ["undetermined", "no_answer"], [FILE]],
    ] as [World["now"]["domain"], [string, string | null], string[]][]) {
      w.now.domain = domain;
      w.asked.length = 0;
      const at = now(w);
      const answer = await claim(w);
      assert.deepEqual(verdictOf(answer), expected);
      assert.equal(answer.unasked, null);
      assert.deepEqual(w.asked, asked);
      assert.deepEqual(shown(w), expected[0] === "verified" ? { host: HOST, verifiedAt: at } : null);
      w.clock.advance(1_000);
    }
  },

  // canon:a1yezp — Name the team and choose its jurisdiction profiles
  "a claim is a bare public host, held in one form, with the file to put on it, and can be ended": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    for (const bad of [
      "",
      "localhost",
      "https://harbor.example.org",
      "harbor.example.org/",
      "harbor.example.org:443",
      "ana@harbor.example.org",
      "192.0.2.1",
      "harbor.example.org\n",
      "harbor..org",
      "-harbor.org",
      "harbor.local",
    ]) {
      const answer = await ask(w, "claim_domain", { host: bad }, "ana");
      assert.equal(answer.ok ? "ok" : answer.code, "domain_malformed", bad);
    }
    assert.equal(claimedHost(w.publicRead), null);
    const none = await ask(w, "check_domain", {}, "ana");
    assert.equal(none.ok ? "ok" : none.code, "domain_unclaimed");
    const at = now(w);
    const made = await claim(w, "Harbor.Example.org.");
    assert.deepEqual(made.claim, {
      host: HOST,
      by: ANA_M,
      at,
      file: { path: FILE, text: domainFile(ORIGIN, SLUG) },
      latest: { at, verdict: "absent", why: "no_file" },
    });
    assert.equal(claimedHost(w.publicRead), HOST);
    assert.deepEqual(await claim(w, null), { claim: null, unasked: null });
    assert.equal(claimedHost(w.publicRead), null);
  },

  "with no team or no address recorded there is nothing to compare, and the domain is not asked": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.now.domain = () => sound();
    w.now.origin = null;
    const homeless = await claim(w);
    assert.deepEqual([verdictOf(homeless), homeless.claim?.file], [["undetermined", "no_origin"], null]);
    w.now.team = null;
    const teamless = await recheck(w);
    assert.deepEqual([verdictOf(teamless), teamless.claim?.file], [["undetermined", "no_team"], null]);
    assert.deepEqual(w.asked, []);
    // Once both are known the domain is asked at once.
    w.now.origin = ORIGIN;
    w.now.team = SLUG;
    await settle(w);
    assert.deepEqual(verdictOf({ claim: (await settings(w)).domain, unasked: null }), ["verified", null]);
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  // canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
  "a check that could not begin records nothing, says why, leaves a verified domain shown and is made again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await verified(w);
    const until = instantAt(w.clock.now() + 2 * HOUR, "millisecond");
    for (const [domain, ownHosts, unasked] of [
      [() => held(until), true, { why: "host_held", until }],
      [() => SPENT, true, { why: "requests_spent" }],
      [() => sound(), false, { why: "own_hosts_unread" }],
      // The first path was answered, and what stands at the second could not be asked.
      [(path: string) => (path === FILE ? { status: 404 } : held(until)), true, { why: "host_held", until }],
    ] as [World["now"]["domain"], boolean, object][]) {
      w.now.domain = domain;
      w.now.ownHosts = ownHosts;
      const answer = await recheck(w);
      assert.deepEqual(answer.unasked, unasked);
      assert.deepEqual(verdictOf(answer), ["verified", null]);
      assert.equal((await settings(w)).checks.length, 1);
      assert.equal(shown(w)?.host, HOST);
      // Tried again when the pace allows, or within the hour; the day's own check is no sooner than that.
      await fire(w.scheduler);
      const next = w.alarm.at ?? 0;
      assert.equal(next, w.clock.now() + DAY);
    }
    // A claim that has no verdict yet is asked again as soon as it may be.
    w.now.ownHosts = true;
    w.now.domain = () => held(until);
    assert.deepEqual(verdictOf(await claim(w)), null);
    await fire(w.scheduler);
    assert.equal(w.alarm.at, Date.parse(until));
    w.now.domain = () => SPENT;
    await claim(w);
    await fire(w.scheduler);
    const soon = w.alarm.at ?? 0;
    assert.ok(soon > w.clock.now() && soon <= w.clock.now() + HOUR);
  },

  // canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
  "after three days with no check made the domain is undetermined and hidden, though nothing ran": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await verified(w);
    const at = now(w);
    w.clock.advance(DOMAIN_STANDS_DAYS * DAY - 1);
    assert.equal(shown(w)?.host, HOST);
    w.clock.advance(1);
    assert.equal(shown(w), null);
    const lapsed = instantAt(Date.parse(at) + DOMAIN_STANDS_DAYS * DAY, "millisecond");
    assert.deepEqual((await settings(w)).domain?.latest, { at: lapsed, verdict: "undetermined", why: "not_checked" });
    // Nor does a claim that was never checked stay without a word.
    w.now.domain = () => SPENT;
    await claim(w);
    assert.equal((await settings(w)).domain?.latest, null);
    w.clock.advance(DOMAIN_STANDS_DAYS * DAY);
    const { latest } = (await settings(w)).domain ?? {};
    assert.ok(latest?.verdict === "undetermined" && latest.why === "not_checked");
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "the domain is asked a day after an answer, and after none in an hour, doubled up to a day": async (state, env) => {
    const w = await world(state, env);
    await verified(w);
    const nextIn = async () => ((await fire(w.scheduler)).next === null ? null : (w.alarm.at ?? 0) - w.clock.now());
    const waits = [];
    waits.push(await nextIn());
    w.now.domain = () => ({ ok: false, code: "source_failed", reason: "no_answer", status: null });
    w.clock.advance(DAY);
    for (let i = 0; i < 7; i++) {
      const wait = await nextIn();
      waits.push(wait);
      w.clock.advance(wait ?? 0);
    }
    assert.deepEqual(
      waits.map((wait) => (wait ?? 0) / HOUR),
      [24, 1, 2, 4, 8, 16, 24, 24],
    );
    w.now.domain = () => sound();
    assert.equal(await nextIn(), DAY);
    // The older checks past the twentieth are held and not shown.
    for (let i = 0; i < 20; i++) await recheck(w);
    const { checks } = await settings(w);
    assert.equal(checks.length, 20);
    assert.ok(checks.every(({ verdict }) => verdict === "verified"));
    await claim(w, null);
    await fire(w.scheduler);
    assert.equal(w.alarm.at, null);
  },

  // canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
  "where the copy's address changes the domain is hidden at once and asked again at once": async (state, env) => {
    const w = await world(state, env);
    await verified(w);
    w.now.origin = "https://moved.example.org";
    assert.equal(shown(w), null);
    assert.equal((await settings(w)).domain?.latest, null);
    const [item] = await items(w);
    assert.deepEqual([item?.detail.code, item?.raised], ["other_address", { at: null, why: "other_address" }]);
    await fire(w.scheduler);
    assert.deepEqual((await settings(w)).domain?.latest, { at: now(w), verdict: "mismatched", why: "other_address" });
    // A verdict of the address it had before is worth nothing when it has that one again.
    w.now.origin = ORIGIN;
    assert.equal(shown(w), null);
    await fire(w.scheduler);
    assert.equal(shown(w)?.host, HOST);
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "of checks that overlap the one begun last stands, and an answer for another claim or address is dropped": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await verified(w);
    /** Holds the domain's next answer until it is let go. */
    const holding = (answer: DomainAnswer) => {
      let go = (): void => {};
      const waits = new Promise<void>((done) => {
        go = done;
      });
      w.now.domain = async () => {
        await waits;
        return answer;
      };
      return () => go();
    };
    const slow = holding({ status: 500 });
    const first = recheck(w);
    while (w.asked.length < 2) await new Promise((done) => setTimeout(done, 1));
    w.clock.advance(5);
    w.now.domain = () => sound();
    assert.deepEqual(verdictOf(await recheck(w)), ["verified", null]);
    slow();
    // The one begun first says nothing any more.
    assert.deepEqual(verdictOf(await first), ["verified", null]);
    assert.equal((await settings(w)).checks.length, 2);

    const late = holding(sound());
    const old = recheck(w);
    while (w.asked.length < 4) await new Promise((done) => setTimeout(done, 1));
    w.now.domain = () => ({ status: 404 });
    await claim(w, "another.example.org");
    late();
    const answer = await old;
    assert.equal(answer.claim.host, "another.example.org");
    assert.deepEqual(verdictOf(answer), ["absent", "no_file"]);
    assert.equal(shown(w), null);

    const moving = holding(sound());
    const before = claim(w);
    while (w.asked.length < 7) await new Promise((done) => setTimeout(done, 1));
    // While a check waits, the consumer makes none beside it.
    assert.deepEqual(ranOf(await fire(w.scheduler)), []);
    w.now.origin = "https://moved.example.org";
    moving();
    assert.deepEqual(verdictOf(await before), null);
    assert.equal((await settings(w)).checks.length, 0);
    w.now.domain = () => sound("https://moved.example.org");
    w.clock.advance(HOUR);
    await fire(w.scheduler);
    assert.equal(shown(w)?.host, HOST);
  },

  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  // canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
  "administrators alone are told that a domain once shown no longer is, why and since when, until it is again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.now.domain = () => ({ status: 404 });
    await claim(w);
    // Nothing shown was lost where it was never verified.
    assert.deepEqual(await items(w), []);
    await verified(w);
    assert.deepEqual(await items(w), []);
    w.clock.advance(1_000);
    const since: Instant = now(w);
    w.now.domain = () => ({ status: 404 });
    await recheck(w);
    w.clock.advance(1_000);
    w.now.domain = () => ({ status: 302 });
    await recheck(w);
    const [item, ...more] = await items(w);
    assert.equal(more.length, 0);
    assert.ok(item !== undefined);
    assert.deepEqual(
      [item.summary, item.detail, item.raised, item.addressed, item.case],
      [
        { code: "domain_no_longer_shown", values: { host: HOST } },
        { code: "redirected", values: { host: HOST } },
        { at: since },
        [{ to: "administrators" }],
        "installation",
      ],
    );
    assert.deepEqual(
      item.options.map(({ op }) => op.name),
      ["check_domain", "claim_domain"],
    );
    w.now.administers = false;
    assert.deepEqual(await items(w), []);
    w.now.administers = true;
    w.now.domain = () => sound();
    await recheck(w);
    assert.deepEqual(await items(w), []);
    // Lost again, it is another occurrence, which an earlier dismissal does not quiet.
    w.clock.advance(DOMAIN_STANDS_DAYS * DAY);
    const [again] = await items(w);
    assert.equal(again?.detail.code, "not_checked");
    assert.notEqual(again?.id, item.id);
    // A check made after the verdict lapsed finds why, and changes neither the occurrence nor when it began.
    const lapsed = now(w);
    w.clock.advance(DAY);
    w.now.domain = () => ({ status: 404 });
    await recheck(w);
    const [same] = await items(w);
    assert.deepEqual([same?.id, same?.detail.code, same?.raised], [again?.id, "no_file", { at: lapsed }]);
    await claim(w, null);
    assert.deepEqual(await items(w), []);
  },
});
