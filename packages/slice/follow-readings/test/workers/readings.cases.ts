import assert from "node:assert/strict";
import { recordSourceStatus } from "@civicsmith/intake-capture";
import { keepBrowser } from "@civicsmith/intake-fetch";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { transact } from "@civicsmith/kernel-store";
import type { Found } from "@civicsmith/slice-operations";
import { pauseFetching, resumeFetching } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Followed,
  type FollowedId,
  type FollowLook,
  followLooks,
  followReadings,
  giveReading,
  readFollowNow,
  runningOf,
  toldOf,
  versionsServed,
} from "../../contract.ts";
import {
  actor,
  at,
  captured,
  DAY,
  follow,
  HOUR,
  handed,
  MINE,
  type Page,
  policy,
  registerOf,
  released,
  settings,
  sourceOf,
  TIPS,
  type World,
  world,
} from "./world.ts";

const one = follow(1);
const addressOf = (id: FollowedId) => `https://records.example.org/${id}`;

/** A world whose members' browsers were read. */
async function begun(state: DurableObjectState, env: Parameters<typeof world>[1]): Promise<World> {
  const w = world(state, env);
  w.fill();
  for (const who of ["ann", "bo", "dee"]) keepBrowser(w.fetching, await w.as(who));
  return w;
}
const looks = async (w: World, id: FollowedId = one, who = "ann"): Promise<readonly FollowLook[]> =>
  (await w.done(who, followLooks, { followed: id, reading: null, after: null, limit: 100 })).items;
const last = async (w: World, id: FollowedId = one): Promise<FollowLook> =>
  (await looks(w, id))[0] ?? assert.fail("nothing was looked at");
const readings = async (w: World, id: FollowedId = one, who = "ann") =>
  (await w.done(who, followReadings, { followed: id, after: null, limit: 100 })).items;
const told = async (w: World, id: FollowedId = one, who = "ann") =>
  toldOf(w.readings, await w.as(who), [id])[0] ?? assert.fail("it isn't told");
/** How often the source of something followed was asked, whatever else was. */
const asked = (w: World, id: FollowedId = one): number => w.asked.filter((address) => address === addressOf(id)).length;
/** What a look found, in a word or two. */
const said = (found: Found): string =>
  found.found === "changed"
    ? found.judged
    : found.found === "removed"
      ? `removed ${found.confirmed}`
      : found.found === "indeterminate"
        ? found.why
        : found.found;
/** Lets a day pass, at the end of which an address answers so, and does what is due. */
async function after(w: World, answers: Page, by = DAY) {
  w.here.pages.set(addressOf(one), answers);
  w.clock.advance(by);
  await w.settle();
  // A file in which a threat was found comes into no use, so it is asked of again a little later.
  w.clock.advance(2 * 60_000);
  await w.settle();
  return last(w);
}

