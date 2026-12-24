// The security tally through the contract: what is counted of an attempt and what never is, when a country is given and
// when it never is, a period's level against the team's own usual, the figures log tools are sent, and the one item
// that tells administrators.
import assert from "node:assert/strict";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import {
  bindItemPackage,
  createItemCatalog,
  itemReader,
  type ReadItem,
  readItems,
  readItemsAfter,
} from "@civicsmith/kernel-notice";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AttemptKind,
  attemptCounter,
  attemptFigures,
  attemptsWaiting,
  CREDENTIALS_PACKAGE,
  changePassword,
  issueRecoveryCodes,
  issueResetLink,
  registerSecurityItems,
  SECURITY_ITEMS,
  type SecurityPicture,
  securityPeriod,
} from "../../contract.ts";
import { ATTEMPT_COUNTS, ATTEMPT_PLACES } from "../../src/tables.ts";
import { actor, DAY, HOUR, OTHER_PASSWORD, PASSWORD, refusedWith, tamper, value, world } from "./support.ts";

type W = ReturnType<typeof world>;

const WRONG = "wrong password entirely";
const MINUTE = 60_000;

const at = (milliseconds: number): Instant => instantAt(milliseconds, "second");
const hourNow = (w: W): number => Math.floor(w.clock.now() / HOUR);

/** Lays counts of an hour so many before the present one, as attempts made then would have left them. */
const lay = (w: W, kind: AttemptKind, hoursAgo: number, count: number, country = "") =>
  tamper(
    w.own,
    sql`INSERT INTO ${ATTEMPT_COUNTS} (kind, hour, country, count) VALUES (${kind}, ${hourNow(w) - hoursAgo}, ${country},
      ${count})`,
  );

/** The period of so many hours up to the end of the present one, as an administrator reads it. */
const period = (w: W, session: string, hours: number, endedAgo = 0): Promise<SecurityPicture> =>
  w.look(session, securityPeriod, {
    from: at((hourNow(w) + 1 - hours) * HOUR),
    to: at((hourNow(w) + 1 - endedAgo) * HOUR),
  });

const from = async (w: W, op: string, args: Record<string, unknown>, source: string, country?: string) => {
  const answer = await w.door({ op, args, source, country });
  return answer.ok ? "accepted" : answer.code;
};
const signingIn = (w: W, handle: string, password: string, n = 1, country?: string) =>
  from(w, "sign_in", { handle, password }, `198.51.100.${n}`, country);

/** Pauses the account by ten refused attempts, each from another caller, and one more. */
async function pause(w: W, handle: string, country?: string): Promise<void> {
  for (let n = 1; n <= 10; n++) assert.equal(await signingIn(w, handle, WRONG, n, country), "sign_in_refused");
  assert.equal(await signingIn(w, handle, PASSWORD, 11, country), "sign_in_paused");
}

const placed = ({ countries, unplaced }: SecurityPicture) => [
  Object.fromEntries(countries.map((one) => [one.country, one.count])),
  unplaced,
];

