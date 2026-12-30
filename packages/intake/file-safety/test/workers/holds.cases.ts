// Scan holds: what places one, what its release covers, who may release it or take that back, and what ends one by
// itself; and a finding carried to another document of the same bytes.
import assert from "node:assert/strict";
import { openToTeam, shareWithProjects } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askDeeperCheck,
  releaseHold,
  type ScanHold,
  standingHolds,
  takeBackRelease,
  useChangesAfter,
  verdictNotes,
  WORDS_MAX,
} from "../../contract.ts";
import {
  type CallerName,
  CLEAN,
  DUES,
  foundAs,
  HOUR,
  MINUTE,
  refusedWith,
  TIPS,
  value,
  WEEK,
  type World,
  warnedOf,
  world,
} from "./support.ts";

const holdsOf = async (w: World, who: CallerName, document: Id<string>): Promise<readonly ScanHold[]> =>
  (await w.shown(who, document)).holds;
/** The one hold on a file. */
async function holdOn(w: World, who: CallerName, document: Id<string>): Promise<ScanHold> {
  const [hold, ...more] = await holdsOf(w, who, document);
  if (hold === undefined) assert.fail("no hold is on the file");
  assert.equal(more.length, 0);
  return hold;
}
const release = (w: World, who: CallerName, { hold }: ScanHold, reason = "I looked at it") =>
  w.ask(who, releaseHold, { hold, reason });

