// What anyone reads of what a team published: each page, by the door and by its op, each file, and one answer for
// whatever is not published.
import assert from "node:assert/strict";
import {
  caseRatifyStatement,
  docketStatement,
  NS_DOCKET,
  NS_RATIFY,
  ratifyStatement,
  sha256Hex,
  verifySshsig,
} from "@civicsmith/found-signatures";
import { canonicalJson, type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import { type Material } from "@civicsmith/slice-case-facts";
import { checkCaseDocument } from "@civicsmith/slice-case-judging";
import { publicDocketRebuild, putBackAt, settleNumbers } from "@civicsmith/slice-public-docket";
import { caseFileOf, publishEdition, readyEdition } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { rebuilt } from "@civicsmith/workers-test/copies";
import {
  type CasesPage,
  PUBLIC_PAGE_BYTES,
  PUBLIC_PAGE_MOST,
  publicAddressOf,
  publicDataPath,
  publicPath,
  readPublicPath,
  readPulledPage,
  showMatterStake,
  startPublicRead,
} from "../../contract.ts";
import {
  ANA_M,
  act,
  ask,
  bytesOf,
  CHECKER,
  CLAIM,
  carry,
  caseOf,
  clearing,
  DREDGING_Q,
  document,
  file,
  held,
  id,
  LEASE,
  LEASE_ID,
  LEASE_Q,
  LEASE_TEXT,
  MINUTES,
  MINUTES_ID,
  MINUTES_TEXT,
  newCase,
  now,
  ORIGIN,
  OTHER_PROJECT,
  open,
  opened,
  PREPARED,
  PROJECT,
  page,
  place,
  publish,
  REPLY,
  refused,
  response,
  revised,
  settle,
  TWO_FINDINGS,
  takeBack,
  textOf,
  value,
  type World,
  withdrawal,
  world,
} from "./support.ts";

const NEVER = id<"CASE">("CASE-2026-0000000000000000");
const digest = (text: string) => {
  const read = sha256Hex(text);
  assert.ok(read !== null);
  return read;
};

/** A case at two editions, its docket with a reply and the withdrawal of the first. */
async function published(w: World) {
  const of = newCase(w);
  const first = await publish(w, caseOf(of));
  w.clock.advance(60_000);
  await publish(w, revised(w, of, { title: "The harbor lease, corrected" }));
  await place(w, of, response());
  await place(w, of, withdrawal("We misread the minutes."));
  await settle(w);
  return { of, first };
}

export const Cases = casesObject({
  // canon:wbh9js — The public page of an edition shows when it was signed and when it was published
  "the page of an edition says when it was signed and, apart from it, when it was published": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    const signedAt = now(w);
    const cleared = value(await clearing(w, caseOf(of)));
    w.clock.advance(60_000);
    const publishedAt = now(w);
    await carry(w, cleared);
    value(publishEdition(w.publication, value(await readyEdition(w.publication, w.ctx, cleared))));
    const { edition } = await page(w, { at: "case", case: of, edition: 1 });
    assert.deepEqual([edition.signedAt, edition.publishedAt], [signedAt, publishedAt]);
  },

  // canon:15k68j — Work products are reachable at a stable address; critical ones should be hosted on two independent platforms
  "a page says its own address, and none where the copy's is not known or no address asks for the page": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { of } = await published(w);
    const other = newCase(w);
    await publish(w, caseOf(other));
    const target = { at: "docket", case: of, after: null } as const;
    assert.equal(publicAddressOf(w.publicRead, target), `${ORIGIN}${publicPath(target)}`);
    assert.equal(publicAddressOf(w.publicRead, { at: "team" }), `${ORIGIN}/`);
    const list = async (project: string | null, after: string | null) =>
      value((await ask(w, "list_cases", { project, after, limit: 1 })) as never) as CasesPage;
    const all = await list(null, null);
    assert.ok(all.next !== null);
    assert.equal(all.address, `${ORIGIN}/public/cases`);
    // The address a page gives is answered by that page.
    const { address } = await list(null, all.next);
    const { target: again } = value(readPublicPath((address ?? "").slice(ORIGIN.length)));
    assert.deepEqual(again, { at: "cases", after: all.next });
    const one = await list(PROJECT, null);
    assert.ok(one.next !== null);
    assert.deepEqual([one.address, (await list(PROJECT, one.next)).address], [null, null]);
    w.now.origin = null;
    assert.equal(publicAddressOf(w.publicRead, target), null);
    const feed = await page(w, { at: "feed", case: of });
    assert.deepEqual([feed.address, feed.entries.map((entry) => entry.address)], [null, [null, null]]);
  },

  // canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
  "a feed gives the newest hundred entries, and says one taken back changed when that was placed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    for (let i = 1; i <= PUBLIC_PAGE_MOST; i++) await place(w, of, response(`Reply ${i}`));
    const placed = now(w);
    w.clock.advance(60_000);
    await place(w, of, takeBack(2));
    const { entries, updated } = await page(w, { at: "feed", case: of });
    assert.deepEqual(
      entries.map(({ entry }) => entry.entry),
      Array.from({ length: PUBLIC_PAGE_MOST }, (_, i) => PUBLIC_PAGE_MOST + 1 - i),
    );
    assert.equal(updated, now(w));
    assert.deepEqual(
      entries.slice(-2).map((entry) => entry.updated),
      [placed, now(w)],
    );
  },

  "a finding's page is cut before it is too long for another copy to take, and the next begins there": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const cases = [];
    for (let i = 0; i < 5; i++) {
      const of = newCase(w);
      await publish(w, caseOf(of));
      cases.push(of);
    }
    // Every case of the project gives the stake in its matter, so a long one makes each item of the page long.
    const says = "a".repeat(Math.floor(PUBLIC_PAGE_BYTES / 4.5));
    value(showMatterStake(w.publicRead, PROJECT, { says, since: now(w) }));
    const first = await page(w, { at: "finding", question: LEASE_Q, after: null });
    const rest = await page(w, { at: "finding", question: LEASE_Q, after: first.next });
    const casesOf = (one: typeof first) => one.published.map((its) => its.in.case);
    assert.deepEqual([casesOf(first), casesOf(rest), rest.next], [cases.slice(0, 4), cases.slice(4), null]);
    assert.ok(new TextEncoder().encode(JSON.stringify(first)).length <= PUBLIC_PAGE_BYTES);
  },

  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  // canon:wbh9js — The public page of an edition shows when it was signed and when it was published
  // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
  "an edition asked for is the one answered, whole, with its stamp and that a newer one exists; none asked for is the newest":
    async (state, env) => {
      const w = await world(state, env);
      const { of, first } = await published(w);
      const one = await page(w, { at: "case", case: of, edition: 1 });
      assert.equal(one.asked, "this_edition");
      assert.equal(one.edition.edition, 1);
      assert.equal(one.edition.standing.newest, 2);
      assert.equal(one.edition.standing.withdrawn, true);
      assert.deepEqual(
        one.edition.standing.stamps.map((stamp) => stamp.is === "withdrawn" && [stamp.entry, stamp.reason]),
        [[2, "We misread the minutes."]],
      );
      assert.equal(one.edition.publishedAt, first.publishedAt);
      assert.equal(one.edition.displayName, "Harbor Watch, as it was");
      assert.equal(one.docketEntries, 2);
      const newest = await page(w, { at: "case", case: of, edition: null });
      assert.equal(newest.asked, "newest");
      assert.equal(newest.edition.edition, 2);
      assert.equal(newest.address, `${ORIGIN}/public/cases/${of}/editions/2`);
      assert.deepEqual(
        newest.editions.map(({ edition, document }) => [edition, document]),
        [
          [1, first.document],
          [2, newest.edition.sha256],
        ],
      );
      // The text is the signed one, from which anyone has the case's facts and its digest.
      const { text } = one.edition.document;
      assert.equal(sha256(text), first.document);
      assert.deepEqual(checkCaseDocument(value(readCaseDocument(text))), []);
    },

  // canon:krb8v7 — A published case is revised only as a new edition
  "in a copy put back a case is read as before, and each page and file of it says that something later may be missing":
    async (state, env) => {
      const w = await world(state, env);
      const { of, first } = await published(w);
      const read = async () => {
        const one = await page(w, { at: "case", case: of, edition: null });
        const docket = await page(w, { at: "docket", case: of, after: null });
        const feed = await page(w, { at: "feed", case: of });
        const entry = await page(w, { at: "entry", case: of, entry: 1 });
        const seals = await page(w, { at: "seals", case: of, edition: 1, after: null });
        const [listed] = (await page(w, { at: "cases", after: null })).cases;
        const [found] = (await page(w, { at: "finding", question: LEASE_Q, after: null })).published;
        assert.ok(listed !== undefined && found !== undefined);
        const pages = [one, docket, feed, entry, seals, listed, found];
        return {
          pages: pages.map(({ laterMissing: _, ...rest }) => rest),
          lacking: pages.map((its) => its.laterMissing),
        };
      };
      const text = { at: "file", sha256: first.document } as const;
      const carrying = async () => {
        const [its, answer] = [
          await page(w, { at: "fingerprint", sha256: first.document }),
          value(await open(w, text)),
        ];
        assert.ok(its.found === "published" && answer.as === "file");
        assert.deepEqual(its.laterMissing, answer.file.laterMissing);
        return { lacking: answer.file.laterMissing, tag: answer.tag };
      };
      const never = async () => {
        const its = await page(w, { at: "fingerprint", sha256: sha256("never published") });
        return its.found === "not_published" ? its.putBackAt : its.found;
      };
      const before = await read();
      assert.deepEqual([before.lacking, await never()], [Array(7).fill(null), null]);
      assert.deepEqual(await carrying(), { lacking: [], tag: first.document });

      rebuilt(publicDocketRebuild(w.docket));
      const since = putBackAt(w.docket);
      const during = await read();
      assert.deepEqual(during.pages, before.pages);
      assert.deepEqual(during.lacking, Array(7).fill({ numbers: "to_compare", since }));
      const { lacking, tag } = await carrying();
      assert.deepEqual([lacking, await never()], [[of], since]);
      // Whoever holds the file from before is told, and so are they once it is settled.
      assert.equal(value(await open(w, text, first.document)).as, "file");
      assert.equal(value(await open(w, text, tag)).as, "unchanged");
      const asked = { at: "case", case: of, edition: null } as const;
      const given = await page(w, asked);
      assert.deepEqual(value(readPulledPage(asked, canonicalJson(given as unknown as JsonValue))), given);

      const [edition, entry] = [given.edition, (await page(w, { at: "docket", case: of, after: null })).entries.at(-1)];
      assert.ok(entry !== undefined);
      const last = {
        edition: { number: edition.edition, sha256: edition.sha256 },
        entry: { number: entry.entry, sha256: entry.sha256 },
      };
      value(settleNumbers(w.docket, { case: of, project: PROJECT }, last, ANA_M));
      assert.deepEqual(await read(), before);
      assert.deepEqual(await carrying(), { lacking: [], tag: first.document });
    },

  // canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
  // canon:5ph26k — A case has no strength of its own
  // canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
  "each finding opens with its role, the bar and its own strength against it, and the case has none": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    const doc = caseOf(of, TWO_FINDINGS, [{ key: "lease" }, { key: "dredging", role: "supporting" }]);
    await publish(w, doc);
    const read = await page(w, { at: "case", case: of, edition: 1 });
    assert.ok(Array.isArray(read.findings));
    assert.deepEqual(
      read.findings.map((one) => "key" in one && [one.key, one.question, one.role, one.bar]),
      [
        ["lease", LEASE_Q, "relied_on", { capture: "B", connection: "C" }],
        ["dredging", DREDGING_Q, "supporting", { capture: "B", connection: "C" }],
      ],
    );
    assert.deepEqual(
      read.findings.map((one) => "strength" in one && one.strength),
      doc.findings.map(({ strength }) => strength),
    );
    assert.deepEqual(
      read.findings.map((one) => "against" in one && one.against),
      [{ stands: "meets" }, { stands: "short", on: ["capture"] }],
    );
    assert.equal(Object.hasOwn(read, "strength"), false);
  },

  // canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
  // canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
  "each signature of an edition verifies over the statement shown beside it, by the edition's key": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { of, first } = await published(w);
    const { signatures, edition } = await page(w, { at: "case", case: of, edition: 1 });
    assert.ok(Array.isArray(signatures));
    assert.deepEqual(
      signatures.map((one) => "over" in one && one.over),
      ["case", { finding: "lease" }, { material: MINUTES }, { material: LEASE }],
    );
    const statements = [
      caseRatifyStatement(of, 1, digest(first.document)),
      ...["INFO-2026-0001-port-minutes", "INFO-2026-0002-port-lease"].map((its, i) =>
        ratifyStatement(its, digest(i === 0 ? MINUTES : LEASE)),
      ),
    ].map((one) => new TextDecoder().decode(one));
    assert.deepEqual(
      [signatures[0], signatures[2], signatures[3]].map(
        (one) => one !== undefined && "statement" in one && one.statement,
      ),
      statements,
    );
    for (const one of signatures) {
      assert.ok("statement" in one && one.signature !== null);
      const verified = await verifySshsig(one.signature, new TextEncoder().encode(one.statement), NS_RATIFY, [
        edition.key,
      ]);
      assert.equal(verified.ok, true, JSON.stringify([one.over, verified]));
    }
  },

  // canon:7xc2hd — The public never reaches the working record
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
  "a case prepared, one half signed and one never made give one answer, byte for byte, and change no other": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { of } = await published(w);
    const targets = (its: Id<"CASE">) =>
      [
        { at: "case", case: its, edition: null },
        { at: "case", case: its, edition: 1 },
        { at: "docket", case: its, after: null },
        { at: "entry", case: its, entry: 1 },
        { at: "feed", case: its },
        { at: "seals", case: its, edition: 1, after: null },
        { at: "complete_edition", case: its, edition: 1 },
      ] as const;
    const before = canonicalJson((await page(w, { at: "cases", after: null })) as unknown as JsonValue);
    const prepared = newCase(w);
    // Signed, cleared and its files brought to the published store, but never committed.
    const secret = held("a text nobody has published");
    const materials = [
      document(MINUTES, MINUTES_ID, { text: secret }),
      document(LEASE, LEASE_ID, { text: LEASE_TEXT }),
    ];
    const title = "A case nobody has published";
    const cleared = value(await clearing(w, caseOf(prepared, { project: OTHER_PROJECT, title, materials })));
    await carry(w, cleared);
    for (const [i, target] of targets(prepared).entries()) {
      const made = JSON.stringify(await open(w, target));
      assert.equal(made, JSON.stringify(await open(w, targets(NEVER)[i] ?? target)));
      assert.match(made, /"case_unknown"/);
    }
    assert.equal(canonicalJson((await page(w, { at: "cases", after: null })) as unknown as JsonValue), before);
    refused(await open(w, { at: "file", sha256: secret }), "file_unknown");
    assert.equal((await page(w, { at: "fingerprint", sha256: secret })).found, "not_published");
    refused(await open(w, { at: "case", case: of, edition: 3 }), "edition_unknown");
    refused(await open(w, { at: "complete_edition", case: of, edition: 3 }), "edition_unknown");
    refused(await open(w, { at: "seals", case: of, edition: 3, after: null }), "edition_unknown");
    refused(await open(w, { at: "entry", case: of, entry: 3 }), "entry_unknown");
    const hidden = value((await ask(w, "list_cases", { project: OTHER_PROJECT, after: null, limit: 5 })) as never);
    const nothing = value((await ask(w, "list_cases", { project: "PROJ-none", after: null, limit: 5 })) as never);
    assert.deepEqual(hidden, nothing);
  },

  // canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
  "each op gives a stranger and a member the page the door gives": async (state, env) => {
    const w = await world(state, env);
    const { of } = await published(w);
    const list = { after: null, limit: 100 };
    for (const [op, args, target] of [
      ["read_team_page", {}, { at: "team" }],
      ["list_cases", { project: null, ...list }, { at: "cases", after: null }],
      ["read_case", { case: of, edition: null }, { at: "case", case: of, edition: null }],
      ["read_published_finding", { question: LEASE_Q, ...list }, { at: "finding", question: LEASE_Q, after: null }],
      ["read_docket", { case: of, ...list }, { at: "docket", case: of, after: null }],
      ["read_docket_entry", { case: of, entry: 1 }, { at: "entry", case: of, entry: 1 }],
      ["read_opened_seals", { case: of, edition: 1, ...list }, { at: "seals", case: of, edition: 1, after: null }],
      ["check_fingerprint", { sha256: MINUTES.toUpperCase() }, { at: "fingerprint", sha256: MINUTES }],
      ["read_checker_page", {}, { at: "checker" }],
    ] as const) {
      const byDoor = await page(w, target);
      for (const who of [undefined, "ana"])
        assert.deepEqual(await ask(w, op, args, who), { ok: true, value: byDoor }, op);
    }
  },

  "each op refuses what it says it refuses": async (state, env) => {
    const w = await world(state, env);
    const { of } = await published(w);
    const code = async (op: string, args: object) => {
      const answer = await ask(w, op, args);
      return answer.ok ? "ok" : answer.code;
    };
    const list = { after: null, limit: 1 };
    const listed = [
      ["list_cases", { project: null }],
      ["read_published_finding", { question: LEASE_Q }],
      ["read_docket", { case: of }],
      ["read_opened_seals", { case: of, edition: 1 }],
    ] as const;
    for (const [op, args] of listed) {
      for (const limit of [0, 101, 1.5, -1])
        assert.equal(await code(op, { ...args, after: null, limit }), "limit_refused");
      assert.equal(await code(op, { ...args, after: "elsewhere", limit: 1 }), "position_unknown", op);
      assert.equal(await code(op, { ...args, after: 4, limit: 1 }), "arguments_malformed", op);
      assert.equal(await code(op, { ...args, after: null, limit: "1" }), "arguments_malformed", op);
    }
    for (const [op, args] of [
      ["read_case", { case: "INQ-2026-0001", edition: null }],
      ["read_case", { case: of, edition: 0 }],
      ["read_docket_entry", { case: of, entry: "1" }],
      ["check_fingerprint", { sha256: "abc" }],
      ["read_published_finding", { question: of, ...list }],
    ] as const)
      assert.equal(await code(op, args), "arguments_malformed", op);
    assert.equal(await code("read_case", { case: NEVER, edition: null }), "case_unknown");
    assert.equal(await code("read_case", { case: of, edition: 9 }), "edition_unknown");
    assert.equal(await code("read_docket", { case: NEVER, ...list }), "case_unknown");
    assert.equal(await code("read_docket_entry", { case: NEVER, entry: 1 }), "case_unknown");
    assert.equal(await code("read_docket_entry", { case: of, entry: 9 }), "entry_unknown");
    assert.equal(await code("read_opened_seals", { case: NEVER, edition: 1, ...list }), "case_unknown");
    assert.equal(await code("read_opened_seals", { case: of, edition: 9, ...list }), "edition_unknown");
    // A position of one list is none in another.
    const { next } = value((await ask(w, "read_docket", { case: of, ...list })) as never) as { next: string };
    assert.equal(await code("list_cases", { project: null, after: next, limit: 1 }), "position_unknown");
  },

  // canon:6cn64k — A finding serves many cases, and a project may span several
  // canon:5ph26k — A case has no strength of its own
  "a finding's page gives what each edition says of it, oldest first, page by page, and nothing for a question never published":
    async (state, env) => {
      const w = await world(state, env);
      const { of } = await published(w);
      const other = newCase(w);
      // Nobody relied on the minutes there, so that an owner did is not said.
      const materials = caseOf(other).materials.map((one) =>
        one.sha256 === MINUTES ? ({ ...one, selfAttested: null } as Material) : one,
      );
      const restated = caseOf(other, { ...TWO_FINDINGS, materials, project: OTHER_PROJECT, bar: null }, [
        { key: "lease", role: "supporting" },
        { key: "dredging" },
      ]);
      await publish(w, restated);
      const all = await page(w, { at: "finding", question: LEASE_Q, after: null });
      assert.deepEqual(
        all.published.map((one) => [one.in.case, one.in.edition, one.claim, one.opening.role]),
        [
          [of, 1, CLAIM, "relied_on"],
          [of, 2, CLAIM, "relied_on"],
          [other, 1, CLAIM, "supporting"],
        ],
      );
      const [, , without] = all.published;
      assert.deepEqual([without?.opening.bar, without?.opening.against], [null, { stands: "no_bar" }]);
      assert.equal(all.next, null);
      const walked = [];
      let after: string | null = null;
      do {
        const answer = await ask(w, "read_published_finding", { question: LEASE_Q, after, limit: 1 });
        const one = value(answer as never) as typeof all;
        walked.push(...one.published);
        after = one.next;
      } while (after !== null);
      assert.deepEqual(walked, all.published);
      const none = await page(w, { at: "finding", question: id<"INQ">("INQ-2026-0009-never-asked"), after: null });
      assert.deepEqual([none.published, none.next], [[], null]);
    },

  // canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
  // canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
  "the docket gives each entry with a signature another copy verifies, and the feed gives them newest first": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { of, first } = await published(w);
    const docket = await page(w, { at: "docket", case: of, after: null });
    assert.equal(docket.title, "The harbor lease, corrected");
    assert.deepEqual(
      docket.entries.map(({ entry, kind }) => [entry, kind]),
      [
        [1, "response"],
        [2, "withdrawal"],
      ],
    );
    for (const { entry, sha256: its, key, says } of docket.entries) {
      assert.ok("text" in says);
      const statement = docketStatement(of, entry, digest(its));
      assert.ok(statement.ok);
      const verified = await verifySshsig(says.signature, statement.bytes, docket.namespace, [key]);
      assert.equal(verified.ok, true);
      assert.equal(sha256(says.text), its);
    }
    assert.equal(docket.namespace, NS_DOCKET);
    const feed = await page(w, { at: "feed", case: of });
    assert.equal(feed.firstEdition, first.document);
    assert.deepEqual(
      feed.entries.map(({ address, entry }) => [address, entry.entry]),
      [
        [`${ORIGIN}/public/cases/${of}/docket/2`, 2],
        [`${ORIGIN}/public/cases/${of}/docket/1`, 1],
      ],
    );
    assert.equal(feed.updated, docket.entries[1]?.publishedAt);
    assert.deepEqual((await page(w, { at: "entry", case: of, entry: 2 })).entry, docket.entries[1]);
    const quiet = newCase(w);
    const { publishedAt } = await publish(w, caseOf(quiet, { project: OTHER_PROJECT }));
    const empty = await page(w, { at: "feed", case: quiet });
    assert.deepEqual([empty.entries, empty.updated], [[], publishedAt]);
  },

  "the list of cases gives the first finding each relies on, though one it does not rely on stands before it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await publish(w, caseOf(newCase(w), TWO_FINDINGS, [{ key: "dredging", role: "supporting" }, { key: "lease" }]));
    const { cases } = await page(w, { at: "cases", after: null });
    assert.deepEqual(
      cases.map(({ firstReliedOn }) => firstReliedOn),
      [CLAIM],
    );
  },

  // canon:gpxv9c — The public reads need no credential and are answered from the published record only
  "what came from outside is only ever downloaded, whatever it is; what Civicsmith wrote is shown": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { of } = await published(w);
    const files = value(caseFileOf(w.publication, { case: of, edition: 1 }));
    const seen = new Map<string, readonly string[]>();
    for (const { path, sha256: its, bytes } of files.manifest.files) {
      const served = await file(w, { at: "file", sha256: its });
      assert.equal(served.size, bytes, path);
      assert.equal(sha256(await textOf(served)), its, path);
      assert.match(served.name, /^[A-Za-z0-9.-]+$/);
      if (path === "findings/lease/finding.json") assert.equal(served.name, `${of}-1-lease.json`);
      seen.set(path.replace(/[0-9a-f]{64}/g, "*"), [served.show, served.media]);
    }
    const [text, json] = ["text/plain; charset=utf-8", "application/json; charset=utf-8"];
    assert.deepEqual(Object.fromEntries(seen), {
      "case.md": ["in_page", text],
      "case.md.sig": ["in_page", text],
      "complete-edition.html": ["in_page", "text/html; charset=utf-8"],
      "findings/lease/finding.json": ["in_page", json],
      "findings/lease/finding.json.sig": ["in_page", text],
      "materials/*/extracted-text.json": ["download", "application/octet-stream"],
      "materials/*/material.sig": ["in_page", text],
      "materials/*/original": ["download", "application/octet-stream"],
    });
    const manifest = await file(w, { at: "file", sha256: files.sha256 });
    assert.deepEqual([manifest.show, manifest.media], ["in_page", json]);
    const complete = await file(w, { at: "complete_edition", case: of, edition: 1 });
    assert.equal(complete.sha256, files.completeEdition);
    assert.match(await textOf(complete), /The harbor lease/);
    const reply = await file(w, { at: "file", sha256: sha256(REPLY) });
    assert.deepEqual([reply.show, reply.media], ["download", "application/octet-stream"]);
    // A page that carries a script, and a picture that can, are bytes like any other.
    for (const hostile of ["<!doctype html><script>alert(1)</script>", '<svg onload="alert(1)"/>']) {
      await place(w, of, response(hostile));
      const served = await file(w, { at: "file", sha256: sha256(hostile) });
      assert.deepEqual([served.show, served.media], ["download", "application/octet-stream"]);
    }
    const { entry } = await page(w, { at: "entry", case: of, entry: 1 });
    assert.equal((await file(w, { at: "file", sha256: entry.sha256 })).show, "in_page");
  },

  "a file is read by any range within it, and its archive once it is written": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const served = await file(w, { at: "file", sha256: MINUTES });
    const whole = bytesOf(MINUTES);
    assert.deepEqual(value(await served.read({ offset: 4, length: 7 })), whole.slice(4, 11));
    assert.deepEqual(value(await served.read({ offset: 4, length: 9999 })), whole.slice(4));
    for (const range of [
      { offset: -1, length: 1 },
      { offset: 0, length: 0 },
      { offset: whole.length, length: 1 },
    ])
      refused(await served.read(range), "range_malformed");
    for (let i = 0; i < 6; i++) {
      await settle(w);
      w.clock.advance(1_000);
    }
    const { caseFile } = await page(w, { at: "case", case: of, edition: 1 });
    const { archives } = caseFile;
    assert.equal(archives.state, "written");
    const part = archives.state === "written" ? archives.parts[0] : undefined;
    assert.ok(part !== undefined);
    const archive = await file(w, { at: "file", sha256: part.sha256 });
    assert.deepEqual([archive.size, archive.show, archive.name], [part.bytes, "download", `${of}-1-part-1.zip`]);
    // A file the store has lost is refused as Civicsmith's own failure, before any of it is begun.
    for (const { key } of (await env.FILES.list()).objects) if (key.includes(MINUTES)) await env.FILES.delete(key);
    refused(await open(w, { at: "file", sha256: MINUTES }), "file_lost");
    refused(await served.read({ offset: 0, length: 1 }), "file_lost");
  },

  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  "while the files cannot be reached a file is refused as that, and every page still answers": async (state, env) => {
    let failing = false;
    const flaky = new Proxy(env.FILES, {
      get(bucket, name) {
        const held: unknown = Reflect.get(bucket, name);
        if (typeof held !== "function") return held;
        return (...given: unknown[]) => {
          if (failing) throw new Error("the bucket does not answer");
          return Reflect.apply(held, bucket, given) as unknown;
        };
      },
    });
    const w = await world(state, { ...env, FILES: flaky });
    const { of } = await published(w);
    failing = true;
    refused(await open(w, { at: "file", sha256: MINUTES }), "files_unavailable");
    assert.equal((await page(w, { at: "case", case: of, edition: 1 })).edition.edition, 1);
    // What this package's scope holds as text needs no store of files.
    assert.match(await textOf(await file(w, { at: "complete_edition", case: of, edition: 1 })), /The harbor lease/);
  },

  "a second start is refused, naming the package that refused it and its code": async (state, env) => {
    let again: ReturnType<typeof startPublicRead> | null = null;
    await world(state, env, (given) => {
      again = startPublicRead(given);
    });
    assert.deepEqual(again, {
      ok: false,
      code: "registration_refused",
      kernel: "kernel-ops",
      kernelCode: "op_name_taken",
    });
  },

  // canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
  // canon:wft8ra — Verification is mechanical
  "a fingerprint is told by every place that has it": async (state, env) => {
    const w = await world(state, env);
    const { of } = await published(w);
    const found = await page(w, { at: "fingerprint", sha256: MINUTES_TEXT });
    assert.deepEqual(
      found.found === "published" && found.places,
      [1, 2].map((edition) => ({ at: { case: of, edition }, path: `materials/${MINUTES}/extracted-text.json` })),
    );
  },

  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  "each weekly seal opened for an edition is listed in order and served by its digest": async (state, env) => {
    const w = await world(state, env);
    const { of } = await published(w);
    const none = await page(w, { at: "seals", case: of, edition: 1, after: null });
    assert.deepEqual([none.openings, none.next, none.title], [[], null, "The harbor lease"]);
    w.now.openings.push(...[1, 2, 3].map((part) => opened(w, of, [LEASE_Q], part)), opened(w, of, [LEASE_Q], 1, 2));
    await settle(w);
    const all = await page(w, { at: "seals", case: of, edition: 1, after: null });
    assert.deepEqual(
      all.openings.map((one) => [one.text, one.sha256, one.openedAt]),
      w.now.openings.slice(0, 3).map(({ text, at }) => [text, sha256(text), at]),
    );
    const walked = [];
    let after: string | null = null;
    do {
      const args = { case: of, edition: 1, after, limit: 2 };
      const one = value((await ask(w, "read_opened_seals", args)) as never) as typeof all;
      walked.push(...one.openings);
      after = one.next;
    } while (after !== null);
    assert.deepEqual(walked, all.openings);
    const [first] = w.now.openings;
    assert.ok(first !== undefined);
    const its = sha256(first.text);
    const served = await file(w, { at: "file", sha256: its });
    assert.equal(await textOf(served), first.text);
    assert.equal(served.show, "in_page");
    refused(await served.read({ offset: served.size, length: 1 }), "range_malformed");
    const found = await page(w, { at: "fingerprint", sha256: its });
    assert.deepEqual(found.found === "published" && found.places, [
      { at: { case: of, edition: 1 }, sealOf: first.week },
    ]);
  },

  // canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
  // canon:ndm7nh — The case file's format is published and versioned, under an open specification
  "the checker's program and each format's specification are served, and a program that cannot be read says so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const checker = await page(w, { at: "checker" });
    assert.deepEqual(checker.program, CHECKER);
    const program = await file(w, { at: "program" });
    assert.deepEqual(
      [program.sha256, program.show, program.name, sha256(await textOf(program))],
      [CHECKER.sha256, "download", CHECKER.name, CHECKER.sha256],
    );
    refused(await program.read({ offset: CHECKER.size, length: 1 }), "range_malformed");
    for (const format of [...checker.formats, ...checker.sealFormats]) {
      const specification = await file(w, { at: "specification", format });
      assert.equal(specification.media, "text/plain; charset=utf-8");
      assert.match(await textOf(specification), new RegExp(format));
    }
    w.now.program = null;
    refused(await open(w, { at: "program" }), "program_unavailable");
    refused(await program.read({ offset: 0, length: 1 }), "program_unavailable");
  },

  // canon:gpxv9c — The public reads need no credential and are answered from the published record only
  // canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
  "no public read writes a row or asks any other package": async (state, env) => {
    const w = await world(state, env);
    const { of } = await published(w);
    await act(w, "claim_domain", { host: "harbor.example.org" });
    const rows = () => {
      const { sql } = state.storage;
      const tables = sql.exec(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf%' ESCAPE '\\'",
      );
      return JSON.stringify(
        tables.toArray().map(({ name }) => [name, sql.exec(`SELECT * FROM "${String(name)}"`).toArray()]),
      );
    };
    const before = rows();
    w.outside.count = 0;
    const asked = w.asked.length;
    for (const target of [
      { at: "team" },
      { at: "keys" },
      { at: "cases", after: null },
      { at: "case", case: of, edition: null },
      { at: "complete_edition", case: of, edition: 1 },
      { at: "seals", case: of, edition: 1, after: null },
      { at: "finding", question: LEASE_Q, after: null },
      { at: "docket", case: of, after: null },
      { at: "entry", case: of, entry: 1 },
      { at: "feed", case: of },
      { at: "file", sha256: MINUTES },
      { at: "fingerprint", sha256: MINUTES },
      { at: "checker" },
      { at: "program" },
      { at: "specification", format: "civicsmith-case/1" },
    ] as const) {
      value(await open(w, target));
      // Each has an address, and it is read back as what it asks for.
      assert.deepEqual(value(readPublicPath(publicPath(target))), { target, form: "drawn" });
    }
    assert.equal(rows(), before);
    assert.equal(w.outside.count, 0);
    assert.equal(w.asked.length, asked);
    assert.match(publicDataPath({ at: "docket", case: of, after: "a.1" }), /\?after=a\.1&as=data$/);
  },

  "an answer already held is said to be so by its tag, until it changes": async (state, env) => {
    const w = await world(state, env);
    const { of } = await published(w);
    const target = { at: "docket", case: of, after: null } as const;
    const { tag } = value(await open(w, target));
    assert.deepEqual(value(await open(w, target, tag)), { as: "unchanged", tag });
    assert.equal(tag, sha256(canonicalJson((await page(w, target)) as unknown as JsonValue)));
    await place(w, of, response("Another reply"));
    const later = value(await open(w, target, tag));
    assert.equal(later.as, "page");
    assert.notEqual(later.tag, tag);
    assert.deepEqual(value(await open(w, { at: "file", sha256: MINUTES }, MINUTES)), { as: "unchanged", tag: MINUTES });
  },

  // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the stake in a case's matter stands on every page that gives the case, as declared, as none or as never told":
    async (state, env) => {
      const w = await world(state, env);
      const { of } = await published(w);
      const stakes = async () => {
        const cases = await page(w, { at: "cases", after: null });
        const findings = await page(w, { at: "finding", question: LEASE_Q, after: null });
        return [
          ...(await Promise.all([
            page(w, { at: "case", case: of, edition: 1 }),
            page(w, { at: "docket", case: of, after: null }),
            page(w, { at: "entry", case: of, entry: 1 }),
            page(w, { at: "feed", case: of }),
            page(w, { at: "seals", case: of, edition: 1, after: null }),
          ])),
          ...cases.cases,
          ...findings.published,
        ].map(({ matterStake }) => JSON.stringify(matterStake));
      };
      assert.deepEqual([...new Set(await stakes())], ['"stake_untold"']);
      const stake = { says: "Two of us rent a berth there.", since: PREPARED };
      assert.deepEqual(showMatterStake(w.publicRead, PROJECT, stake), { ok: true, value: true });
      assert.deepEqual([...new Set(await stakes())], [JSON.stringify(stake)]);
      value(showMatterStake(w.publicRead, PROJECT, null));
      assert.deepEqual([...new Set(await stakes())], ['"stake_none"']);
      refused(showMatterStake(w.publicRead, OTHER_PROJECT, stake), "nothing_published");
      refused(showMatterStake(w.publicRead, id<string>("PROJ-none"), stake), "nothing_published");
    },
});
