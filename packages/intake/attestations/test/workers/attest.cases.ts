// What others can check a capture by: what each arrival owes and when it is asked for, how each asking came out, whose
// choice an archive save is, the team's signed receipts, and what a cut file carries of its container.
import assert from "node:assert/strict";
import { NS_TEAM, timestampInstant, verifySshsig } from "@civicsmith/found-signatures";
import {
  type ArchiveSaveChoice,
  archiveFolder,
  archiveRows,
  attemptsAfter,
  fetchAddress,
  reachabilityOf,
} from "@civicsmith/intake-fetch";
import { beginOwnBrowserFetch, OWN_BROWSER_COSTS, sourceLogins } from "@civicsmith/intake-member-sign-ins";
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cutReceiptAddress, type Observation, type Receipt } from "@civicsmith/kernel-provenance";
import * as kernelStore from "@civicsmith/kernel-store";
import { askHold, parseStoreName, purge, read, registerHoldCheck, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  ATTESTATIONS_PACKAGE,
  type Attestations,
  archiveSaving,
  armAttestations,
  attestationsOf,
  captureAttestations,
  cutAddress,
  forgetDocument,
  type NoArchiveSave,
  oweDayEndTimestamp,
  parseStatementKind,
  requestArchiveSave,
  requestTimestamp,
  retryAttestations,
  setArchiveSaving,
  signStatement,
  TEAM_NAMESPACE,
  teamKeys,
  timestampMade,
  timestampToken,
} from "../../contract.ts";
import {
  archiveSaves,
  authoritiesAnswer,
  digestSent,
  REJECTED,
  saved,
  stamped,
  stampsAsked,
  TSA,
} from "./authority.ts";
import type { Sent } from "./internet.ts";
import {
  at,
  bounds,
  DAY,
  HOUR,
  MINUTE,
  named,
  PAGE,
  refusedWith,
  SIGNING_KEY,
  START,
  signedInAt,
  TIPS,
  value,
  type World,
  web,
  world,
} from "./support.ts";

const TSAS = ["http://timestamp.digicert.com", "http://timestamp.sectigo.com", "http://rfc3161.ai.moda"];
const ARCHIVE = "web.archive.org/save (anonymous)";

/** A page fetched openly from its publisher by the caller. */
const direct = (ctx: CallContext, address = PAGE, signedInAs: "member" | null = null): Observation => ({
  route: "direct",
  locator: { locator: "address", address },
  fetch: { retrievedFrom: address, onBehalfOf: ctx.caller, directedBy: { directed: "none" }, signedInAs },
  servedBy: "records.example.gov",
  hostAlone: true,
  otherOrigins: [],
});
const COPY = `https://web.archive.org/web/20200102030405id_/${PAGE}`;
const fromArchive = (ctx: CallContext): Observation => ({
  route: "archive",
  locator: { locator: "address", address: PAGE },
  fetch: { retrievedFrom: COPY, onBehalfOf: ctx.caller, directedBy: { directed: "none" }, signedInAs: null },
  archive: "web.archive.org",
  archivedAt: at(Date.UTC(2020, 0, 2, 3, 4, 5)),
});
const UPLOAD: Observation = {
  route: "upload",
  locator: { locator: "in_hand", custody: "handed over at the counter" },
  source: { source: "stated", giver: "the city clerk" },
};
/** A file of another team's case that a member gave as files: its address was asked nothing. */
const GIVEN_CASE: Observation = {
  route: "imported",
  locator: { locator: "address", address: PAGE },
  fetch: null,
  publisher: "Partner Team",
  publisherShown: true,
  edition: sha256("their edition"),
};
type Held = { readonly capture: Sha256Hex; readonly document: Id<string>; readonly receipt: Receipt };
const cut = ({ capture, document }: Held, innerPath = "a.pdf"): Observation => ({
  route: "unpacked",
  container: capture,
  containerDocument: document,
  innerPath,
});
const partOf = (ctx: CallContext, { capture, document, receipt }: Held): Observation => ({
  route: "with_page",
  page: capture,
  pageDocument: document,
  pageArrival: { by: ctx.caller, at: receipt.at },
  locator: { locator: "address", address: `${PAGE}/seal.png` },
  retrievedFrom: `${PAGE}/seal.png`,
  servedBy: "records.example.gov",
  servedAt: at(START),
  archivedAt: null,
});
const redactedFrom = (ctx: CallContext, { capture, document }: Held): Observation => ({
  route: "redacted",
  original: capture,
  originalDocument: document,
  made: "by_member",
  madeBy: ctx.caller,
  madeAt: at(START),
  removed: [{ class: "home address", reason: "a private person's" }],
});
const IN_PERSON: Observation = {
  route: "in_person",
  locator: { locator: "in_hand", custody: "my own recording" },
  madeAt: at(START),
  deviceOrSetting: "a phone",
  attestation: "I made it",
};

async function begun(state: DurableObjectState, options?: Parameters<typeof world>[1]) {
  const w = await world(state, options);
  authoritiesAnswer(w.net);
  archiveSaves(w.net);
  return { w, ann: await w.as("ann") };
}

/** An address that holds what a member searched for, and what is kept of it once cut back. */
const PAID = "https://paid.example.org/results?name=jane+doe";
const KEPT = "https://paid.example.org/results";

/** Cuts back the address of an arrival at `PAID`, as the package that keeps paid marks does. */
const cutBack = (w: World, ctx: CallContext, { document, receipt }: Held) =>
  askHold(w.start.store, { form: "whole" }, (hold) =>
    w.inTx((tx) => {
      const arrivals = [{ document, at: receipt.at }];
      value(cutReceiptAddress(w.provenance, tx, ctx, { arrivals, kept: KEPT, hold }));
      cutAddress(w.attesting, tx, web(PAID), web(KEPT));
    }),
  );

const standing = (w: World, ctx: CallContext, capture: Sha256Hex): Attestations =>
  value(attestationsOf(w.attesting, ctx, capture));

/** Runs the consumer at its own wake, answering when that was. */
async function atWake(w: World): Promise<number> {
  const wake = await armAttestations(w.attesting);
  if (wake === null) assert.fail("nothing is wanted");
  w.clock.advance(Math.max(0, Date.parse(wake) - w.clock.now()));
  const fired = await w.fire();
  assert.deepEqual([fired.threw, fired.held], [[], []]);
  return Date.parse(wake);
}

/** The hour at which the timestamps of the day these cases begin on are asked for. */
const DAY_END = Date.UTC(2026, 11, 23, 3);

/** Takes in what a person handed over. */
const given = (w: World, ctx: CallContext, bytes: string) =>
  w.capture(ctx, bytes, UPLOAD, "team_setting", undefined, { givenByPerson: true, place: null });

/** The timestamps held, by how each was asked for, for whose coming in, and the instant it states. */
const stamps = ({ attempts }: Attestations) =>
  attempts.flatMap((one) =>
    one.kind === "timestamp" && one.outcome === "held" ? [[one.asked, one.arrival, one.states] as const] : [],
  );