export const Cases = casesObject({
  // canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
  "what is refused elsewhere is counted by its kind, hour and country, and nothing else of it is held": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    assert.deepEqual((await period(w, fay, 1)).counted, ["signin", "rate", "through"], "nobody counts the others yet");
    const count = attemptCounter(w.started.root);
    for (const kind of ["credential", "rate", "handover"] as const) count(kind, "us");
    for (const country of ["T1", "XX", "USA", "", null, undefined, 7, "203.0.113.9"]) count("credential", country);
    assert.throws(() => count("signin" as "rate", "US"), TypeError, "credentials counts its own");
    const picture = await period(w, fay, 1);
    assert.deepEqual(picture.counted, ["signin", "credential", "rate", "handover", "through"]);
    assert.deepEqual(picture.hours, [
      {
        hour: at(hourNow(w) * HOUR),
        counts: { signin: 0, credential: 9, rate: 1, handover: 1, through: 0, total: 11 },
        usual: { signin: 0, credential: 0, rate: 0, handover: 0, through: 0, total: 0 },
      },
    ]);
    assert.deepEqual(placed(picture), [{ US: 3, T1: 1 }, 7]);
    assert.ok(!w.everything().includes("203.0.113.9"));
    assert.deepEqual(Object.keys(w.rows(sql`SELECT * FROM ${ATTEMPT_COUNTS}`)[0] ?? {}).sort(), [
      "count",
      "country",
      "hour",
      "kind",
    ]);
  },

  // canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
  "a refused attempt has its country only an hour on, with nobody let into the account meanwhile, and its account forgotten":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      const ann = await w.member("ann", fay);
      w.clock.advance(HOUR);
      assert.equal(await signingIn(w, "ann", WRONG, 1, "DE"), "sign_in_refused");
      assert.equal(await signingIn(w, "nobody", WRONG, 1, "BR"), "sign_in_refused");
      assert.equal(
        await from(w, "reset_password", { link: "none", password: OTHER_PASSWORD }, "s", "BR"),
        "reset_unknown",
      );
      assert.ok(!JSON.stringify(w.rows(sql`SELECT * FROM ${ATTEMPT_PLACES}`)).includes("ann"));
      assert.deepEqual(placed(await period(w, fay, 1)), [{}, 3]);
      w.clock.advance(HOUR - 1);
      assert.equal(await signingIn(w, "fay", PASSWORD, 2, "FR"), "accepted", "another account");
      assert.deepEqual(placed(await period(w, fay, 2)), [{}, 3]);
      w.clock.advance(1);
      const before = w.everything();
      const read = await period(w, fay, 2);
      assert.deepEqual(placed(read), [{ BR: 2, DE: 1 }, 0]);
      assert.equal(read.totals.counts.signin, 3, "each counted once, and an accepted sign-in never");
      assert.equal(w.everything(), before, "the read writes nothing");
      w.clock.advance(2 * MINUTE);
      await w.code(ann, changePassword, { current: "x", password: "short" });
      assert.deepEqual(w.rows(sql`SELECT * FROM ${ATTEMPT_PLACES}`), [], "a session's use forgets the accounts");
      assert.deepEqual(placed(await period(w, fay, 2)), [{ BR: 2, DE: 1 }, 0]);
    },

  // canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
  "a member who mistypes a password and gets in within the hour, or gives it again in their session, is never placed":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      await w.member("ann", fay);
      const bo = await w.member("bo", fay);
      const { codes } = await w.done(fay, issueRecoveryCodes, {});
      const { link } = await w.done(fay, issueResetLink, { member: actor("bo") });
      for (const handle of ["ann", "fay", "bo"]) await signingIn(w, handle, WRONG, 1, "FR");
      assert.equal(await w.code(bo, changePassword, { current: WRONG, password: OTHER_PASSWORD }), "password_wrong");
      w.clock.advance(30 * MINUTE);
      assert.equal(await signingIn(w, "ann", PASSWORD, 1, "FR"), "accepted");
      const recovery = { handle: "fay", code: codes[0], password: OTHER_PASSWORD };
      assert.equal(await from(w, "recover", recovery, "s", "FR"), "accepted");
      assert.equal(await from(w, "reset_password", { link, password: OTHER_PASSWORD }, "s", "FR"), "accepted");
      w.clock.advance(5 * HOUR);
      const again = await w.signedIn("fay", OTHER_PASSWORD);
      assert.deepEqual(placed(await period(w, again, 8)), [{}, 4]);
      assert.equal((await period(w, again, 8)).totals.counts.through, 0, "no account was paused");
    },

  // canon:3xma62 — How hard the team is being tried: the security screen's level and hour grid
  "whoever gets in within an hour of a pause on the account is counted as through, unplaced, and the level is high":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      await w.member("ann", fay);
      await w.member("bo", fay);
      await pause(w, "ann", "RU");
      await pause(w, "bo", "RU");
      w.clock.advance(10 * MINUTE);
      assert.equal(await signingIn(w, "ann", PASSWORD, 12, "RU"), "accepted");
      assert.equal(await signingIn(w, "ann", PASSWORD, 13, "RU"), "accepted", "in again, nothing left of the pause");
      w.clock.advance(HOUR);
      assert.equal(await signingIn(w, "bo", PASSWORD, 12, "RU"), "accepted", "the pause is over an hour old");
      const picture = await period(w, fay, 3);
      assert.deepEqual(
        [picture.totals.counts.signin, picture.totals.counts.rate, picture.totals.counts.through, picture.level],
        [20, 2, 1, "high"],
      );
      assert.deepEqual(placed(picture), [{ RU: 11 }, 12], "Bo's attempts, once their hour passed, and none of Ann's");
    },

  // canon:3xma62 — How hard the team is being tried: the security screen's level and hour grid
  "a password given again in an open session leaves the pause to tell of whoever gets in after it, and unplaced":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      const ann = await w.member("ann", fay);
      await pause(w, "ann", "RU");
      w.clock.advance(11 * MINUTE);
      assert.equal(await w.code(ann, changePassword, { current: PASSWORD, password: OTHER_PASSWORD }), "accepted");
      assert.equal((await period(w, fay, 2)).totals.counts.through, 0, "she held a session already");
      w.clock.advance(MINUTE);
      assert.equal(await signingIn(w, "ann", OTHER_PASSWORD, 12, "RU"), "accepted");
      assert.equal(await signingIn(w, "ann", OTHER_PASSWORD, 13, "RU"), "accepted");
      w.clock.advance(2 * HOUR);
      const picture = await period(w, fay, 4);
      assert.equal(picture.totals.counts.through, 1);
      assert.deepEqual(placed(picture), [{}, 12]);
    },

  "of attempts on one account judged at once, each accepted is taken back": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    const both = await Promise.all([signingIn(w, "ann", PASSWORD, 1, "DE"), signingIn(w, "ann", PASSWORD, 2, "DE")]);
    assert.deepEqual(both, ["accepted", "accepted"]);
    assert.equal((await period(w, fay, 1)).totals.counts.signin, 0);
  },

  // canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
  "the account of a refused attempt is forgotten from the alarm, an hour on, where nobody uses the site": async (
    state,
  ) => {
    const w = world(state);
    await w.founded();
    const waiting = attemptsWaiting(w.started.root);
    assert.equal(waiting.due(), null);
    const made = w.clock.now();
    await signingIn(w, "fay", WRONG, 1, "FR");
    assert.equal(waiting.due(), instantAt(made + HOUR, "millisecond"));
    w.clock.advance(HOUR - 1);
    waiting.settle();
    assert.equal(waiting.due(), instantAt(made + HOUR, "millisecond"), "not before its hour");
    w.clock.advance(1);
    waiting.settle();
    assert.equal(waiting.due(), null);
    assert.deepEqual(w.rows(sql`SELECT * FROM ${ATTEMPT_PLACES}`), []);
    assert.deepEqual(
      w.rows(sql`SELECT country, count FROM ${ATTEMPT_COUNTS}`).map((row) => [row.country, row.count]),
      [["FR", 1]],
    );
  },

  // canon:pe24m0 — Security
  "a period is read by an administrator's session alone, and is sound, of whole hours, within what is kept": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const now = w.clock.now();
    const asked = { from: at(now - HOUR), to: at(now) };
    assert.equal(await w.code(ann, securityPeriod, asked), "not_an_administrator");
    const { bearer } = await w.assistant(fay);
    for (const credential of [undefined, bearer])
      assert.equal(await w.code(credential, securityPeriod, asked), "class_refused");
    const outside = w.look as unknown as (s: string, op: unknown, args: unknown) => Promise<unknown>;
    await assert.rejects(outside(fay, securityPeriod, { from: "yesterday", to: at(now) }), /arguments_malformed/);
    const end = (hourNow(w) + 1) * HOUR;
    for (const [begins, ends] of [
      [now, now],
      [now, now - HOUR],
      [now - 31 * DAY - HOUR, now],
      [now - 91 * DAY, now - 80 * DAY],
      [now, end + 1000],
    ] as const)
      assert.equal(await w.code(fay, securityPeriod, { from: at(begins), to: at(ends) }), "period_malformed");
    for (const [begins, ends] of [
      [now - 31 * DAY, now],
      [now - 90 * DAY, now - 60 * DAY],
      [now, end],
    ] as const)
      assert.equal(await w.code(fay, securityPeriod, { from: at(begins), to: at(ends) }), "accepted");
    const picture = await w.look(fay, securityPeriod, asked);
    assert.deepEqual([picture.from, picture.to, picture.hours.length], [at(end - 2 * HOUR), at(end), 2]);
  },

  // canon:3xma62 — How hard the team is being tried: the security screen's level and hour grid
  "an hour's usual is the median of its hour of the day over 28 days, a day with no count at none": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    for (let day = 1; day <= 28; day++) lay(w, "signin", 1 + day * 24, day <= 14 ? 2 : 6);
    for (let day = 1; day <= 10; day++) lay(w, "credential", 1 + day * 24, 5);
    lay(w, "rate", 1 + 29 * 24, 100);
    lay(w, "signin", 1, 3);
    lay(w, "credential", 0, 3);
    const picture = await period(w, fay, 2);
    const [before, present] = picture.hours;
    assert.deepEqual(before?.usual, { signin: 4, credential: 0, rate: 0, handover: 0, through: 0, total: 6 });
    assert.equal(before?.counts.total, 3);
    assert.deepEqual([present?.usual.total, present?.counts.total], [0, 3]);
    assert.deepEqual(
      [picture.totals.counts.total, picture.totals.usual.total, picture.totals.busiest],
      [6, 6, before?.hour],
      "the first of two equal hours",
    );
  },

  "countries stand by their attempts, most first, then by name, in the period alone": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    for (const [kind, hoursAgo, count, country] of [
      ["credential", 1, 4, "US"],
      ["rate", 1, 2, "US"],
      ["handover", 0, 5, "BR"],
      ["credential", 0, 1, "AT"],
      ["credential", 0, 1, "AR"],
      ["signin", 0, 7, ""],
      ["credential", 10, 50, "CN"],
    ] as const)
      lay(w, kind, hoursAgo, count, country);
    const { countries, unplaced } = await period(w, fay, 2);
    assert.deepEqual(
      [countries.map((one) => [one.country, one.count]), unplaced],
      [
        [
          ["US", 6],
          ["BR", 5],
          ["AR", 1],
          ["AT", 1],
        ],
        7,
      ],
    );
  },

  // canon:3xma62 — How hard the team is being tried: the security screen's level and hour grid
  "the level is raised by an hour of ten or more and over five times its usual, and high while that goes on": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const read = async (laid: () => void, hours = 7, endedAgo = 0) => {
      tamper(w.own, sql`DELETE FROM ${ATTEMPT_COUNTS}`);
      laid();
      const { level, since } = await period(w, fay, hours, endedAgo);
      return [level, since === null ? null : hourNow(w) - Date.parse(since) / HOUR];
    };
    const usualTwo = (hoursAgo: number) => {
      for (let day = 1; day <= 28; day++) lay(w, "credential", hoursAgo + day * 24, 2);
    };
    assert.deepEqual(await read(() => {}), ["ordinary", null]);
    assert.deepEqual(await read(() => lay(w, "credential", 4, 9)), ["ordinary", null], "under ten");
    const over = (count: number) => () => {
      usualTwo(4);
      lay(w, "credential", 4, count);
    };
    assert.deepEqual(await read(over(10)), ["ordinary", null], "five times its usual is not over it");
    assert.deepEqual(await read(over(11)), ["raised", 4]);
    assert.deepEqual(await read(() => lay(w, "rate", 4, 10)), ["raised", 4], "over a usual of none");
    for (const recent of [0, 1]) {
      const goingOn = () => {
        lay(w, "rate", 4, 10);
        lay(w, "signin", recent, 12);
      };
      assert.deepEqual(await read(goingOn), ["high", 4], `${recent} hours ago`);
    }
    assert.deepEqual(await read(() => lay(w, "signin", 2, 12), 7, 1), ["raised", 2], "over for an hour");
    assert.deepEqual(await read(() => lay(w, "through", 5, 1)), ["high", 5]);
  },

  // canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
  "log tools' figures are of the hours that begin in the stretch asked, and one nobody counts or can read is absent":
    async (state) => {
      const w = world(state);
      await w.founded();
      const figures = attemptFigures(w.started.root);
      lay(w, "signin", 2, 4, "US");
      lay(w, "signin", 2, 3);
      lay(w, "signin", 1, 50);
      const hour = (ago: number) => at((hourNow(w) - ago) * HOUR);
      assert.deepEqual(await figures(hour(2), hour(1)), { signin: 7, rate: 0, through: 0 });
      attemptCounter(w.started.root);
      assert.deepEqual(await figures(hour(2), hour(0)), {
        signin: 57,
        credential: 0,
        rate: 0,
        handover: 0,
        through: 0,
      });
      for (const [begins, ends] of [
        [hour(1), hour(1)],
        [hour(1), hour(2)],
        [hour(200 * 24), hour(0)],
        ["not an instant" as Instant, hour(0)],
      ] as const)
        assert.equal(await figures(begins, ends), null);
    },

  "a count is dropped once no hour a period may hold takes its usual from it": async (state) => {
    const w = world(state);
    await w.founded();
    lay(w, "credential", 118 * 24 + 1, 4);
    lay(w, "credential", 118 * 24, 3);
    attemptCounter(w.started.root)("rate", null);
    assert.deepEqual(
      w
        .rows(sql`SELECT hour, count FROM ${ATTEMPT_COUNTS} ORDER BY hour`)
        .map((row) => [hourNow(w) - Number(row.hour), Number(row.count)]),
      [
        [118 * 24, 3],
        [0, 1],
      ],
    );
  },

  // canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
  "a count that cannot be written is dropped, and figures that cannot be read are none, never zero": async (state) => {
    const w = world(state);
    await w.founded();
    const count = attemptCounter(w.started.root);
    const [table] = [
      ...state.storage.sql.exec(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%credentials%attempt_counts'",
      ),
    ];
    state.storage.sql.exec(`DROP TABLE "${String(table?.name)}"`);
    count("credential", "US");
    assert.equal(await attemptFigures(w.started.root)(at(w.clock.now() - HOUR), at(w.clock.now())), null);
  },

  // canon:a2kr29 — When the team's security level becomes high, administrators are told once, as Noticed
  "administrators are told once of each stretch of a high level, for a week after it, and nobody else is": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const catalog = createItemCatalog();
    const items = value(bindItemPackage(catalog, CREDENTIALS_PACKAGE.name, SECURITY_ITEMS));
    assert.deepEqual(value(registerSecurityItems(w.started.root, items)), [
      "security_level",
      "signing_keys_approved",
      "browsers_not_seen_before",
    ]);
    refusedWith(registerSecurityItems(w.started.root, items), "item_producer_taken");
    const reader = itemReader(catalog);
    const told = async (session: string): Promise<readonly ReadItem[]> => {
      const never = new Promise<never>(() => {});
      const [reading] = value(await readItems(reader, await w.admit(session), 10, never)).producers;
      return reading?.answered === true ? reading.items : assert.fail(JSON.stringify(reading));
    };
    assert.deepEqual(await told(fay), []);
    lay(w, "signin", 5, 30);
    lay(w, "signin", 3, 20);
    const [first, ...none] = await told(fay);
    const began = at((hourNow(w) - 5) * HOUR);
    const ended = at((hourNow(w) - 1) * HOUR);
    assert.deepEqual(none, [], "the hour between them ends nothing");
    for (const endedAgo of [4, 3, 2])
      assert.equal((await period(w, fay, 24, endedAgo)).level === "ordinary", false, `${endedAgo} hours ago`);
    assert.deepEqual(
      [first?.kind.class, first?.kind.setAside, first?.case, first?.addressed, first?.raised],
      ["noticed", false, "installation", [{ to: "administrators" }], { at: began }],
    );
    assert.deepEqual(first?.detail, {
      code: "above_usual",
      values: { since: began, until: ended, attempts: 50, through: 0 },
    });
    assert.deepEqual(
      first?.options.map((one) => one.op.name),
      ["security_period"],
    );
    assert.deepEqual(await told(ann), []);
    lay(w, "through", 0, 1);
    const [latest, earlier] = await told(fay);
    assert.deepEqual([latest?.detail.code, latest?.detail.values.until, earlier?.id], ["got_through", null, first?.id]);
    const page = async (after: string | null) =>
      value(await readItemsAfter(reader, await w.admit(fay), "security_level", after, 1, new Promise<never>(() => {})));
    const start = await page(null);
    const rest = await page(start.answered ? start.next : "");
    assert.deepEqual(
      [start, rest].map((one) => (one.answered ? [one.items.map((item) => item.id), one.next === null] : one.failure)),
      [
        [[latest?.id], false],
        [[first?.id], true],
      ],
    );
    const lost = await page("nowhere");
    assert.equal(lost.answered ? null : lost.failure, "position_unknown");
    w.clock.advance(5 * HOUR);
    const again = await w.signedIn("fay");
    assert.deepEqual(
      (await told(again)).map((one) => one.id),
      [latest?.id, first?.id],
      "it lasts, and is the same item",
    );
    w.clock.advance(7 * DAY - 7 * HOUR);
    assert.deepEqual(
      (await told(await w.signedIn("fay"))).map((one) => one.id),
      [latest?.id],
    );
  },
});