export const Cases = casesObject({
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  "each version is judged against the one served just before it, and what that comes to is written on both": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    const [a, b] = ["Docket of the board. Opened.", "Docket of the board. A hearing is set for March."];
    // A file that nothing here reads: whether what it says differs can't be told.
    const unread = { body: "\u0000\u0001\u0002 The docket.", type: "application/octet-stream" };
    w.here.pages.set(addressOf(one), { body: a });
    w.moves("made", registerOf(one));
    await w.settle();
    const first = await last(w);
    assert.deepEqual([said(first.found), first.before, first.isNew, first.wrote], ["first", null, true, null]);
    const documentA = first.document ?? assert.fail();
    /** What a day brings; what is found, whether it is new, what is written, and how both sources then stand. */
    let documentB: Id<string> | null = null;
    const steps = [
      [{ body: a }, "unchanged", false, "unchanged", "unchanged", null],
      [{ body: b }, "changed", true, "modified", "modified", null],
      [{ body: b }, "unchanged", false, "unchanged", "modified", "unchanged"],
      // A source gone back to an earlier text is a change, though no document is new.
      [{ body: a }, "changed", false, "modified", "unchanged", "modified"],
      [{ status: 404 }, "removed false", false, null, "unchanged", "modified"],
      [{ status: 410 }, "removed true", false, "removed", "removed", "modified"],
      [{ status: 404 }, "removed true", false, null, "removed", "modified"],
      [{ body: a }, "unchanged", false, "unchanged", "unchanged", "modified"],
      [unread, "undetermined", true, "modified", "modified", "modified"],
      // Met again it is compared anew, and flags nothing a second time.
      [unread, "undetermined", false, null, "modified", "modified"],
      [{ body: a }, "undetermined", false, "modified", "unchanged", "modified"],
      [{ status: 404 }, "removed false", false, null, "unchanged", "modified"],
    ] as const;
    for (const [i, [answers, found, isNew, wrote, stoodA, stoodB]] of steps.entries()) {
      const look = await after(w, answers);
      documentB ??= look.isNew ? look.document : null;
      const day = i + 1;
      assert.deepEqual([day, said(look.found), look.isNew, look.wrote], [day, found, isNew, wrote]);
      assert.equal(await sourceOf(w, documentA), stoodA, `day ${day}`);
      if (documentB !== null) assert.equal(await sourceOf(w, documentB), stoodB, `day ${day}`);
    }
    // A second answer within the day confirms nothing, whoever asks.
    w.clock.advance(23 * HOUR);
    await w.done("dee", readFollowNow, { followed: one });
    assert.equal(said((await last(w)).found), "removed false");
    const ctx = await w.as("dee");
    const served = versionsServed(w.readings, ctx, one, null, 1);
    if (!served.ok) return assert.fail(served.code);
    const [back] = served.value.items;
    assert.equal(back?.now.document, documentA);
    const rest = versionsServed(w.readings, ctx, one, served.value.next, 10);
    if (!rest.ok) return assert.fail(rest.code);
    assert.deepEqual(
      rest.value.items.map(({ now, before, judged }) => [now.document, before.document, judged]),
      [
        [back?.before.document, documentA, "undetermined"],
        [documentA, documentB, "changed"],
        [documentB, documentA, "changed"],
      ],
    );
    // Each is told by when it was first met, however often it was served since.
    assert.deepEqual([rest.value.items[2]?.before.at, rest.value.next], [first.at, null]);
    assert.equal((await told(w)).versions, 5);
  },

  // canon:m3nb22 — A count is a disclosure
  "a project's own confirmation is written on no document, and what its look flagged is": async (state, env) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { body: "Opened." });
    w.moves("made", registerOf(one, { project: TIPS }));
    await w.settle();
    const document = (await last(w)).document ?? assert.fail();
    assert.equal((await after(w, { body: "Opened." })).wrote, null);
    assert.equal(await sourceOf(w, document), null);
    assert.equal((await after(w, { body: "Closed." })).wrote, "modified");
    assert.equal(await sourceOf(w, document), "modified");
  },

  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  "a policy is judged by its text, from the copy that text rests on, once both were read": async (state, env) => {
    const w = await begun(state, env);
    const address = "https://codes.example.org/ethics";
    const text = await captured(w, address, "A member files a statement within thirty days.");
    const reads = { of: "policy", policy: "NORM-2026-0001" as never, address, text: text as never } as const;
    w.moves("made", registerOf(policy(1), { reads, settings: settings({ every: "weekly" }) }));
    await w.settle();
    assert.deepEqual([said((await last(w, policy(1))).found), (await last(w, policy(1))).before], ["unchanged", text]);
    w.here.pages.set(address, { body: "A member files a statement within ten days." });
    w.clock.advance(7 * DAY);
    await w.settle();
    const look = await last(w, policy(1));
    assert.deepEqual([look.found.found, look.before, look.wrote], ["changed", text, "modified"]);
    const [reading] = await readings(w, policy(1));
    assert.deepEqual([reading?.rows, reading?.brought, reading?.whole], [null, 1, true]);
    assert.equal((await told(w, policy(1))).versions, 2);
  },

  "a file held out of use is said to be, confirms nothing, and is judged once it is released": async (state, env) => {
    const w = await begun(state, env);
    const bad = "The register, with something in it.";
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.here.threats.set(sha256(bad), ["Win.Test.EICAR_HDB-1"]);
    w.moves("made", registerOf(one));
    await w.settle();
    for (const day of [1, 2]) {
      const look = await after(w, { body: bad });
      assert.deepEqual([day, said(look.found), look.wrote], [day, "held_from_use", null]);
    }
    const why = (await told(w)).failing;
    assert.deepEqual([why?.why, why?.times, why?.heldBack], ["held_from_use", 2, 0]);
    const [hold] = (await w.done("ann", standingHolds, { after: null, limit: 1 })).items;
    for (const who of ["ann", "bo"])
      await w.done(who, releaseHold, { hold: hold?.hold ?? "", reason: "It is the clerk's own macro." });
    await w.settle();
    const [again, released, before] = await looks(w);
    assert.deepEqual([released?.found.found, released?.wrote], ["changed", "modified"]);
    assert.deepEqual([released?.before, released?.document], [before?.document, again?.document]);
    assert.equal((await told(w)).failing, null);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:sygewt — Every look is recorded, including one that found nothing
  "a document expunged is named by its id alone, and the look stays told to whoever could see it": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.moves("made", registerOf(one));
    await w.settle();
    const before = await looks(w, one, "dee");
    await w.done("ann", expungeDocument, {
      document: before[0]?.document ?? "",
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a child.",
    } as never);
    await w.settle();
    assert.deepEqual(await looks(w, one, "dee"), before);
    assert.equal((await readings(w, one, "dee")).length, 1);
  },

  // canon:e7asd4 — How a follow's reads are taken and handed on
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a portal is read whole only where every page was, and a run of failures is told with why": async (state, env) => {
    const w = await begun(state, env);
    const listings = [addressOf(one), `${addressOf(one)}/more`];
    w.here.pages.set(listings[0] ?? "", { body: "Rules." }).set(listings[1] ?? "", { body: "More rules." });
    w.moves("made", registerOf(one, { reads: { of: "policy_portal", listings, under: [] } }));
    await w.settle();
    const whole = async () => (await readings(w))[0]?.whole;
    assert.deepEqual([await whole(), (await readings(w))[0]?.asked], [true, 2]);
    w.here.pages.set(listings[1] ?? "", { status: 403 });
    await after(w, { body: "Rules." });
    // One page read is a reading that read something, though it is not whole.
    assert.deepEqual([await whole(), (await told(w)).failing], [false, null]);
    for (const times of [1, 2]) {
      await after(w, { status: 403 });
      // The host is left alone for a while, and what waited for that is asked by itself.
      w.clock.advance(HOUR);
      await w.settle();
      const failing = (await told(w)).failing;
      assert.deepEqual([failing?.times, failing?.why, failing?.heldBack], [times, "refused", 0]);
    }
    w.here.pages.set(addressOf(one), { status: 302, to: "https://elsewhere.example.org/r" } as never);
    w.here.pages.set(listings[1] ?? "", { status: 302, to: "https://elsewhere.example.org/r" });
    w.clock.advance(DAY);
    await w.settle();
    w.clock.advance(HOUR);
    await w.settle();
    const failing = (await told(w)).failing;
    assert.deepEqual([failing?.why, failing?.leadsTo], ["leads_elsewhere", "https://elsewhere.example.org/r"]);
    await after(w, { body: "Rules." });
    assert.equal((await told(w)).failing, null);
  },

  // canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
  "a look whose answer comes late is judged by when it was made, against a copy taken before it": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    const document = await handed(w, "dee", addressOf(one), "The register.");
    const taken = at(w.clock.now() - HOUR);
    w.clock.advance(HOUR);
    w.moves("made", registerOf(one));
    await w.settle();
    // The source can't be reached: the look goes on by itself.
    assert.deepEqual([(await readings(w)).length, (await readings(w))[0]?.settled], [1, null]);
    const given = await w.done("dee", giveReading, { followed: one, document, taken });
    assert.deepEqual([given.because, given.as, given.began > taken], ["member_gave", "dee", true]);
    await w.settle();
    const copy = (await looks(w)).at(-1);
    assert.deepEqual([copy?.at, copy && said(copy.found), copy?.route], [taken, "first", null]);
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.clock.advance(2 * HOUR);
    await w.settle();
    const look = await last(w);
    assert.deepEqual([said(look.found), look.before], ["unchanged", document]);
    assert.ok((await readings(w)).every(({ settled }) => settled !== null));
  },

  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "a copy that shows the source there between two answers that it is gone begins the count anew": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { status: 404 });
    w.moves("made", registerOf(one));
    await w.settle();
    w.clock.advance(12 * HOUR);
    const document = await handed(w, "bo", addressOf(one), "The register.");
    await w.done("bo", giveReading, { followed: one, document, taken: null });
    const look = await after(w, { status: 404 });
    assert.deepEqual([said(look.found), look.before], ["removed false", document]);
    assert.equal(said((await after(w, { status: 404 })).found), "removed true");
    assert.equal(await sourceOf(w, document), "removed");
  },

  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  "an archive is asked once the looks here have failed long enough, and tells only of what it took since": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.moves("made", registerOf(one));
    await w.settle();
    const { document } = await last(w);
    /** When the archive took its copy, and what that says. */
    let copy = { taken: Date.parse("2026-12-01T00:00:00Z"), body: "The register, as it was." };
    const isArchives = (address: string) => address.startsWith("https://web.archive.org/web/");
    w.here.asking = (address) => {
      const taken = at(copy.taken).replace(/\D/g, "").slice(0, 14);
      const row = [taken, addressOf(one), "text/plain", "200", "ABCDEFGH234567ABCDEFGH234567ABCD"];
      const rows = [["timestamp", "original", "mimetype", "statuscode", "digest"], row];
      if (address.includes("matchType=exact"))
        w.here.pages.set(address, { type: "application/json", body: JSON.stringify(rows) });
      const headers = [
        { name: "memento-datetime", value: new Date(copy.taken).toUTCString() },
        { name: "link", value: `<${addressOf(one)}>; rel="original"` },
      ];
      if (isArchives(address)) w.here.pages.set(address, { body: copy.body, headers });
    };
    /** A day on which the source fails, with the hours after it in which its request goes on by itself. */
    const down = async () => {
      await after(w, { status: 500 });
      for (let hour = 0; hour < 2; hour += 1) {
        w.clock.advance(HOUR);
        await w.settle();
      }
      return last(w);
    };
    let look = await down();
    for (let day = 0; look.route === null && day < 9; day += 1) {
      assert.deepEqual([look.found.found, w.asked.filter(isArchives)], ["unreachable", []]);
      look = await down();
    }
    // A copy from before the source last answered tells nothing: the source is as far away as it was.
    assert.deepEqual(
      [look.route, look.found.found, look.before, look.wrote],
      ["archive", "unreachable", document, null],
    );
    assert.equal(await sourceOf(w, document ?? ""), null);
    assert.equal((await readings(w))[0]?.brought, 0);
    const { failing } = await told(w);
    assert.equal(failing?.why, "unreachable");
    copy = { taken: w.clock.now(), body: "The register, closed." };
    look = await down();
    assert.deepEqual(
      [look.route, said(look.found), look.before, look.wrote],
      ["archive", "changed", document, "modified"],
    );
    // It neither ends the run of failures nor adds to it.
    assert.deepEqual((await told(w)).failing, failing);
  },

  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  // canon:047g5p — Re-capturing a held document creates an observation, not a new document
  "a register behind a fee is read by the copies members give, each later than the last": async (state, env) => {
    const w = await begun(state, env);
    w.moves("made", registerOf(one, { settings: settings({ access: "fee" }) }));
    await w.settle();
    assert.deepEqual([w.asked, await readings(w)], [[], []]);
    assert.equal(((await w.ask("ann", readFollowNow, { followed: one })) as { code?: string }).code, "act_required");
    const document = await handed(w, "bo", addressOf(one), "The register.");
    const give = async (who: string, what: string, taken: string | null, id = one) => {
      const came = await w.ask(who, giveReading, { followed: id, document: what, taken });
      return came.ok ? "given" : came.code;
    };
    // The caller never brought it in; then a teammate brings in the same again, and it is a confirmation.
    assert.equal(await give("ann", document, null), "not_a_reading");
    assert.equal(await give("bo", document, at(w.clock.now() + HOUR)), "arguments_malformed");
    assert.equal(await give("bo", document, null), "given");
    assert.equal(await give("bo", document, null), "not_later");
    assert.deepEqual(runningOf(w.readings, [one])[0]?.next?.slice(0, 13), at(w.clock.now() + DAY).slice(0, 13));
    await w.settle();
    w.clock.advance(HOUR);
    assert.equal(await handed(w, "dee", addressOf(one), "The register."), document);
    assert.equal(await give("dee", document, at(w.clock.now() - 2 * HOUR)), "not_later");
    assert.equal(await give("dee", document, null), "given");
    // The same bytes are judged at once.
    assert.equal(said((await last(w)).found), "unchanged");
    const elsewhere = await handed(w, "bo", "https://other.example.org/r", "Another register.");
    assert.equal(await give("bo", elsewhere, null), "not_a_reading");
    const limited = await handed(w, "bo", null, "The register, in confidence.", [TIPS]);
    assert.equal(await give("dee", limited, null), "document_unknown");
    assert.equal(await give("bo", limited, null), "document_limited");
    const portal = { of: "policy_portal", listings: [addressOf(one)], under: [] } as const;
    w.moves(
      "made",
      registerOf(follow(2), { reads: portal }),
      registerOf(follow(3), { project: MINE }),
      registerOf(follow(4), { until: "2026-12-20" }),
      registerOf(follow(5), { stands: "over" }),
      registerOf(follow(6), { project: TIPS, reads: { of: "register", address: addressOf(one), about: null } }),
    );
    assert.equal(await give("bo", limited, null, follow(2)), "not_one_document");
    assert.equal(await give("bo", limited, null, follow(3)), "follow_unknown");
    assert.equal(await give("bo", limited, null, follow(4)), "act_ended");
    assert.equal(await give("bo", limited, null, follow(5)), "policy_over");
    // A project's follow may be read by what is limited to that project.
    assert.equal(await give("bo", limited, null, follow(6)), "given");
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "two members who read it at one moment ask its source once, and are told of one reading": async (state, env) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.moves("made", registerOf(one));
    w.moves("stopped", registerOf(one, { stands: "stopped" }));
    await w.done("ann", pauseFetching, { reason: null });
    const both = await Promise.all(["bo", "dee"].map((who) => w.done(who, readFollowNow, { followed: one })));
    assert.equal(new Set(both.map(({ reading }) => reading.reading)).size, 1);
    assert.deepEqual([asked(w), both[0]?.paused === null], [1, false]);
    const [reading] = await readings(w);
    assert.equal(reading?.because, "member_asked");
    assert.equal((await last(w)).as, reading?.as);
    // It is read by nothing else while it is stopped.
    w.clock.advance(2 * DAY);
    await w.settle();
    assert.equal(asked(w), 1);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:amzw46 — A claim carries its time and expires by itself
  "a reading whose call was cut off is gone on with once its claim ends, or ended where it is read no more": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.moves("made", registerOf(one));
    const cutOff = async () => {
      w.here.asking = () => new Promise(() => undefined);
      void w.ask("dee", readFollowNow, { followed: one });
      while ((await readings(w))[0]?.because !== "member_asked" || (await looks(w))[0]?.found.found !== "waiting")
        await new Promise((resolve) => setTimeout(resolve, 1));
      w.here.asking = null;
    };
    await cutOff();
    await w.settle();
    const [left] = await readings(w);
    assert.equal(left?.settled, null);
    w.clock.advance(21 * 60_000);
    await w.settle();
    // The capture that the call had begun goes on by itself, once its own claim has ended too.
    w.clock.advance(HOUR);
    await w.settle();
    assert.equal((await readings(w)).length, 1);
    const [goneOn] = await readings(w);
    assert.deepEqual([goneOn?.reading, goneOn?.settled !== null, goneOn?.whole], [left?.reading, true, true]);
    assert.deepEqual([(await last(w)).because, (await looks(w)).length], ["due", 1]);
    w.clock.advance(HOUR);
    await cutOff();
    await w.done("ann", pauseFetching, { reason: null });
    w.clock.advance(21 * 60_000);
    await w.settle();
    const [ended] = await readings(w);
    assert.deepEqual([ended?.settled !== null, ended?.whole], [true, false]);
    assert.deepEqual((await last(w)).found, { found: "not_sent", why: "unattended_paused" });
    const failing = (await told(w)).failing;
    assert.deepEqual([failing?.why, failing?.times, failing?.heldBack], ["stopped_here", 0, 1]);
    // Once the source refuses, each of the two sorts keeps its own reason.
    await w.done("ann", resumeFetching, {});
    await after(w, { status: 403 });
    const { why, other, ...counts } = (await told(w)).failing ?? assert.fail();
    assert.deepEqual([why, other], ["refused", { why: "stopped_here", leadsTo: null }]);
    assert.deepEqual([counts.times, counts.heldBack], [1, 1]);
  },

  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  "an answer that comes once its reading was cut writes nothing, and one that goes on is judged as it is now": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { body: "The register." });
    const row = registerOf(one);
    const during = async (move: "stopped" | "taken_over", now: Followed) => {
      w.here.asking = () => {
        w.here.asking = null;
        w.moves(move, now);
      };
      await w.settle();
    };
    w.moves("made", row);
    await during("stopped", { ...row, stands: "stopped" });
    assert.deepEqual([asked(w), await looks(w)], [1, []]);
    const [cut] = await readings(w);
    assert.deepEqual([cut?.whole, cut?.settled !== null, cut?.asked], [false, true, 0]);
    // Stopped while its answer is awaited, it lets go of the look, and what comes for that later is no look here.
    w.moves("set_going", row);
    w.here.pages.delete(addressOf(one));
    await w.settle();
    assert.equal((await readings(w))[0]?.settled, null);
    w.moves("stopped", { ...row, stands: "stopped" });
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.clock.advance(2 * HOUR);
    await w.settle();
    assert.deepEqual([await looks(w), (await readings(w))[0]?.whole], [[], false]);
    // The document that the first answer brought is the team's all the same.
    w.moves("set_going", row);
    await during("taken_over", { ...row, behind: { ...row.behind, member: actor("bo") } });
    const look = await last(w);
    assert.deepEqual([look.as, said(look.found), look.isNew], ["ann", "first", false]);
    assert.equal((await after(w, { body: "The register." })).as, "bo");
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "the turns that passed are told as the next reading begins, with every reason that kept one": async (state, env) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.moves("made", registerOf(one, { project: TIPS }));
    const project = w.here.projects.get(TIPS) ?? assert.fail();
    await w.done("ann", pauseFetching, { reason: null });
    await w.settle();
    w.clock.advance(DAY);
    // A reason that begins later, and ends before the reading, kept a turn too.
    project.active = false;
    await w.settle();
    project.active = true;
    w.clock.advance(DAY);
    await w.settle();
    assert.deepEqual([asked(w), w.passed], [0, []]);
    await w.done("ann", resumeFetching, {});
    await w.settle();
    assert.equal(asked(w), 1);
    const [passed] = w.passed;
    assert.deepEqual([w.passed.length, passed?.followed, passed?.turns.turns], [1, one, 2]);
    assert.deepEqual([...(passed?.turns.why ?? [])].sort(), ["fetching_paused", "project_deactivated"]);
    await after(w, { body: "The register." });
    assert.equal(w.passed.length, 1);
  },

  "one whose turns that passed can't be told waits, and the others are read": async (state, env) => {
    const w = await begun(state, env);
    const both = [one, follow(2)];
    for (const id of both) w.here.pages.set(addressOf(id), { body: "The register." });
    w.unwritable.add(one);
    w.moves("made", ...both.map((id) => registerOf(id)));
    await w.done("ann", pauseFetching, { reason: null });
    w.clock.advance(2 * DAY);
    await w.settle();
    await w.done("ann", resumeFetching, {});
    await w.settle();
    assert.deepEqual([(await readings(w)).length, (await readings(w, follow(2))).length], [0, 1]);
    w.unwritable.clear();
    w.clock.advance(HOUR);
    await w.settle();
    assert.equal((await readings(w)).length, 1);
  },

  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "while the browser of the member behind was never read nothing is sent, and it says so": async (state, env) => {
    const w = world(state, env);
    w.fill();
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.moves("made", registerOf(one));
    await w.settle();
    const why = () => {
      const running = runningOf(w.readings, [one])[0];
      return running?.runs === false ? running.why : [];
    };
    assert.deepEqual([w.asked, await readings(w), why()], [[], [], ["browser_unread"]]);
    // Another's reading leaves it so; their own ends it.
    await w.done("dee", readFollowNow, { followed: one });
    assert.deepEqual(why(), ["browser_unread"]);
    await w.done("ann", readFollowNow, { followed: one });
    assert.deepEqual(why(), []);
    // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
    // Read at any other act of theirs, it is read by itself within the hour, and so is what another's call had left.
    const two = follow(2);
    const bos = { behind: { member: actor("bo"), since: at(w.clock.now()), active: true } };
    w.moves("made", registerOf(two, bos), registerOf(follow(3), bos));
    await w.settle();
    assert.equal(runningOf(w.readings, [two])[0]?.runs, false);
    for (const id of [two, follow(3)]) w.here.pages.set(addressOf(id), { body: "The register." });
    w.here.asking = () => new Promise(() => undefined);
    void w.ask("dee", readFollowNow, { followed: two });
    while ((await looks(w, two)).length === 0) await new Promise((resolve) => setTimeout(resolve, 1));
    w.here.asking = null;
    keepBrowser(w.fetching, await w.as("bo"));
    for (let hour = 0; hour < 3; hour += 1) {
      w.clock.advance(HOUR);
      await w.settle();
    }
    for (const id of [two, follow(3)]) {
      assert.equal(runningOf(w.readings, [id])[0]?.runs, true);
      assert.deepEqual([(await readings(w, id)).length, (await readings(w, id))[0]?.whole], [1, true]);
    }
  },

  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "what has waited longer than a cadence of its own is read before what has waited longest": async (state, env) => {
    const w = await begun(state, env);
    const weekly = settings({ every: "weekly" });
    for (const id of [one, follow(2)]) w.here.pages.set(addressOf(id), { body: "The register." });
    w.moves("made", registerOf(one, { settings: weekly }));
    w.clock.advance(HOUR);
    w.moves("made", registerOf(follow(2)));
    w.clock.advance(DAY + HOUR);
    await w.settle();
    assert.deepEqual(
      w.asked.filter((address) => address === addressOf(one) || address === addressOf(follow(2))),
      [addressOf(follow(2)), addressOf(one)],
    );
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "readings and looks are told a page at a time, newest first, to whoever sees what is followed": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.moves("made", registerOf(one, { project: TIPS }));
    await w.settle();
    for (const _ of [1, 2]) await after(w, { body: "The register." });
    const all = await readings(w);
    const pages: string[] = [];
    for (let place: string | null = null; ; ) {
      const page: { items: readonly { reading: string }[]; next: string | null } = await w.done("bo", followReadings, {
        followed: one,
        after: place,
        limit: 1,
      });
      pages.push(...page.items.map(({ reading }) => reading));
      place = page.next;
      if (place === null) break;
    }
    assert.deepEqual(
      pages,
      all.map(({ reading }) => reading),
    );
    const [newest] = all;
    const reading = newest?.reading ?? assert.fail();
    const mine = await w.done("bo", followLooks, { followed: one, reading, after: null, limit: 5 });
    assert.deepEqual([mine.items.length, mine.items[0]?.at], [1, newest?.began]);
    const seen: FollowLook[] = [];
    for (let place: string | null = null; ; ) {
      const page: { items: readonly FollowLook[]; next: string | null } = await w.done("bo", followLooks, {
        followed: one,
        reading: null,
        after: place,
        limit: 2,
      });
      seen.push(...page.items);
      place = page.next;
      if (place === null) break;
    }
    assert.deepEqual(seen, await looks(w));
    const code = async (who: string, asked: { reading?: string; after?: string }) => {
      const args = { followed: one, reading: null, after: null, limit: 1, ...asked };
      return ((await w.ask(who, followLooks, args)) as { code?: string }).code;
    };
    assert.equal(await code("dee", {}), "follow_unknown");
    assert.equal(await code("ann", { reading: "another" }), "reading_unknown");
    assert.equal(await code("ann", { after: "another" }), "position_malformed");
    assert.equal(((await w.ask("dee", readFollowNow, { followed: one })) as { code?: string }).code, "follow_unknown");
  },

  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  // canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
  "a follow is read until its last day has passed, and then no more, though nobody has recorded that": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { body: "The register." });
    const until = at(w.clock.now() + 9 * DAY).slice(0, 10);
    // A word that is no cadence is read as monthly.
    w.moves("made", registerOf(one, { until, settings: settings({ every: "fortnightly" as never }) }));
    await w.settle();
    w.clock.advance(DAY);
    const now = async () => {
      const came = await w.ask("dee", readFollowNow, { followed: one });
      return came.ok ? "read" : came.code;
    };
    assert.equal(await now(), "read");
    const running = runningOf(w.readings, [one])[0];
    assert.deepEqual([running?.runs, running?.next], [true, null]);
    w.clock.advance(10 * DAY);
    assert.equal(await now(), "act_ended");
    const over = runningOf(w.readings, [one])[0];
    assert.deepEqual(over?.runs === false && [...over.why], ["ended"]);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "turns that passed before a move are told with those after it, as the next reading begins": async (state, env) => {
    const w = await begun(state, env);
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.moves("made", registerOf(one));
    await w.settle();
    await w.done("ann", pauseFetching, { reason: null });
    for (let day = 0; day < 5; day += 1) {
      w.clock.advance(DAY);
      await w.settle();
    }
    w.moves("changed", registerOf(one, { settings: settings({ every: "monthly" }) }));
    w.moves("stopped", registerOf(one, { stands: "stopped" }));
    await w.done("ann", resumeFetching, {});
    w.clock.advance(DAY);
    assert.deepEqual(w.passed, []);
    w.moves("set_going", registerOf(one));
    await w.settle();
    assert.deepEqual(
      w.passed.map(({ turns: { turns, why } }) => [turns, why]),
      [[4, ["fetching_paused"]]],
    );
  },

  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a copy taken before a removal undoes none, a redirect elsewhere ends no count, and what is back is told so": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    const rows = (n: number): Page => ({
      type: "text/csv",
      body: `id,name\n${Array.from({ length: n }, (_, i) => `${i},x${i}`).join("\n")}\n`,
    });
    w.here.pages.set(addressOf(one), rows(3));
    const reads = { of: "dataset", address: addressOf(one), key: "id" } as const;
    w.moves("made", registerOf(one, { reads }));
    await w.settle();
    const document = (await last(w)).document ?? assert.fail();
    const taken = at(w.clock.now() + HOUR);
    await after(w, { status: 404 });
    await after(w, { status: 302, to: "https://elsewhere.example.org/" });
    assert.equal(said((await after(w, { status: 404 })).found), "removed true");
    const given = await handed(w, "bo", addressOf(one), rows(3).body ?? "");
    await w.done("bo", giveReading, { followed: one, document: given, taken });
    await w.settle();
    assert.equal(await sourceOf(w, document), "removed");
    const back = await after(w, rows(4));
    assert.deepEqual([said(back.found), back.before, back.wrote], ["routine", given, "unchanged"]);
    assert.equal(await sourceOf(w, given), "unchanged");
  },

  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "a policy's text that was changed before its address was gone is changed still once that answers again": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    const address = "https://codes.example.org/ethics";
    const text = await captured(w, address, "A member files a statement within thirty days.");
    const reads = { of: "policy", policy: "NORM-2026-0001" as never, address, text: text as never } as const;
    w.moves("made", registerOf(policy(1), { reads, settings: settings({ every: "weekly" }) }));
    await w.settle();
    const later = { body: "A member files a statement within ten days." };
    const stood: (string | null)[] = [];
    for (const page of [later, { status: 404 }, { status: 404 }, later]) {
      w.here.pages.set(address, page);
      w.clock.advance(7 * DAY);
      await w.settle();
      stood.push(await sourceOf(w, text));
    }
    assert.deepEqual(stood, ["modified", "modified", "removed", "modified"]);
    assert.equal(await sourceOf(w, (await last(w, policy(1))).document ?? ""), "unchanged");
  },

  // canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
  "once a file is released the look after it is judged against that version, and what is served now stands": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    const bad = "The register, with something in it.";
    w.here.threats.set(sha256(bad), ["Win.Test.EICAR_HDB-1"]);
    w.here.pages.set(addressOf(one), { body: "The register." });
    w.moves("made", registerOf(one));
    await w.settle();
    const document = (await last(w)).document ?? assert.fail();
    await after(w, { body: bad });
    await after(w, { status: 302, to: "https://elsewhere.example.org/" });
    await after(w, { body: "The register." });
    await released(w);
    const [back, failed, held] = await looks(w);
    assert.deepEqual(
      [said(back?.found ?? assert.fail()), back?.before, back?.document],
      ["changed", held?.document, document],
    );
    assert.deepEqual([held?.before, failed?.before], [document, held?.document]);
    assert.deepEqual([await sourceOf(w, document), await sourceOf(w, held?.document ?? "")], ["unchanged", "modified"]);
  },

  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a look judged again tells a policy's text of the version it met no second time": async (state, env) => {
    const w = await begun(state, env);
    const address = "https://codes.example.org/ethics";
    const text = await captured(w, address, "A member files a statement within thirty days.");
    const reads = { of: "policy", policy: "NORM-2026-0001" as never, address, text: text as never } as const;
    w.moves("made", registerOf(policy(1), { reads, settings: settings({ every: "weekly" }) }));
    await w.settle();
    const bad = "A member files a statement within ten days.";
    w.here.threats.set(sha256(bad), ["Win.Test.EICAR_HDB-1"]);
    for (const body of [bad, "A member files no statement."]) {
      w.here.pages.set(address, { body });
      w.clock.advance(7 * DAY);
      await w.settle();
      w.clock.advance(2 * 60_000);
      await w.settle();
    }
    assert.equal(await w.flagged(text), 1);
    await released(w);
    const [latest, between] = await looks(w, policy(1));
    assert.deepEqual([between?.before, latest?.before, latest?.wrote], [text, between?.document, "modified"]);
    // Once for each version: the one released late is told of too, and the latest was told of before.
    assert.deepEqual([await w.flagged(text), await w.flagged(between?.document ?? "")], [2, 1]);
  },

  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a change that another package told before flags again only where the source was found otherwise in between": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    const served = { body: "The register." };
    w.here.pages.set(addressOf(one), served);
    w.moves("made", registerOf(one));
    await w.settle();
    const document = (await last(w)).document ?? assert.fail();
    const flags: number[] = [];
    // The other package's look came with the one made here, and then before the source served the first version again.
    for (const [bad, before] of [
      ["The register, amended.", 0],
      ["The register, amended once more.", 30 * HOUR],
    ] as const) {
      w.here.threats.set(sha256(bad), ["Win.Test.EICAR_HDB-1"]);
      await after(w, served);
      const waiting = await after(w, { body: bad });
      const ctx = await w.as("ann");
      const by = { producedBy: { component: "the-cases", version: "1" } as never, actor: ctx.caller };
      const found = {
        by: "slice/operations",
        served: waiting.document as Id<string>,
        at: at(Date.parse(waiting.at) - before),
      };
      const told = transact(w.aboveStore, by, (tx) =>
        recordSourceStatus(w.capturing, tx, ctx, document, "modified", undefined, found),
      );
      assert.equal(told.ok, true);
      flags.push(await w.flagged(document));
      await released(w);
      assert.equal((await last(w)).wrote, "modified");
      flags.push(await w.flagged(document));
    }
    assert.deepEqual(flags, [1, 1, 2, 3]);
  },
});