const failing = (w: World) => {
  w.net.on(TSA, "no_answer");
  w.net.on(/\/save\//, { status: 523 });
};

const save = async (w: World, who: "ann" | "bo", capture: Sha256Hex) =>
  w.ask(await w.as(who), requestArchiveSave, { capture });
const turn = async (w: World, on: boolean) => w.done(await w.as("adm"), setArchiveSaving, { on });

/** The rows kept of a public register's file, which was read at its own address. */
const partOfRegister = (ctx: CallContext): Observation => ({
  route: "register_part",
  locator: { locator: "address", address: PAGE },
  fetch: {
    retrievedFrom: PAGE,
    onBehalfOf: ctx.caller,
    directedBy: { directed: "none" },
    signedInAs: null,
  },
  servedBy: "records.example.gov",
  fromDocument: null,
  file: sha256("the whole file"),
  fileOf: "file",
  inside: null,
  fileAt: "2026-12-20T08:00:00.000Z" as Instant,
  dropped: [],
});

export const Cases = casesObject({
  // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
  // canon:yevgcz — Co-attestation
  "a capture is owed both attestations in its own commit, asking no one, and is given them at the consumer's next run":
    async (state) => {
      const { w, ann } = await begun(state);
      const { capture } = w.capture(ann, "minutes", direct(ann));
      assert.equal(w.net.sent.length, 0);
      assert.deepEqual(standing(w, ann, capture), {
        attempts: [],
        owed: ["timestamp", "archive_save"],
        noArchiveSave: null,
        archiveSaveEnded: null,
        coAttested: false,
        signedReceipts: [],
        carried: [],
      });
      assert.equal(await atWake(w), START);
      const held = standing(w, ann, capture);
      const [timestamp, copy] = held.attempts;
      assert.ok(timestamp?.kind === "timestamp" && timestamp.outcome === "held");
      const { token, ...stated } = timestamp;
      assert.deepEqual(stated, {
        kind: "timestamp",
        outcome: "held",
        service: TSAS[0],
        states: at(START),
        asked: "at_capture",
        arrival: "not_given",
        at: at(START),
      });
      assert.deepEqual(copy, {
        kind: "archive_save",
        outcome: "held",
        service: ARCHIVE,
        copy: `https://web.archive.org/web/20261222093000/${PAGE}`,
        asked: "at_capture",
        at: at(START),
      });
      assert.deepEqual([held.owed, held.coAttested], [[], true]);
      // canon:a91wgz — Document
      assert.deepEqual(value(await w.ask(await w.as("bo"), captureAttestations, { capture })), held);
      const bytes = value(timestampToken(w.attesting, ann, capture, token));
      assert.equal(sha256(bytes), token);
      assert.equal(timestampInstant(bytes).ok, true);
      refusedWith(timestampToken(w.attesting, ann, capture, capture), "token_unknown");
      // canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
      assert.equal(await armAttestations(w.attesting), null);
      // Asked anonymously: an authority is sent the digest and an archive the address, with nothing of who asks.
      assert.equal(w.net.sent.length, 2);
      for (const sent of w.net.sent) {
        if (TSA.test(sent.address)) assert.equal(digestSent(sent), capture);
        assert.ok(!sent.headers.some(({ name }) => name === "user-agent" || name === "authorization"));
      }
      assert.deepEqual(saved(w.net), [PAGE]);
    },

  "what is held already is not owed again, and a capture its caller may not see is refused": async (state) => {
    const { w, ann } = await begun(state);
    const { capture } = w.capture(ann, "minutes", direct(ann));
    await atWake(w);
    w.capture(ann, "minutes", direct(ann));
    assert.deepEqual(standing(w, ann, capture).owed, []);
    refusedWith(attestationsOf(w.attesting, ann, sha256("other")), "capture_unseen");
    refusedWith(timestampToken(w.attesting, ann, sha256("other"), sha256("x")), "capture_unseen");
    refusedWith(await retryAttestations(w.attesting, ann, sha256("other")), "capture_unseen");
    for (const other of [sha256("other"), "nothing" as Sha256Hex]) {
      refusedWith(await w.ask(ann, requestTimestamp, { capture: other }), "capture_unseen");
      refusedWith(await w.ask(ann, requestArchiveSave, { capture: other }), "capture_unseen");
      refusedWith(await w.ask(ann, captureAttestations, { capture: other }), "capture_unseen");
    }
  },

  // canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
  "each authority is asked in turn, each failure is kept with its reason, and only the right token is taken": async (
    state,
  ) => {
    const { w } = await begun(state);
    const why: string[] = [];
    for (const [n, [first, second]] of (
      [
        ["unreachable", { body: "not a token" }],
        [REJECTED, (sent: Sent) => stamped(sent, sent.at, { digest: true })],
        [{ status: 500 }, (sent: Sent) => stamped(sent, sent.at, { nonce: true })],
      ] as const
    ).entries()) {
      w.net.on("http://timestamp.digicert.com", first);
      w.net.on("http://timestamp.sectigo.com", second);
      const ann = await w.as("ann");
      const { capture } = w.capture(ann, `minutes ${n}`, UPLOAD);
      await atWake(w);
      const { attempts } = standing(w, ann, capture);
      why.push(...attempts.map((attempt) => (attempt.outcome === "failed" ? attempt.why : attempt.service)));
      w.clock.advance(MINUTE);
    }
    assert.deepEqual(why, [
      ...["not_reached", "unreadable", TSAS[2]],
      ...["refused", "other_bytes", TSAS[2]],
      ...["refused", "other_request", TSAS[2]],
    ]);
  },

  "a token whose instant cannot be read is held, saying so": async (state) => {
    const { w, ann } = await begun(state);
    authoritiesAnswer(w.net, { instant: true });
    const { capture } = w.capture(ann, "minutes", UPLOAD);
    await atWake(w);
    const [held] = standing(w, ann, capture).attempts;
    assert.ok(held?.kind === "timestamp" && held.outcome === "held" && held.states === null);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "where every service asked failed it is asked again an hour and a day later, and then left as failed": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    failing(w);
    const { capture } = w.capture(ann, "minutes", direct(ann));
    const first = await atWake(w);
    assert.deepEqual(standing(w, ann, capture).owed, ["timestamp", "archive_save"]);
    const second = await atWake(w);
    assert.ok(second - first >= HOUR && second - first < HOUR + MINUTE);
    const third = await atWake(w);
    assert.ok(third - second >= DAY && third - second < DAY + MINUTE);
    const left = standing(w, ann, capture);
    assert.deepEqual([left.owed, left.noArchiveSave, left.coAttested], [[], null, false]);
    assert.equal(left.attempts.length, 12);
    assert.ok(left.attempts.every(({ outcome, asked }) => outcome === "failed" && asked === "at_capture"));
    assert.equal(await armAttestations(w.attesting), null);
    // A member may ask again at any time.
    authoritiesAnswer(w.net);
    const stamp = await w.done(ann, requestTimestamp, { capture });
    assert.deepEqual([stamp.outcome, stamp.outcome === "held" && stamp.asked], ["held", "later"]);
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a service the team's own pace holds was not asked, which spends no try and is told as such": async (state) => {
    const { w, ann } = await begun(state);
    w.net.on(/\/save\//, { status: 429, headers: { "retry-after": "7200" } });
    const one = w.capture(ann, "one", direct(ann));
    await atWake(w);
    const two = w.capture(ann, "two", direct(ann, `${PAGE}/2`));
    // The archive is held for two hours: the second capture is owed its save, untried, until then.
    const asked = saved(w.net).length;
    await atWake(w);
    assert.deepEqual(
      standing(w, ann, two.capture).attempts.map(({ kind }) => kind),
      ["timestamp"],
    );
    assert.equal(saved(w.net).length, asked);
    assert.deepEqual(standing(w, ann, two.capture).owed, ["archive_save"]);
    const paced = await w.done(ann, requestArchiveSave, { capture: one.capture });
    assert.ok(paced.outcome === "paced" && Date.parse(paced.until) >= START + 2 * HOUR);
    archiveSaves(w.net);
    await atWake(w);
    await atWake(w);
    assert.equal(standing(w, ann, one.capture).coAttested, true);
    assert.equal(standing(w, ann, two.capture).coAttested, true);
  },

  "a timestamp a member asks for while every authority is held is owed, and asked for then": async (state) => {
    const { w, ann } = await begun(state);
    w.net.on(TSA, { status: 503 });
    const { capture } = w.capture(ann, "minutes", UPLOAD, null);
    assert.equal((await w.done(ann, requestTimestamp, { capture })).outcome, "failed");
    assert.deepEqual(standing(w, ann, capture).owed, [], "a member's own failed asking is not retried by itself");
    const paced = await w.done(ann, requestTimestamp, { capture });
    assert.equal(paced.outcome, "paced");
    assert.deepEqual(standing(w, ann, capture).owed, ["timestamp"]);
    authoritiesAnswer(w.net);
    assert.equal(w.alarm(), paced.outcome === "paced" && paced.until);
    await atWake(w);
    assert.equal(standing(w, ann, capture).attempts.at(-1)?.asked, "later");
  },

  // ---- material a person gave ----

  // canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
  // canon:yevgcz — Co-attestation
  "material a person gave is timestamped as it comes in and again at 03:00 UTC once its day has ended, and needs no archive's copy":
    async (state) => {
      const { w, ann } = await begun(state);
      const { capture } = given(w, ann, "minutes");
      assert.deepEqual(standing(w, ann, capture).owed, ["timestamp", "day_end_timestamp"]);
      assert.equal(await atWake(w), START);
      assert.deepEqual(standing(w, ann, capture).owed, ["day_end_timestamp"]);
      assert.equal(await atWake(w), DAY_END);
      const held = standing(w, ann, capture);
      assert.deepEqual([held.owed, held.coAttested], [[], true]);
      assert.deepEqual(stamps(held), [
        ["at_capture", "given", at(START)],
        ["day_end", null, at(DAY_END)],
      ]);
      // Neither is owed again, a second sighting on another day among them.
      given(w, ann, "minutes");
      assert.deepEqual(standing(w, ann, capture).owed, []);
      assert.equal(await armAttestations(w.attesting), null);
    },

  "which timestamp is a day's end is told by its asking and never by its date, and neither held spares the other":
    async (state) => {
      const { w, ann } = await begun(state);
      failing(w);
      const { capture } = given(w, ann, "minutes");
      for (let n = 0; n < 2; n++) await atWake(w);
      assert.ok(
        standing(w, ann, capture).attempts.every(
          ({ outcome, asked }) => outcome === "failed" && asked === "at_capture",
        ),
      );
      assert.equal(await atWake(w), DAY_END, "never before its hour, however often the first was tried");
      assert.deepEqual(standing(w, ann, capture).owed, ["timestamp", "day_end_timestamp"]);
      authoritiesAnswer(w.net);
      // The first is given a day after it was owed, and the other in its own time.
      for (let n = 0; n < 2; n++) await atWake(w);
      const held = standing(w, ann, capture);
      assert.deepEqual(held.owed, []);
      assert.deepEqual(
        stamps(held)
          .map(([asked, arrival]) => [asked, arrival])
          .sort(),
        [
          ["at_capture", "given"],
          ["day_end", null],
        ],
      );
      assert.ok(
        stamps(held).every(([, , when]) => String(when) > at(DAY_END)),
        "both are dated the next day",
      );
    },

  "those due together at a day's end are asked for in the order of their digests, not of their coming in": async (
    state,
  ) => {
    const { w, ann } = await begun(state, { settings: { appetitePerMinute: 60 } });
    const captures = ["a", "b", "c", "d"].map((bytes) => sha256(bytes));
    const byDigest = [...captures].sort();
    // They come in from the last digest to the first.
    for (const digest of [...byDigest].reverse()) {
      given(w, ann, ["a", "b", "c", "d"][captures.indexOf(digest)] as string);
      w.clock.advance(MINUTE);
    }
    while (w.clock.now() < DAY_END) await atWake(w);
    const asked = w.net.sent.filter((sent) => TSA.test(sent.address) && sent.at >= DAY_END).map(digestSent);
    assert.deepEqual(asked, byDigest);
  },

  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  "an arrival no person gave is owed a timestamp of its own where the only one is for a person's, and not the reverse":
    async (state) => {
      const { w, ann } = await begun(state);
      const first = given(w, ann, "one");
      await atWake(w);
      w.clock.advance(MINUTE);
      w.capture(ann, "one", direct(ann), "declined");
      assert.deepEqual(standing(w, ann, first.capture).owed, ["timestamp", "day_end_timestamp"]);
      await atWake(w);
      assert.deepEqual(
        stamps(standing(w, ann, first.capture)).map(([, arrival]) => arrival),
        ["given", "not_given"],
      );
      const other = w.capture(ann, "two", direct(ann), "declined");
      given(w, ann, "two");
      assert.deepEqual(standing(w, ann, other.capture).owed, ["timestamp", "day_end_timestamp"]);
      await atWake(w);
      assert.deepEqual(
        stamps(standing(w, ann, other.capture)).map(([, arrival]) => arrival),
        ["not_given"],
      );
      // One a member asked for before anybody but a person had brought it is not that arrival's.
      const third = given(w, ann, "three");
      await atWake(w);
      w.clock.advance(MINUTE);
      await w.done(ann, requestTimestamp, { capture: third.capture });
      w.clock.advance(MINUTE);
      w.capture(ann, "three", direct(ann), "declined");
      await atWake(w);
      assert.deepEqual(
        stamps(standing(w, ann, third.capture)).map(([asked, arrival]) => [asked, arrival]),
        [
          ["at_capture", "given"],
          ["later", null],
          ["at_capture", "not_given"],
        ],
      );
    },

  // canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
  "a timestamp left after its last try and owed again since every authority is held keeps the arrival it was for":
    async (state) => {
      const { w, ann } = await begun(state);
      failing(w);
      const { capture } = w.capture(ann, "minutes", direct(ann), "declined");
      for (let n = 0; n < 3; n++) await atWake(w);
      assert.deepEqual(standing(w, ann, capture).owed, [], "it was left");
      w.team.down = { ok: false, code: "browser-stopped" };
      assert.deepEqual(value(await retryAttestations(w.attesting, ann, capture)).owed, ["timestamp"]);
      w.team.down = null;
      authoritiesAnswer(w.net);
      await atWake(w);
      assert.deepEqual(
        stamps(standing(w, ann, capture)).map(([, arrival]) => arrival),
        ["not_given"],
      );
    },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a token lost because the browser stopped is no authority's failure, and is asked for again": async (state) => {
    const { w, ann } = await begun(state);
    const { capture } = w.capture(ann, "minutes", direct(ann), "declined");
    w.net.on(TSA, { body: ["x"], breaks: "browser-stopped" });
    await atWake(w);
    assert.deepEqual([standing(w, ann, capture).attempts, standing(w, ann, capture).owed], [[], ["timestamp"]]);
  },

  "neither a retry nor a member's own asking makes one of a day's end, and a retry keeps what the first was for":
    async (state) => {
      const { w, ann } = await begun(state);
      failing(w);
      const { capture } = given(w, ann, "minutes");
      await atWake(w);
      w.clock.advance(MINUTE);
      authoritiesAnswer(w.net);
      const retried = value(await retryAttestations(w.attesting, ann, capture));
      assert.deepEqual(retried.owed, ["day_end_timestamp"]);
      assert.deepEqual(stamps(retried), [["later", "given", at(w.clock.now())]]);
      w.clock.advance(MINUTE);
      assert.equal(stamps(value(await retryAttestations(w.attesting, ann, capture))).length, 1, "it is held");
      const own = await w.done(ann, requestTimestamp, { capture });
      assert.ok(own.outcome === "held");
      assert.deepEqual([own.asked, own.arrival], ["later", null]);
      // Where every authority is held it is owed as what it was.
      const other = given(w, ann, "other");
      w.net.on(TSA, { status: 503 });
      await atWake(w);
      value(await retryAttestations(w.attesting, ann, other.capture));
      authoritiesAnswer(w.net);
      await atWake(w);
      assert.deepEqual(
        stamps(standing(w, ann, other.capture)).map(([, arrival]) => arrival),
        ["given"],
      );
    },

  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  "a case may have one of a day's end asked for of a document that was owed none": async (state) => {
    const { w, ann } = await begun(state);
    const zip = given(w, ann, "zip");
    const file = w.capture(ann, "file", cut(zip), "team_setting", undefined, {
      givenByPerson: true,
      place: null,
    }).capture;
    assert.deepEqual(standing(w, ann, file).owed, [], "its container is");
    const owe = async (who: "ann" | "scheduler", capture = file) =>
      oweDayEndTimestamp(w.attesting, await w.as(who), capture);
    refusedWith(await owe("scheduler"), "not_a_session");
    refusedWith(await owe("ann", sha256("none")), "capture_unseen");
    assert.deepEqual(value(await owe("ann")), { due: at(DAY_END) });
    assert.deepEqual(standing(w, ann, file).owed, ["day_end_timestamp"]);
    while (w.clock.now() < DAY_END) await atWake(w);
    assert.deepEqual(stamps(standing(w, ann, file)), [["day_end", null, at(DAY_END)]]);
    assert.deepEqual(value(await owe("ann")), { due: null }, "one is held");
    // Of one that came in earlier, it is the next such hour; of one that came in today, tomorrow's.
    const old = w.capture(ann, "old", direct(ann), null).capture;
    w.clock.advance(DAY - 2 * HOUR);
    const today = w.capture(ann, "today", direct(ann), null).capture;
    assert.deepEqual(value(await owe("ann", old)), { due: at(DAY_END + DAY) });
    assert.deepEqual(value(await owe("ann", today)), { due: at(DAY_END + 2 * DAY) });
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a browser that carries nothing is no failure of a service's, and spends no try": async (state) => {
    const { w, ann } = await begun(state);
    const { capture } = w.capture(ann, "minutes", direct(ann));
    w.team.down = { ok: false, code: "browser-stopped" };
    for (let n = 0; n < 5; n++) await atWake(w);
    assert.deepEqual([standing(w, ann, capture).attempts, w.net.sent], [[], []]);
    const paced = await w.done(ann, requestTimestamp, { capture });
    assert.ok(paced.outcome === "paced");
    const wait = Date.parse(paced.until) - w.clock.now();
    assert.ok(wait > 4 * MINUTE && wait <= 5 * MINUTE, `${wait}`);
    refusedWith(await timestampMade(w.attesting, new Uint8Array(1)), "host_held");
    w.team.down = null;
    while (standing(w, ann, capture).owed.length > 0) await atWake(w);
    assert.equal(standing(w, ann, capture).coAttested, true);
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  "more than one run's work is asked for a batch at a time, what has waited longest first": async (state) => {
    const { w, ann } = await begun(state, { settings: { appetitePerMinute: 60 } });
    const captures: Sha256Hex[] = [];
    for (let n = 0; n < 12; n++) {
      captures.push(w.capture(ann, `n${n}`, UPLOAD).capture);
      w.clock.advance(1);
    }
    w.clock.advance(HOUR);
    await w.fire();
    const stamped = captures.map((capture) => standing(w, ann, capture).attempts.length > 0);
    assert.deepEqual(stamped, [...Array(10).fill(true), false, false]);
    await atWake(w);
    assert.ok(captures.every((capture) => standing(w, ann, capture).attempts.length > 0));
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "two runs at once ask for one attestation once, and one cut short is taken up again": async (state) => {
    const { w, ann } = await begun(state);
    const { capture } = w.capture(ann, "minutes", direct(ann));
    let answer = () => {};
    w.net.waits = new Promise((settle) => {
      answer = settle;
    });
    const first = w.fire();
    while (w.net.sent.length === 0) await new Promise((settle) => setImmediate(settle));
    // The copy starts again while the first run still waits.
    const { w: again } = await begun(state);
    await again.fire();
    assert.equal(stampsAsked(again.net), 0);
    assert.deepEqual(saved(again.net), [PAGE]);
    answer();
    await first;
    assert.equal(standing(w, ann, capture).coAttested, true);
    assert.deepEqual([stampsAsked(w.net), saved(w.net).length], [1, 0]);
    // One whose holder never came back is taken up once its claim has ended.
    const other = w.capture(ann, "other", direct(ann)).capture;
    w.net.waits = new Promise(() => {});
    void w.fire();
    while (w.net.sent.length === 1) await new Promise((settle) => setImmediate(settle));
    const { w: later } = await begun(state, { startedAt: START + 3 * MINUTE });
    await later.fire();
    assert.equal(stampsAsked(later.net), 0);
    await atWake(later);
    assert.ok(later.clock.now() >= START + 10 * MINUTE);
    assert.equal(standing(later, ann, other).coAttested, true);
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a member's own asking made while the consumer asks for the same asks nothing, and is owed until that one ends":
    async (state) => {
      const { w, ann } = await begun(state);
      const { capture } = w.capture(ann, "minutes", direct(ann));
      let answer = () => {};
      w.net.waits = new Promise((settle) => {
        answer = settle;
      });
      const wake = await armAttestations(w.attesting);
      assert.ok(wake !== null);
      const first = w.fire();
      while (w.net.sent.length === 0) await new Promise((settle) => setImmediate(settle));
      const [asking] = w.net.sent.map(({ address }) => (TSA.test(address) ? "timestamp" : "archive_save"));
      assert.equal(asking, "timestamp");
      const stamp = await w.done(ann, requestTimestamp, { capture });
      assert.deepEqual([stamp.outcome, stamp.kind], ["paced", "timestamp"]);
      value(await retryAttestationsWhile(w, ann, capture, answer));
      await first;
      assert.deepEqual([stampsAsked(w.net), saved(w.net).length], [1, 1]);
      const held = standing(w, ann, capture);
      assert.deepEqual([held.owed, held.coAttested, held.attempts.length], [[], true, 2]);
      // And the consumer leaves to a member's asking what that one is asking for.
      const other = w.capture(ann, "other", direct(ann, `${PAGE}/2`)).capture;
      w.net.waits = new Promise((settle) => {
        answer = settle;
      });
      const before = w.net.sent.length;
      const saving = save(w, "ann", other);
      while (w.net.sent.length === before) await new Promise((settle) => setImmediate(settle));
      const run = w.fire();
      while (w.net.sent.length === before + 1) await new Promise((settle) => setImmediate(settle));
      answer();
      await Promise.all([saving, run]);
      assert.equal(saved(w.net).length, 2);
      assert.equal(standing(w, ann, other).coAttested, true);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an answer that comes after its document has gone is not kept": async (state) => {
    const { w, ann } = await begun(state);
    const inFlight = async (asking: () => Promise<unknown>) => {
      let answer = () => {};
      w.net.waits = new Promise((settle) => {
        answer = settle;
      });
      const before = w.net.sent.length;
      const going = asking();
      while (w.net.sent.length === before) await new Promise((settle) => setImmediate(settle));
      return async () => {
        answer();
        w.net.waits = null;
        return going;
      };
    };
    const kept = () => value(read(w.start.store, sql`SELECT document FROM ${table("attestation")}`)).length;
    const wanted = () => value(read(w.start.store, sql`SELECT document FROM ${table("wanted")}`)).length;
    const one = w.capture(ann, "one", UPLOAD);
    const run = await inFlight(() => w.fire());
    w.inTx((tx) => forgetDocument(w.attesting, tx, one.document));
    await run();
    assert.deepEqual([kept(), wanted()], [0, 0]);
    const two = w.capture(ann, "two", UPLOAD, null);
    for (const [answers, code] of [
      [(sent: Sent) => stamped(sent, sent.at), "capture_unseen"],
      [{ status: 503 }, "capture_unseen"],
    ] as const) {
      w.clock.advance(HOUR);
      w.net.on(TSA, answers);
      const asked = await inFlight(() => w.ask(ann, requestTimestamp, { capture: two.capture }));
      w.inTx((tx) => forgetDocument(w.attesting, tx, two.document));
      refusedWith((await asked()) as object, code);
      assert.deepEqual([kept(), wanted()], [0, 0]);
    }
  },

  "a capture whose document is gone from the record is asked nothing over": async (state) => {
    const { w, ann } = await begun(state);
    const { document } = w.capture(ann, "minutes", direct(ann));
    value(registerHoldCheck(w.store, async () => false));
    value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: document }));
    await w.fire();
    assert.deepEqual(w.net.sent, []);
    assert.equal(await armAttestations(w.attesting), null);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back gives no number of an asking again, though the newest was purged": async (state) => {
    const { w: old, ann } = await begun(state);
    const [kept, purged] = ["minutes", "agenda"].map((bytes) => old.capture(ann, bytes, direct(ann)));
    await atWake(old);
    const numbers = (w: World) =>
      value(read(w.start.store, sql`SELECT attestation, document FROM ${table("attestation")}`));
    const last = Math.max(...numbers(old).map(({ attestation }) => Number(attestation)));
    value(registerHoldCheck(old.store, async () => false));
    const team = value(parseStoreName("oakland-team"));
    value(await purge(old.store, team, { form: "bundle", bundle: purged?.document as Id<string> }));
    const highest = Math.max(...numbers(old).map(({ attestation }) => Number(attestation)));
    assert.ok(highest < last, "the newest asking was the purged document's");

    const copy = takeCopy(kernelStore, state, old.store, ATTESTATIONS_PACKAGE.name);
    await state.storage.deleteAll();
    const { w, ann: again } = await begun(state);
    putBack(kernelStore, w.store, ATTESTATIONS_PACKAGE.name, copy);
    assert.equal(standing(w, again, kept?.capture as Sha256Hex).coAttested, true);
    const later = w.capture(again, "a letter", direct(again));
    await atWake(w);
    const given = numbers(w).filter(({ document }) => document === later.document);
    assert.ok(given.length > 0 && given.every(({ attestation }) => Number(attestation) > last));
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy that carries no last numbers goes on after the greatest its rows hold": async (state) => {
    const { w: old, ann } = await begun(state);
    old.capture(ann, "minutes", direct(ann));
    await atWake(old);
    const numbers = (w: World) =>
      value(read(w.start.store, sql`SELECT attestation FROM ${table("attestation")} ORDER BY attestation`)).map(
        ({ attestation }) => Number(attestation),
      );
    const held = numbers(old);
    assert.ok(held.length > 0);
    const copy = takeCopy(kernelStore, state, old.store, ATTESTATIONS_PACKAGE.name);
    const lasts = Object.keys(copy.rows).filter((name) => name.endsWith("attestations/last_number"));
    assert.equal(lasts.length, 1);
    await state.storage.deleteAll();
    const { w, ann: again } = await begun(state);
    const rows = { ...copy.rows, ...Object.fromEntries(lasts.map((name) => [name, []])) };
    putBack(kernelStore, w.store, ATTESTATIONS_PACKAGE.name, { ...copy, rows });
    w.capture(again, "a letter", direct(again));
    await atWake(w);
    const later = numbers(w).slice(held.length);
    assert.ok(later.length > 0);
    assert.equal(later[0], Number(held.at(-1)) + 1);
  },

  // ---- whose choice an archive save is ----

  // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
  "the member's choice for one capture stands over the team's setting, either way": async (state) => {
    const { w, ann } = await begun(state);
    await turn(w, false);
    const choose = (bytes: string, choice: ArchiveSaveChoice) => {
      const { capture } = w.capture(ann, bytes, direct(ann, `${PAGE}/${bytes}`), choice);
      const { owed, noArchiveSave } = standing(w, ann, capture);
      return [owed.includes("archive_save"), noArchiveSave];
    };
    assert.deepEqual(choose("a", "ask"), [true, null]);
    assert.deepEqual(choose("b", "declined"), [false, "declined"]);
    assert.deepEqual(choose("c", "team_setting"), [false, "team_off"]);
    // One act that left it to the setting tells more than one that declined, and one that asks outweighs both.
    assert.deepEqual(choose("b", "team_setting"), [false, "team_off"]);
    assert.deepEqual(choose("c", "declined"), [false, "team_off"]);
    assert.deepEqual(choose("c", "ask"), [true, null]);
    await turn(w, true);
    assert.deepEqual(choose("d", "team_setting"), [true, null]);
    assert.deepEqual(choose("e", "declined"), [false, "declined"]);
    assert.deepEqual(choose("b", "declined"), [false, "team_off"], "turned on, it asks for nothing captured before");
  },

  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  "the setting is on until an administrator turns it off, and every session and the assistant read it": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const seen = async (who: "ann" | "run") => value(await w.ask(await w.as(who), archiveSaving, {}));
    assert.deepEqual(await seen("run"), { on: true, setBy: null, at: null });
    refusedWith(await w.ask(ann, setArchiveSaving, { on: false }), "not_an_administrator");
    refusedWith(await w.ask(await w.as("run"), setArchiveSaving, { on: false }), "assistant_fenced");
    const off = await turn(w, false);
    assert.deepEqual(off, { on: false, setBy: "adm", at: at(START) });
    assert.deepEqual(await seen("ann"), off);
    w.here.gone.add("adm");
    refusedWith(await w.ask(await w.as("adm"), setArchiveSaving, { on: true }), "not_a_session");
  },

  "turned off, the setting ends each save owed by it alone, and the capture says so with when from then on": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const byTeam = w.capture(ann, "team", direct(ann)).capture;
    const byMember = w.capture(ann, "member", direct(ann, `${PAGE}/2`), "ask").capture;
    const tried = w.capture(ann, "tried", direct(ann, `${PAGE}/3`)).capture;
    failing(w);
    await atWake(w);
    w.clock.advance(MINUTE);
    await turn(w, false);
    const ended = at(w.clock.now());
    for (const capture of [byTeam, tried]) {
      const { noArchiveSave, archiveSaveEnded, owed } = standing(w, ann, capture);
      assert.deepEqual([noArchiveSave, archiveSaveEnded, owed], ["team_turned_off", ended, ["timestamp"]]);
    }
    assert.deepEqual(standing(w, ann, byMember).owed, ["timestamp", "archive_save"]);
    w.clock.advance(HOUR);
    await turn(w, true);
    assert.equal(standing(w, ann, byTeam).archiveSaveEnded, ended, "unmoved when it is turned on again");
    archiveSaves(w.net);
    const before = saved(w.net).length;
    await atWake(w);
    assert.deepEqual(saved(w.net).slice(before), [`${PAGE}/2`]);
    // A member may still ask for the one that ended.
    assert.equal(value(await save(w, "ann", byTeam)).written.outcome, "held");
    const now = standing(w, ann, byTeam);
    assert.deepEqual([now.noArchiveSave, now.archiveSaveEnded], [null, null]);
  },

  "the setting is read again before an archive is asked for its sake": async (state) => {
    const { w, ann } = await begun(state);
    const { capture } = w.capture(ann, "minutes", direct(ann));
    // As a save owed by a commit that landed after the setting was turned off, whose act had read it on.
    await turn(w, false);
    state.storage.sql.exec(
      `UPDATE "${String([...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%wanted' AND type = 'table'")][0]?.name)}" SET state = 'owed', ended = NULL WHERE kind = 'archive_save'`,
    );
    await atWake(w);
    assert.deepEqual(saved(w.net), []);
    assert.equal(standing(w, ann, capture).noArchiveSave, "team_turned_off");
  },

  // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  "each arrival's save is asked for by its own act alone, and one the setting alone asked for goes when it is turned off":
    async (state) => {
      const { w, ann } = await begun(state);
      value(registerHoldCheck(w.store, async () => false));
      const openly = (n: number) => `https://open.example.org/${n}`;
      const told = (capture: Sha256Hex) => {
        const { owed, noArchiveSave } = standing(w, ann, capture);
        return [owed.includes("archive_save"), noArchiveSave];
      };
      const since = (before: number) => saved(w.net).slice(before);
      const retry = (capture: Sha256Hex) => retryAttestations(w.attesting, ann, capture);
      // Asked for at one address, then come by the setting from another: the first alone is saved once it is off.
      const taken = (bytes: string, n: number) => {
        const { capture } = w.capture(ann, bytes, direct(ann, openly(n)), "ask");
        w.clock.advance(MINUTE);
        w.capture(ann, bytes, direct(ann, openly(n + 1)));
        return capture;
      };
      const byRun = taken("by the run", 1);
      const byRetry = taken("by a retry", 3);
      // The setting's first, then one asked for whose address is cut back.
      const team = w.capture(ann, "cut", direct(ann, openly(5))).capture;
      w.clock.advance(MINUTE);
      const paid = w.capture(ann, "cut", direct(ann, PAID), "ask");
      await cutBack(w, ann, paid);
      await turn(w, false);
      assert.deepEqual(
        [byRun, byRetry, team].map((capture) => told(capture)),
        [
          [true, null],
          [true, null],
          [false, "team_turned_off"],
        ],
      );
      value(await retry(byRetry));
      value(await retry(team));
      assert.deepEqual(saved(w.net), [openly(3)]);
      await atWake(w);
      assert.deepEqual(saved(w.net), [openly(3), openly(1)]);
      assert.equal(await armAttestations(w.attesting), null);
      await turn(w, true);
      // Both ask, the latest first, and the other once that one has failed; what a copy spares ends with the setting too.
      const both = taken("both", 6);
      failing(w);
      let before = saved(w.net).length;
      await atWake(w);
      assert.deepEqual(since(before), [openly(7), openly(6)]);
      archiveSaves(w.net);
      authoritiesAnswer(w.net);
      before = saved(w.net).length;
      while (told(both)[0] === true) await atWake(w);
      assert.deepEqual(since(before), [openly(7)]);
      const spared = w.capture(ann, "spared", direct(ann, PAID), "ask");
      await atWake(w);
      w.clock.advance(MINUTE);
      w.capture(ann, "spared", direct(ann, openly(8)));
      await turn(w, false);
      await turn(w, true);
      await cutBack(w, ann, spared);
      assert.deepEqual(told(spared.capture), [false, "team_turned_off"]);
      // Two that come in one instant answer each for itself.
      const { capture } = w.capture(ann, "at once", direct(ann, openly(9)), "ask");
      w.capture(ann, "at once", direct(ann, openly(10)), "declined");
      assert.deepEqual(told(capture), [true, null]);
      before = saved(w.net).length;
      await atWake(w);
      assert.deepEqual(since(before), [openly(9)]);
    },

  // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
  "one the setting ended stays so though a retry was asking then, and only a later act's asking is told in its place":
    async (state) => {
      const { w, ann } = await begun(state);
      const { capture } = w.capture(ann, "minutes", direct(ann));
      failing(w);
      authoritiesAnswer(w.net);
      await atWake(w);
      w.clock.advance(MINUTE);
      let answer = () => {};
      w.net.waits = new Promise((settle) => {
        answer = settle;
      });
      const before = w.net.sent.length;
      const retrying = retryAttestations(w.attesting, ann, capture);
      while (w.net.sent.length === before) await new Promise((settle) => setImmediate(settle));
      await turn(w, false);
      const ended = at(w.clock.now());
      w.team.down = { ok: false, code: "browser-stopped" };
      w.net.waits = null;
      answer();
      const told = () => {
        const { owed, noArchiveSave, archiveSaveEnded } = standing(w, ann, capture);
        return [owed, noArchiveSave, archiveSaveEnded];
      };
      value(await retrying);
      w.team.down = null;
      assert.deepEqual(told(), [[], "team_turned_off", ended]);
      w.clock.advance(HOUR);
      await turn(w, true);
      assert.deepEqual(told(), [[], "team_turned_off", ended]);
      w.capture(ann, "minutes", direct(ann, `${PAGE}/2`), "ask");
      assert.deepEqual(told(), [["archive_save"], null, null]);
      for (let n = 0; n < 3; n++) await atWake(w);
      assert.deepEqual(told(), [[], null, null], "it was tried and failed");
    },

  // canon:a91wgz — Document
  "a save its act declined and a member asked for since is recorded as asked for later": async (state) => {
    const { w, ann } = await begun(state);
    value(registerHoldCheck(w.store, async () => false));
    const { capture } = w.capture(ann, "minutes", direct(ann), "declined");
    failing(w);
    assert.equal(value(await save(w, "ann", capture)).written.outcome, "failed");
    archiveSaves(w.net);
    authoritiesAnswer(w.net);
    w.clock.advance(MINUTE);
    const paid = w.capture(ann, "minutes", direct(ann, PAID), "ask");
    await atWake(w);
    await cutBack(w, ann, paid);
    await atWake(w);
    assert.deepEqual(saved(w.net), [PAGE, PAID, PAGE]);
    const last = standing(w, ann, capture).attempts.at(-1);
    assert.deepEqual([last?.kind, last?.outcome, last?.asked], ["archive_save", "held", "later"]);
  },

  "nothing that was received, signed in for, brought from an archive, cut out, redacted, kept of a register, made in person or came with a page is saved":
    async (state) => {
      const { w, ann } = await begun(state);
      const container = w.capture(ann, "a zip", UPLOAD);
      const page = w.capture(ann, "a page", direct(ann));
      for (const [bytes, observed, why] of [
        ["received", UPLOAD, "received"],
        ["signed in", direct(ann, PAGE, "member"), "signed_in"],
        ["archived", fromArchive(ann), "from_archive"],
        ["cut", cut(container), "unpacked"],
        ["made", IN_PERSON, "in_person"],
        ["a seal", partOf(ann, page), "with_page"],
        ["with a name out", redactedFrom(ann, container), "redacted"],
        ["rows kept", partOfRegister(ann), "register_part"],
        ["their case", GIVEN_CASE, "received"],
      ] as const satisfies readonly (readonly [string, Observation, NoArchiveSave])[]) {
        const { capture } = w.capture(ann, bytes, observed, "ask");
        const { noArchiveSave, owed } = standing(w, ann, capture);
        assert.deepEqual([noArchiveSave, owed.includes("archive_save")], [why, false], bytes);
        refusedWith(await save(w, "ann", capture), "not_archivable");
      }
      // The same bytes, once fetched openly as well, may be asked for: at the address that arrival came from.
      const { capture } = w.capture(ann, "received", direct(ann, `${PAGE}/open`));
      assert.deepEqual(standing(w, ann, capture).owed, ["timestamp", "archive_save"]);
      assert.equal(value(await save(w, "ann", capture)).written.outcome, "held");
      assert.deepEqual(saved(w.net), [`${PAGE}/open`]);
    },

  "an archive that names no copy, or refuses, gave none": async (state) => {
    const { w, ann } = await begun(state);
    const { capture } = w.capture(ann, "minutes", direct(ann));
    for (const [answers, why] of [
      [{ status: 200, body: "queued" }, "no_copy_named"],
      // One of another address, or of another time, shows nothing of the capture.
      [{ status: 302, headers: { location: "/web/20261222093000/https://other.example.com/" } }, "no_copy_named"],
      [{ status: 302, headers: { location: `/web/20010101000000/${PAGE}` } }, "no_copy_named"],
      [{ status: 302, headers: { location: `/web/2026/${PAGE}` } }, "no_copy_named"],
      [{ status: 520 }, "refused"],
      ["unreachable", "not_reached"],
    ] as const) {
      w.net.on(/\/save\//, answers);
      const brought = value(await save(w, "ann", capture)).written;
      assert.ok(brought.outcome === "failed" && brought.why === why, why);
      w.clock.advance(MINUTE);
    }
    assert.equal(standing(w, ann, capture).coAttested, false);
    // The archive's own spelling of the address is the address.
    w.net.on(/\/save\//, ({ at: sent }) => ({
      headers: {
        "content-location": `/web/${new Date(sent - 20 * MINUTE).toISOString().slice(0, 19).replace(/[-:T]/g, "")}/http://records.example.gov:80/minutes/2026-03`,
      },
    }));
    assert.equal(value(await save(w, "ann", capture)).written.outcome, "held");
  },

  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  "a retry asks for what is not held, and an archive only where a member or the setting on now chose it": async (
    state,
  ) => {
    const { w, ann } = await begun(state, { signingKey: undefined });
    failing(w);
    const declined = w.capture(ann, "declined", direct(ann), "declined").capture;
    const setting = w.capture(ann, "setting", direct(ann, `${PAGE}/2`)).capture;
    const asked = w.capture(ann, "asked", direct(ann, `${PAGE}/3`), "ask").capture;
    authoritiesAnswer(w.net);
    archiveSaves(w.net);
    const bo = await w.as("bo");
    const retry = async (capture: Sha256Hex) => value(await retryAttestations(w.attesting, bo, capture));
    const first = await retry(declined);
    assert.deepEqual([first.attempts.length, first.noArchiveSave, saved(w.net)], [1, "declined", []]);
    assert.equal(first.attempts[0]?.asked, "later");
    await turn(w, false);
    w.clock.advance(MINUTE);
    assert.equal((await retry(setting)).coAttested, false);
    w.clock.advance(MINUTE);
    assert.equal((await retry(asked)).coAttested, true);
    await turn(w, true);
    w.clock.advance(MINUTE);
    assert.equal((await retry(setting)).coAttested, true);
    // What is held is not asked for again.
    const before = w.net.sent.length;
    await retry(setting);
    assert.equal(w.net.sent.length, before);
    for (const who of ["run", "scheduler", "operator"] as const)
      refusedWith(await retryAttestations(w.attesting, await w.as(who), setting), "not_a_session");
  },

  // ---- the same bytes in several homes ----

  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  "bytes also held limited to a project are attested for each home, and the team is told nothing of the other": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const bo = await w.as("bo");
    const saves = () => w.net.sent.filter(({ address }) => address.includes("/save/")).length;
    const open = w.capture(bo, "minutes", UPLOAD, "ask");
    const limited = w.capture(ann, "minutes", direct(ann), "declined", TIPS);
    assert.equal(open.capture, limited.capture);
    await atWake(w);
    const told = standing(w, bo, open.capture);
    assert.deepEqual([told.attempts.length, told.owed, told.noArchiveSave], [1, [], "received"]);
    const whole = standing(w, ann, open.capture);
    assert.deepEqual([whole.attempts.length, whole.owed, whole.noArchiveSave], [2, [], "declined"]);
    // The address of the limited one is asked of no archive, for the team's reader or by the consumer.
    refusedWith(await save(w, "bo", open.capture), "not_archivable");
    assert.equal(saves(), 0);
    // What a reader of the limited one asks for is theirs alone.
    w.clock.advance(MINUTE);
    const copy = await w.done(ann, requestArchiveSave, { capture: open.capture });
    assert.equal(copy.outcome, "held");
    assert.equal(standing(w, ann, open.capture).coAttested, true);
    assert.deepEqual(standing(w, bo, open.capture), told);
    assert.deepEqual(value(await retryAttestations(w.attesting, bo, open.capture)), told);
    // Expunging one leaves what is held of the other.
    w.inTx((tx) => forgetDocument(w.attesting, tx, limited.document));
    assert.deepEqual(standing(w, bo, open.capture), told);
  },

  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "what is told of a save covers every home the caller may see, and nothing of one they may not": async (state) => {
    const { w, ann } = await begun(state);
    const bo = await w.as("bo");
    value(registerHoldCheck(w.store, async () => false));
    const told = (ctx: CallContext, capture: Sha256Hex) => {
      const { owed, noArchiveSave } = standing(w, ctx, capture);
      return [owed.includes("archive_save"), noArchiveSave];
    };
    // Whichever home was cut back, the save the other is owed is told, and only to those who may see that home.
    for (const [bytes, cut, bos] of [
      ["cut for the team", undefined, [false, "address_cut"]],
      ["cut in the project", TIPS, [true, null]],
    ] as const) {
      const lost = w.capture(ann, bytes, direct(ann, PAID), "ask", cut);
      w.capture(ann, bytes, direct(ann), "ask", cut === undefined ? TIPS : undefined);
      w.clock.advance(MINUTE);
      w.capture(ann, bytes, direct(ann, `${PAGE}/other`), "declined", TIPS);
      await cutBack(w, ann, lost);
      assert.deepEqual([told(ann, lost.capture), told(bo, lost.capture)], [[true, null], bos], bytes);
    }
  },

  // ---- a file cut from a container ----

  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:jnt858 — A co-attested Grade B is sufficient to publish
  "a file cut from a container is owed nothing of its own and carries each container's, nearest first": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const outer = w.capture(ann, "outer", direct(ann));
    const inner = w.capture(ann, "inner", cut(outer, "inner.zip"));
    const file = w.capture(ann, "file", cut(inner)).capture;
    assert.deepEqual(standing(w, ann, file).owed, []);
    assert.equal(standing(w, ann, file).coAttested, false);
    // Asking again for the file asks for its containers.
    const after = value(await retryAttestations(w.attesting, ann, file));
    assert.deepEqual(after.attempts, []);
    assert.deepEqual(
      after.carried.map(({ container, attempts, coAttested }) => [container, attempts.length, coAttested]),
      [
        [inner.capture, 1, false],
        [outer.capture, 2, true],
      ],
    );
    assert.equal(after.coAttested, true);
    assert.equal(after.noArchiveSave, "unpacked");
    // A member may still ask for a timestamp of the file's own.
    w.clock.advance(MINUTE);
    assert.equal((await w.done(ann, requestTimestamp, { capture: file })).outcome, "held");
    assert.equal(standing(w, ann, file).attempts.length, 1);
  },

  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  "a file cut from a container that has gone stands for itself when it is asked for again": async (state) => {
    const { w, ann } = await begun(state);
    const container = w.capture(ann, "a zip", UPLOAD);
    const file = w.capture(ann, "file", cut(container)).capture;
    value(registerHoldCheck(w.store, async () => false));
    const bundle = { form: "bundle", bundle: container.document } as const;
    value(await purge(w.store, value(parseStoreName("oakland-team")), bundle));
    const after = value(await retryAttestations(w.attesting, ann, file));
    assert.deepEqual([stamps(after).map(([asked]) => asked), after.carried], [["later"], []]);
  },

  // ---- the team's signature ----

  // canon:9s2frx — The team signs its own receipt for an archive-sourced capture
  // canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
  "the team signs a receipt of an archive's copy, as an SSH signature its own namespace alone verifies": async (
    state,
  ) => {
    const { w, ann } = await begun(state, { signingKey: SIGNING_KEY });
    const { capture } = w.capture(ann, "minutes", fromArchive(ann));
    assert.deepEqual(standing(w, ann, capture).owed, ["timestamp", "signed_receipt"]);
    await atWake(w);
    const { signedReceipts, owed } = standing(w, ann, capture);
    assert.deepEqual(owed, []);
    const [receipt] = signedReceipts;
    assert.ok(receipt);
    assert.equal(
      receipt.statement,
      `{"fetchedAt":"${at(START)}","fetchedFrom":"${COPY}","kind":"capture-receipt/1","sha256":"${capture}"}\n`,
    );
    const message = new TextEncoder().encode(receipt.statement);
    assert.equal(TEAM_NAMESPACE, NS_TEAM);
    assert.equal((await verifySshsig(receipt.signature, message, TEAM_NAMESPACE, [receipt.publicKey])).ok, true);
    const other = await verifySshsig(receipt.signature, message, "bio-ratify", [receipt.publicKey]);
    assert.equal(other.ok, false);
    assert.deepEqual(teamKeys(w.attesting), [{ publicKey: receipt.publicKey, firstUsed: at(START) }]);
    assert.match(receipt.publicKey, /^ssh-ed25519 AAAA/);
  },

  "a receipt waits for a signing key without holding the alarm, and a start with one finds it": async (state) => {
    for (const signingKey of [undefined, "", "no key", "AAAA", 7]) {
      const { w, ann } = await begun(state, { signingKey });
      const { capture } = w.capture(ann, `minutes ${String(signingKey)}`, fromArchive(ann));
      w.clock.advance(HOUR);
      const fired = await w.fire();
      assert.deepEqual([fired.threw, fired.held], [[], []]);
      assert.deepEqual(standing(w, ann, capture).owed, ["signed_receipt"], String(signingKey));
      assert.equal(await armAttestations(w.attesting), null);
      refusedWith(
        await signStatement(w.attesting, value(parseStatementKind("week-seal/1")), capture),
        "signing_key_missing",
      );
      assert.deepEqual(teamKeys(w.attesting), []);
    }
    const { w, ann } = await begun(state, {
      signingKey: `-----BEGIN PRIVATE KEY-----\n${SIGNING_KEY}\n-----END PRIVATE KEY-----\n`,
    });
    assert.equal(w.alarm(), at(START));
    await w.fire();
    assert.deepEqual(standing(w, ann, sha256("minutes undefined")).owed, []);
  },

  "a statement for another package says its kind and its digest": async (state) => {
    const { w } = await begun(state, { signingKey: SIGNING_KEY });
    const digest = sha256("the week");
    const made = value(await signStatement(w.attesting, value(parseStatementKind("week-seal/1")), digest));
    assert.equal(made.statement, `{"kind":"week-seal/1","sha256":"${digest}"}\n`);
    const message = new TextEncoder().encode(made.statement);
    assert.equal((await verifySshsig(made.signature, message, NS_TEAM, [made.publicKey])).ok, true);
  },

  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  "bytes the team made are timestamped by their digest, and nothing is kept": async (state) => {
    const { w } = await begun(state);
    const made = new TextEncoder().encode("a sealed week");
    const answer = value(await timestampMade(w.attesting, made));
    assert.deepEqual([answer.service, answer.states], [TSAS[0], at(START)]);
    assert.equal(digestSent(w.net.sent[0] as Sent), sha256(made));
    assert.equal(stampsAsked(w.net), 1);
    assert.deepEqual(value(read(w.start.store, sql`SELECT * FROM ${table("attestation")}`)), []);
    w.net.on(TSA, { status: 503 });
    w.clock.advance(MINUTE);
    refusedWith(await timestampMade(w.attesting, made), "refused");
    refusedWith(await timestampMade(w.attesting, made), "host_held", { until: at(w.clock.now() + 30_000) });
  },

  // ---- when a document or an address goes ----

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document that goes takes everything held here of its captures, and no other's": async (state) => {
    const { w, ann } = await begun(state, { signingKey: SIGNING_KEY });
    const one = w.capture(ann, "one", fromArchive(ann));
    const two = w.capture(ann, "two", direct(ann));
    await atWake(w);
    const three = w.capture(ann, "three", direct(ann, `${PAGE}/3`), "declined");
    const held = () =>
      w.reached.flatMap(([{ tables }, store]) =>
        tables.flatMap((declared) => value(read(store, sql`SELECT * FROM ${declared}`))),
      );
    for (const { document } of [one, three]) {
      w.inTx((tx) => forgetDocument(w.attesting, tx, document));
      assert.ok(!held().some((row) => row.document === document));
    }
    assert.equal(standing(w, ann, two.capture).coAttested, true);
    assert.equal(teamKeys(w.attesting).length, 1);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut back is kept nowhere here as it was": async (state) => {
    const { w, ann } = await begun(state, { signingKey: SIGNING_KEY });
    const paid = "https://paid.example.org/results?name=jane+doe&b=1";
    const respelled = "https://paid.example.org/results?b=1&name=jane+doe";
    w.net.on(paid, { body: "x" });
    const listed = [
      "http://www.paid.example.org:80/results?b=1&name=jane%20doe",
      paid,
      "https://paid.example.org/other",
    ];
    w.net.on(/cdx/, {
      body: JSON.stringify([
        ["timestamp", "original", "mimetype", "statuscode", "digest"],
        ...listed.map((original, n) => [`2020010100000${n}`, original, "text/html", "200", `D${n}`]),
      ]),
    });
    const folder = async (who: "ann" | "bo") =>
      value(await archiveFolder(w.fetching, await w.as(who), named("https://paid.example.org/x"), at(START))).rows.map(
        ({ original }) => original,
      );
    assert.deepEqual(new Set(await folder("ann")), new Set(listed));
    value(await archiveRows(w.fetching, ann, named(paid), at(START)));
    // Another address leads there, and a member began it in their own browser.
    w.net.on(PAGE, { status: 302, headers: { location: paid } });
    value(await fetchAddress(w.fetching, ann, named(), bounds()));
    value(await w.ask(ann, beginOwnBrowserFetch, { address: web(paid), costsShown: OWN_BROWSER_COSTS }));
    const near = "https://paid.example.org/results?b=1&name=jane+doe2";
    w.net.on(near, { body: "x" });
    w.clock.advance(MINUTE);
    value(await fetchAddress(w.fetching, ann, named(near), bounds()));
    value(await fetchAddress(w.fetching, ann, named(paid), bounds()));
    const { capture } = w.capture(ann, "result", direct(ann, paid));
    await atWake(w);
    assert.equal(standing(w, ann, capture).coAttested, true);
    w.inTx((tx) => cutAddress(w.attesting, tx, web(respelled), web("https://paid.example.org/results")));
    const rows = JSON.stringify(
      w.reached.flatMap(([{ tables }, store]) =>
        tables.map((declared) =>
          value(read(store, sql`SELECT * FROM ${declared}`)).map((row) => ({ ...row, token: null })),
        ),
      ),
    );
    // What only begins as it does is another address, and stays.
    assert.ok(rows.includes(near));
    assert.ok(!rows.replaceAll(near, "").includes("jane"), rows);
    assert.deepEqual(
      attemptsAfter(w.fetching, null, 9).attempts.map(({ address, movedTo }) => [address, movedTo]),
      [
        [PAGE, null],
        [near, null],
        ["https://paid.example.org/results", null],
      ],
    );
    assert.deepEqual(await folder("bo"), ["https://paid.example.org/other"]);
    assert.equal(reachabilityOf(w.fetching, web(paid)), null);
    assert.deepEqual(
      standing(w, ann, capture).attempts.map(({ kind }) => kind),
      ["timestamp"],
    );
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a result whose address was cut back is never saved at what is left of it": async (state) => {
    const { w, ann } = await begun(state);
    value(registerHoldCheck(w.store, async () => false));
    const told = ({ capture }: Held) => {
      const { owed, noArchiveSave } = standing(w, ann, capture);
      return [owed.includes("archive_save"), noArchiveSave];
    };
    // A copy an archive had made goes with the address, and is not asked for again.
    const archived = w.capture(ann, "saved", direct(ann, PAID), "ask");
    await atWake(w);
    assert.deepEqual([told(archived), saved(w.net)], [[false, null], [PAID]]);
    // One still owed when the address is cut is dropped at the next run.
    const owed = w.capture(ann, "owed", direct(ann, PAID), "ask");
    await cutBack(w, ann, archived);
    await cutBack(w, ann, owed);
    await atWake(w);
    for (const held of [archived, owed]) {
      assert.deepEqual(told(held), [false, "address_cut"]);
      refusedWith(await save(w, "ann", held.capture), "not_archivable");
      value(await retryAttestations(w.attesting, ann, held.capture));
    }
    assert.deepEqual(saved(w.net), [PAID]);
    // One fetched signed in as well could have had none, cut or not.
    const signedIn = w.capture(ann, "signed in", direct(ann, PAID, "member"), "ask");
    await cutBack(w, ann, signedIn);
    assert.deepEqual(told(signedIn), [false, "signed_in"]);
  },

  // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
  "a save whose copy went with an address cut back is owed for another arrival's address": async (state) => {
    const { w, ann } = await begun(state);
    value(registerHoldCheck(w.store, async () => false));
    const open = (n: number) => direct(ann, `https://open.example.org/${n}`);
    const told = (capture: Sha256Hex) => {
      const { owed, noArchiveSave, coAttested } = standing(w, ann, capture);
      return [owed.includes("archive_save"), noArchiveSave, coAttested];
    };
    // The copy had spared the address of an arrival that came before the cut.
    const before = w.capture(ann, "before", direct(ann, PAID), "ask");
    await atWake(w);
    w.clock.advance(MINUTE);
    w.capture(ann, "before", open(1), "ask");
    assert.equal(await armAttestations(w.attesting), null);
    assert.deepEqual(saved(w.net), [PAID]);
    await cutBack(w, ann, before);
    assert.deepEqual(told(before.capture), [true, null, false]);
    await atWake(w);
    assert.deepEqual(told(before.capture), [false, null, true]);
    // An address whose own act declined is never saved for another's sake, till a member asks for it.
    const declining = w.capture(ann, "declining", direct(ann, PAID), "ask");
    await atWake(w);
    w.clock.advance(MINUTE);
    w.capture(ann, "declining", open(4), "declined");
    await cutBack(w, ann, declining);
    assert.deepEqual(told(declining.capture), [false, null, false], "it was not declined at every act");
    await atWake(w);
    value(await retryAttestations(w.attesting, ann, declining.capture));
    assert.deepEqual(told(declining.capture), [false, null, false], "it was not declined at every act");
    assert.deepEqual(saved(w.net).slice(2), [PAID]);
    value(await save(w, "ann", declining.capture));
    assert.deepEqual(told(declining.capture), [false, null, true]);
    // Nor in the place of one that asked and still waits.
    const waiting = w.capture(ann, "waiting", open(5), "ask");
    w.clock.advance(MINUTE);
    w.capture(ann, "waiting", open(6), "declined");
    await atWake(w);
    assert.deepEqual(told(waiting.capture), [false, null, true]);
    const openly = (n: number) => `https://open.example.org/${n}`;
    const first = [PAID, openly(1), PAID, openly(4), openly(5)];
    assert.deepEqual(saved(w.net), first);
    // One that comes after it is owed what its own act asks, and no more.
    for (const [n, choice, after] of [
      [2, "ask", [false, null, true]],
      [3, "declined", [false, null, false]],
    ] as const) {
      w.clock.advance(MINUTE);
      const { capture, ...held } = w.capture(ann, `after ${n}`, direct(ann, PAID), "ask");
      await atWake(w);
      await cutBack(w, ann, { capture, ...held });
      assert.deepEqual(told(capture), [false, "address_cut", false]);
      await atWake(w);
      w.clock.advance(MINUTE);
      w.capture(ann, `after ${n}`, open(n), choice);
      if (choice === "ask") await atWake(w);
      assert.deepEqual(told(capture), after);
    }
    assert.deepEqual(saved(w.net), [...first, PAID, "https://open.example.org/2", PAID]);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a copy an archive names after its address was cut back is not kept, and an address left at another home is asked for":
    async (state) => {
      const { w, ann } = await begun(state);
      value(registerHoldCheck(w.store, async () => false));
      const open = "https://open.example.org/doc";
      w.capture(ann, "elsewhere", direct(ann, open), "declined", TIPS);
      for (const [bytes, asked, copies] of [
        ["result", [PAID], 0],
        ["elsewhere", [PAID, PAID, open], 1],
      ] as const) {
        w.clock.advance(MINUTE);
        const held = w.capture(ann, bytes, direct(ann, PAID), "declined");
        const before = w.net.sent.length;
        let answer = () => {};
        w.net.waits = new Promise((settle) => {
          answer = settle;
        });
        const asking = save(w, "ann", held.capture);
        while (w.net.sent.length === before) await new Promise((settle) => setImmediate(settle));
        await cutBack(w, ann, held);
        w.net.waits = null;
        answer();
        if (copies === 0) refusedWith(await asking, "not_archivable");
        else {
          value(await asking);
          await atWake(w);
        }
        assert.deepEqual(saved(w.net), asked);
        const { attempts } = standing(w, ann, held.capture);
        assert.equal(attempts.filter(({ kind }) => kind === "archive_save").length, copies);
      }
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a document captured signed in takes with it what is remembered for its member at that place, and nothing else":
    async (state) => {
      const { w, ann } = await begun(state);
      const other = "other.example.gov";
      for (const site of ["records.example.gov", other]) await signedInAt(w, ann, site);
      const { document } = w.capture(ann, "minutes", direct(ann, PAGE, "member"), "declined");
      assert.throws(
        () =>
          w.capture(ann, "other", direct(ann, PAGE, "member"), "declined", undefined, {
            givenByPerson: false,
            place: null,
          }),
        TypeError,
        "the place is always stated",
      );
      w.inTx((tx) => forgetDocument(w.attesting, tx, document));
      assert.deepEqual(
        value(await w.ask(ann, sourceLogins, {})).map(({ site }) => site),
        [other],
      );
      await atWake(w);
      assert.deepEqual(
        [...w.team.members.values()].map(({ places }) => [...places.keys()]),
        [[`own ${other}`]],
      );
    },
});

/** Asks again for what is not held while a run is asking for it, whose answers then come. */
async function retryAttestationsWhile(w: World, ctx: CallContext, capture: Sha256Hex, answer: () => void) {
  const claimed = await w.ask(ctx, requestTimestamp, { capture });
  assert.equal(value(claimed).written.outcome, "paced");
  answer();
  w.net.waits = null;
  return retryAttestations(w.attesting, ctx, capture);
}

const table = (name: string) => {
  const found = ATTESTATIONS_PACKAGE.tables.find((declared) => String(declared.name) === name);
  if (found === undefined) throw new Error(`no table ${name}`);
  return found;
};