export const Cases = casesObject({
  // canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
  // canon:a7gg5j — A hold is released by two different members, each with a reason
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  "a finding places a hold that two members release, each with a reason, and the release is shown with the file":
    async (state, env) => {
      const w = await world(state, env);
      w.scanner.say("clamav", "bad", foundAs("Win.Test", "Win.Other"));
      const document = await w.scanned("ann", "bad");
      const hold = await holdOn(w, "ann", document);
      assert.deepEqual(hold.findings, [
        { engine: "clamav", tool: "clamav", is: "found", name: "Win.Test" },
        { engine: "clamav", tool: "clamav", is: "found", name: "Win.Other" },
      ]);
      assert.deepEqual([hold.warning, hold.stands, hold.word, hold.secondEngineMay], [false, true, null, true]);
      const held = await w.use("ann", document);
      assert.deepEqual(held.use === "held" && [held.why, held.since, held.next], [
        "scan_hold",
        hold.placed,
        ["release_hold"],
      ]);

      const first = value(await release(w, "ann", hold));
      assert.deepEqual([first.stands, first.word?.by, first.word?.reason], [true, "ann", "I looked at it"]);
      refusedWith(await release(w, "ann", hold), "same_member");
      assert.equal(await w.why(document), "scan_hold");
      w.clock.advance(MINUTE);
      const second = value(await release(w, "bo", hold, "so did I"));
      assert.deepEqual([second.stands, second.word], [false, null]);
      assert.deepEqual(second.released?.how === "members" && second.released.words.map(({ by }) => by), ["ann", "bo"]);
      const use = await w.use("cy", document);
      assert.deepEqual(use, {
        use: "released",
        since: second.released?.at,
        by: "hold_released",
        releases: [second.released],
      });
      refusedWith(await release(w, "cy", hold), "hold_released");
    },

  // canon:psrxfs — A release covers only the findings its hold named; a new finding places a new hold
  "a release covers its own findings by its own engine, and any other places a new hold": async (state, env) => {
    const w = await world(state, env);
    w.tools.set("metadefender-core", { everyFile: true });
    w.scanner.say("clamav", "bad", foundAs("Win.Test"));
    // It looks at the file each week too, and would release what the built-in scanner alone found.
    w.scanner.say("metadefender-core", "bad", { result: "unknown", cause: { code: "engine-error" } });
    const document = await w.scanned("ann", "bad");
    const hold = await holdOn(w, "ann", document);
    value(await release(w, "ann", hold));
    value(await release(w, "bo", hold));
    await w.pass(WEEK);
    assert.equal(await w.why(document), null, "the same finding again");
    w.scanner.say("clamav", "bad", foundAs("Win.Test", "Win.New"));
    await w.pass(WEEK);
    const [newer] = await holdsOf(w, "ann", document);
    assert.deepEqual(
      newer?.findings.map(({ name }) => name),
      ["Win.New"],
    );
    value(await release(w, "ann", newer as ScanHold));
    value(await release(w, "bo", newer as ScanHold));
    w.scanner.say("metadefender-core", "bad", foundAs("Win.Test"));
    await w.pass(WEEK);
    const [byAnother] = await holdsOf(w, "ann", document);
    assert.deepEqual(
      byAnother?.findings.map(({ engine, name }) => [engine, name]),
      [["metadefender-core", "Win.Test"]],
    );
    assert.equal(byAnother?.secondEngineMay, false);
  },

  "a threat named where the engine had only warned is a new hold": async (state, env) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "odd", warnedOf("Odd"));
    const document = await w.scanned("ann", "odd");
    const hold = await holdOn(w, "ann", document);
    value(await release(w, "ann", hold));
    value(await release(w, "bo", hold));
    assert.equal(await w.why(document), null);
    w.scanner.say("clamav", "odd", foundAs("Odd"));
    await w.pass(WEEK);
    assert.equal(await w.why(document), "scan_hold");
    assert.equal((await holdsOf(w, "ann", document)).length, 2);
  },

  // canon:a7gg5j — A hold is released by two different members, each with a reason
  "a word lapses once its member has left, and the next is then the first": async (state, env) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "bad", foundAs("Win.Test"));
    const document = await w.scanned("ann", "bad");
    const hold = await holdOn(w, "ann", document);
    value(await release(w, "bo", hold));
    w.here.gone.add("bo");
    assert.equal((await holdOn(w, "ann", document)).word, null);
    const first = value(await release(w, "ann", hold));
    assert.deepEqual([first.stands, first.word?.by], [true, "ann"]);
    assert.equal(value(await release(w, "cy", hold)).stands, false);
  },

  "a release is refused without a session, the capability, a hold the caller sees or a reason": async (state, env) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "bad", foundAs("Win.Test"));
    const document = await w.scanned("ann", "bad", { limitedTo: [TIPS] });
    const hold = await holdOn(w, "ann", document);
    refusedWith(await release(w, "cy", hold), "hold_unknown");
    refusedWith(await w.ask("cy", takeBackRelease, { hold: hold.hold, reason: "no" }), "hold_unknown");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    for (const reason of ["", "  ", "x".repeat(WORDS_MAX + 1), "https://records.example/search?q=a+name"]) {
      refusedWith(await release(w, "ann", hold, reason), "words_malformed");
      refusedWith(await w.ask("ann", takeBackRelease, { hold: hold.hold, reason }), "words_malformed");
    }
    w.here.idle.add("bo");
    refusedWith(await release(w, "bo", hold), "capability_missing");
    refusedWith(await release(w, "run", hold), "assistant_fenced");
    const bo = await w.as("bo");
    w.here.gone.add("bo");
    refusedWith(await w.ask(bo, releaseHold, { hold: hold.hold, reason: "x" }), "not_a_session");
    refusedWith(await w.ask(bo, takeBackRelease, { hold: hold.hold, reason: "x" }), "not_a_session");
    refusedWith(await w.ask(bo, standingHolds, { after: null, limit: 5 }), "not_a_session");
    const [needed] = (await w.needs("cy", "scan_hold", hold.hold)).filter(
      ({ op }) => op.name === ("release_hold" as never),
    );
    assert.deepEqual(
      needed?.refusals.map(({ code }) => String(code)),
      ["hold_unknown"],
    );
  },

  // canon:a7gg5j — A hold is released by two different members, each with a reason
  // canon:tnxf4b — The removal of cited material is never silent
  "either of the two who released a hold takes that back, and an older clean look then ends nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "bad", foundAs("Win.Test"));
    const document = await w.scanned("ann", "bad");
    const hold = await holdOn(w, "ann", document);
    const back = (who: CallerName) => w.ask(who, takeBackRelease, { hold: hold.hold, reason: "I was wrong" });
    refusedWith(await back("ann"), "not_your_word");
    value(await release(w, "ann", hold));
    refusedWith(await back("bo"), "not_your_word");
    assert.equal(value(await back("ann")).word, null);
    value(await release(w, "ann", hold));
    value(await release(w, "bo", hold));
    // A different engine finds it clean while the release holds, which is no word on what comes after.
    const tool = w.tools.set("metadefender-core");
    w.clock.advance(MINUTE);
    await w.done("ann", askDeeperCheck, { document, file: null, tools: [tool.tool] });
    await w.settle();
    refusedWith(await back("cy"), "not_your_word");
    w.clock.advance(MINUTE);
    const again = value(await back("bo"));
    assert.deepEqual([again.stands, again.released, again.word], [true, null, null]);
    assert.deepEqual(
      again.takenBack.map(({ by, reason }) => [by, reason]),
      [["bo", "I was wrong"]],
    );
    assert.equal(again.takenBack[0]?.release.how, "members");
    await w.settle();
    assert.equal(await w.why(document), "scan_hold");
    assert.deepEqual(await w.flagged(), [`source_status ${document}`]);
    // A look made after it does.
    w.clock.advance(MINUTE);
    await w.done("ann", askDeeperCheck, { document, file: null, tools: [tool.tool] });
    await w.settle();
    const ended = await holdOn(w, "ann", document);
    assert.equal(ended.released?.how, "second_engine");
    assert.equal(await w.why(document), null);
    refusedWith(await back("bo"), "not_your_word");
  },

  // canon:a7gg5j — A hold is released by two different members, each with a reason
  "a second engine releases what the built-in scanner alone found, and nothing another tool found": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "bad", foundAs("Win.Test"));
    const document = await w.scanned("ann", "bad");
    w.tools.set("metadefender-core", { everyFile: true });
    const box = w.tools.set("joe-sandbox");
    w.scanner.say("metadefender-core", "worse", foundAs("Trojan"));
    const worse = await w.scanned("ann", "worse");
    await w.pass(WEEK);
    const hold = await holdOn(w, "ann", document);
    assert.deepEqual(hold.released?.how === "second_engine" && hold.released.tool, "metadefender-core");
    assert.equal(await w.why(document), null);
    // Its own scanner and a sandbox both find the other one clean: members alone release what a tool found.
    const tools = (await w.shown("ann", worse)).deeperTools.tools?.map(({ tool }) => tool) ?? [];
    assert.ok(tools.includes(box.tool));
    await w.done("ann", askDeeperCheck, { document: worse, file: null, tools });
    await w.pass(HOUR);
    assert.equal(await w.why(worse), "scan_hold");
  },

  // canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
  "a hold for a warning says so, and ends once the engine that warned looks again and finds the file clean": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.tools.set("metadefender-core", { everyFile: true });
    w.scanner.say("metadefender-core", "odd", warnedOf("Odd"));
    const document = await w.scanned("ann", "odd");
    const hold = await holdOn(w, "ann", document);
    assert.deepEqual([hold.warning, hold.findings[0]?.is, hold.secondEngineMay], [true, "warned", false]);
    w.scanner.say("metadefender-core", "odd", { result: "unknown", cause: { code: "engine-error" } });
    await w.pass(WEEK);
    assert.equal(await w.why(document), "scan_hold", "no other answer of it ends the hold");
    w.scanner.say("metadefender-core", "odd", CLEAN);
    await w.pass(WEEK);
    const ended = await holdOn(w, "ann", document);
    assert.deepEqual([ended.stands, ended.released], [false, null]);
    assert.deepEqual(
      ended.ended?.looks.map(({ tool }) => tool),
      ["metadefender-core"],
    );
    const use = await w.use("ann", document);
    assert.deepEqual(use.use === "released" && [use.by, use.releases], ["clear_verdict", []]);
    refusedWith(await release(w, "ann", hold), "hold_released");
    w.scanner.say("metadefender-core", "odd", warnedOf("Odd"));
    await w.pass(WEEK);
    assert.equal(await w.why(document), "scan_hold", "a later warning places a new hold");
  },

  // canon:57ccjg — No member's act releases a file that no scanner can clear
  "releasing a hold lifts its findings and no more: a file no scanner looked at whole stays out": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "huge", { result: "not-scanned", reason: "too-large" });
    const box = w.tools.set("joe-sandbox");
    w.scanner.say("joe-sandbox", "huge", foundAs("Behaves badly"));
    const document = await w.scanned("ann", "huge");
    await w.done("ann", askDeeperCheck, { document, file: null, tools: [box.tool] });
    await w.pass(HOUR);
    const hold = await holdOn(w, "ann", document);
    value(await release(w, "ann", hold));
    value(await release(w, "bo", hold));
    assert.equal(await w.why(document), "too_large");
  },

  // canon:m3nb22 — A count is a disclosure
  "the standing holds are listed longest placed first, with nothing said of those the caller may not see": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const list = (who: CallerName, after: string | null, limit: number) => w.done(who, standingHolds, { after, limit });
    w.scanner.say("clamav", "*", foundAs("Win.Test"));
    const documents: string[] = [];
    for (const [at, limitedTo] of [null, [TIPS], null, [DUES]].entries()) {
      documents.push(await w.scanned("ann", `bad ${at}`, { limitedTo }));
      w.clock.advance(MINUTE);
    }
    const all = await list("ann", null, 10);
    assert.deepEqual(
      all.items.map(({ document }) => document),
      documents,
    );
    assert.equal(all.next, null);
    const first = await list("bo", null, 1);
    assert.deepEqual(
      first.items.map(({ document }) => document),
      [documents[0]],
    );
    const rest = await list("bo", first.next, 5);
    assert.deepEqual(
      rest.items.map(({ document }) => document),
      [documents[1], documents[2]],
    );
    assert.equal(rest.next, null);
    const cy = await w.ask("cy", standingHolds, { after: all.items[1]?.hold ?? "", limit: 5 });
    refusedWith(cy, "accepted");
    refusedWith(await w.ask("cy", standingHolds, { after: "none", limit: 5 }), "position_malformed");
    // One released between two pages is still a place to go on from.
    const [oldest] = all.items;
    value(await release(w, "ann", oldest as ScanHold));
    value(await release(w, "bo", oldest as ScanHold));
    assert.deepEqual(
      (await list("bo", oldest?.hold ?? "", 5)).items.map(({ document }) => document),
      [documents[1], documents[2]],
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:m3nb22 — A count is a disclosure
  "a finding is carried to another document of the same bytes only where its every reader may see the first": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tool = w.tools.set("metadefender-core");
    const kept = await w.scanned("ann", "shared bytes", { limitedTo: [TIPS] });
    const theirs = await w.scanned("cy", "shared bytes", { limitedTo: [DUES] });
    const open = await w.scanned("cy", "shared bytes");
    // Only the check asked for finds it, so each document's own weekly scan is clean.
    w.scanner.say("metadefender-core", "shared bytes", foundAs("Trojan"));
    await w.done("ann", askDeeperCheck, { document: kept, file: null, tools: [tool.tool] });
    await w.settle();
    assert.equal(await w.why(kept), "scan_hold");
    assert.equal(await w.why(open), null);
    const notes = async (who: CallerName, document: Id<string>) =>
      (await w.done(who, verdictNotes, { document, file: null, after: null, limit: 50 })).items;
    assert.ok((await notes("cy", open)).every(({ result }) => result !== "found"));

    // Shared with their project, it is seen by every reader of the one limited to that.
    assert.equal(await w.why(theirs), null);
    const shared = { documents: [kept], projects: [DUES], reason: "it bears on theirs" };
    assert.equal((await w.done("ann", shareWithProjects, shared))[0]?.outcome.ok, true);
    await w.pass(HOUR);
    assert.deepEqual([await w.why(theirs), await w.why(open)], ["scan_hold", null]);

    // Opened to the team, it is seen by every reader of the other, and what was found reaches that one at once.
    const [opened] = await w.done("ann", openToTeam, { documents: [kept], reason: "it may be shared" });
    value(opened?.outcome as { readonly ok: true; readonly value: unknown });
    await w.pass(HOUR);
    assert.equal(await w.why(open), "scan_hold");
    const [carried] = await notes("cy", open);
    assert.deepEqual([carried?.result, carried?.carriedFrom, carried?.deeperCheck], ["found", kept, null]);
    assert.ok(
      useChangesAfter(w.safety, null, 50).changes.some(({ document, use }) => document === open && use === "withdrawn"),
    );
    // Each hold is released by itself.
    const hold = await holdOn(w, "ann", kept);
    value(await release(w, "ann", hold));
    value(await release(w, "bo", hold));
    assert.equal(await w.why(kept), null);
    assert.equal(await w.why(open), "scan_hold");
    await w.pass(HOUR);
    assert.equal((await holdsOf(w, "cy", open)).length, 1);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "one that arrives after a finding is told of it at once, and names the first only to who may see that": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tool = w.tools.set("metadefender-core");
    const first = await w.scanned("ann", "shared bytes", { limitedTo: [TIPS, DUES] });
    w.scanner.say("metadefender-core", "shared bytes", foundAs("Trojan"));
    await w.done("ann", askDeeperCheck, { document: first, file: null, tools: [tool.tool] });
    await w.settle();
    const later = await w.scanned("dee", "shared bytes", { limitedTo: [TIPS] });
    assert.notEqual(later, first);
    assert.equal(await w.why(later, "bo"), "scan_hold");
    const [note] = (
      await w.done("bo", verdictNotes, { document: later, file: null, after: null, limit: 50 })
    ).items.filter(({ result }) => result === "found");
    assert.equal(note?.carriedFrom, first);
  },
});
