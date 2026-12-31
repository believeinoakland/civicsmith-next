// The tool, for one press of it, between a page and a team's window.
import assert from "node:assert/strict";
import test from "node:test";
import {
  ALWAYS_TAKEN,
  GIVING_COSTS,
  type GivingStopped,
  NEVER_TAKEN,
  PIECE_BYTES,
  STATED_LIMITS,
  type TeamFound,
  type TeamKept,
  type TeamOrigin,
  TOOL_PROTOCOLS,
  WAIT_LIMITS,
} from "../contract.ts";
import { AT, joined, KEPT, Loading, OFFERED, Press, SOURCE, settle, TEAM } from "./hosts.ts";

const HERE = { civicsmith: "here" };
const READY = { civicsmith: "ready", protocol: 1 };
const next = (index: number) => ({ civicsmith: "next", index });
const OTHER: TeamKept = { origin: "https://other.example" as TeamOrigin, name: "Other", kept: AT };
const words = (press: Press): readonly unknown[] => press.said.map(({ civicsmith }) => civicsmith);

// ---- looking ----

// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
test("before the member acts they are shown what is taken, left and paid, and nothing has been taken", async () => {
  for (const file of [false, true]) {
    const press = new Press();
    press.stored = [KEPT];
    const mediaType = file ? "application/pdf" : "text/html";
    press.page.seen = { ...press.page.seen, file, mediaType, title: " A\u202E  report " };
    await press.tool.look();
    await press.tool.look();
    const copy = file ? "as_sent" : "as_shown";
    assert.deepEqual(press.views, [
      { at: "looking" },
      {
        at: "before",
        before: {
          address: SOURCE,
          title: "A report",
          mediaType,
          copy,
          takes: ALWAYS_TAKEN[copy],
          leaves: NEVER_TAKEN[copy],
          costs: GIVING_COSTS[copy],
          largest: 104_857_600,
          teams: [KEPT],
          chosen: TEAM,
        },
        found: null,
      },
    ]);
    assert.deepEqual([press.page.orders, press.opened], [[], []]);
  }
});

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
test("a page of a site that offers only http can be given, its unprotected connection told among the costs", async () => {
  const press = new Press();
  press.page.seen = { ...press.page.seen, address: "http://records.example.org/" };
  await press.tool.look();
  assert.equal(press.view.at === "before" && press.view.before.costs.at(-1), "connection_unprotected");
});

test("why a page cannot be given is told before the member acts", async () => {
  const at = (address: string) => (press: Press) => {
    press.page.seen = { ...press.page.seen, address };
  };
  const cases: readonly (readonly [string, (press: Press) => void])[] = [
    ["closed_to_tools", (press) => (press.page.closed = "closed_to_tools")],
    ["no_web_address", at("file:///home/me/notes.html")],
    ["no_web_address", at("about:blank")],
    ["address_too_long", at(`https://records.example.org/${"a".repeat(STATED_LIMITS.address)}`)],
    ["address_not_public", at("https://192.168.0.1/")],
    ["address_not_public", at("https://intranet/")],
    ["address_malformed", at("https://records.example.org/a\\b")],
    ["teams_own_page", at(`${TEAM}/documents`)],
  ];
  for (const [why, set] of cases) {
    const press = new Press();
    press.stored = [KEPT];
    set(press);
    await press.tool.look();
    assert.deepEqual(press.view, { at: "cannot", why, found: null });
    press.tool.give(TEAM);
    assert.deepEqual([press.page.orders, press.opened], [[], []]);
  }
  const private_ = new Press({ privateWindow: true });
  private_.page.closed = "page_gone";
  await private_.tool.look();
  assert.deepEqual(private_.view, { at: "cannot", why: "private_window", found: null });
});

test("a tab that is gone, answers nothing or answers nonsense at the first look is told as gone", async () => {
  for (const set of [
    (press: Press) => void (press.page.closed = "page_gone"),
    (press: Press) => void (press.page.still = true),
    (press: Press) => void (press.page.seen = null as never),
  ]) {
    const press = new Press();
    set(press);
    const looking = press.tool.look();
    await settle();
    await press.hours.pass(WAIT_LIMITS.answer);
    await looking;
    assert.deepEqual(press.view, { at: "stopped", why: "page_gone", savable: false });
  }
});

// ---- the teams kept ----

const found = ({ view }: Press): TeamFound | null => ("found" in view ? view.found : null);

test("whatever the device's storage holds that is no team is passed over", async () => {
  for (const stored of [null, 7, "teams", { 0: KEPT }, [null, [], {}, "x"]]) {
    const press = new Press();
    press.stored = stored;
    await press.tool.look();
    assert.ok(press.view.at === "before" && press.view.before.teams.length === 0 && press.view.before.chosen === null);
  }
  const press = new Press();
  press.stored = [
    { ...KEPT, origin: "http://team.example" },
    { ...KEPT, origin: `${TEAM}/path` },
    { ...KEPT, name: "a\u202Eb" },
    { ...KEPT, name: "a".repeat(STATED_LIMITS.teamName + 1) },
    { ...KEPT, kept: "long ago" },
    { ...KEPT, more: 1 },
    { ...KEPT, name: "The same again" },
  ];
  await press.tool.look();
  assert.deepEqual(press.view.at === "before" && press.view.before.teams, [KEPT]);
});

test("with several teams none is chosen beforehand, and one whose own page this is is not offered", async () => {
  const press = new Press();
  press.stored = [KEPT, OTHER];
  press.page.seen = { ...press.page.seen, address: `${TEAM}/documents` };
  await press.tool.look();
  assert.ok(press.view.at === "before");
  assert.deepEqual([press.view.before.teams, press.view.before.chosen], [[OTHER], null]);
});

test("a page that says it is a team's may be kept by a press of its own, and forgotten", async () => {
  const press = new Press();
  press.page.seen = { ...press.page.seen, address: `${TEAM}/`, teamName: " The\n team " };
  await press.tool.look();
  // It can be given all the same, so no site keeps itself from being given by carrying the mark.
  assert.ok(["before"].includes(press.view.at));
  assert.deepEqual(found(press), { origin: TEAM, name: "The team", kept: false, others: [], alike: [] });
  assert.equal(press.stored, null);
  assert.deepEqual(await press.tool.keepTeam(), { ok: true, value: true });
  assert.deepEqual(press.stored, [KEPT]);
  assert.deepEqual(
    [press.view.at === "cannot" && press.view.why, found(press)],
    ["teams_own_page", { origin: TEAM, name: "The team", kept: true, others: [], alike: [] }],
  );
  assert.deepEqual(await press.tool.keepTeam(), { ok: false, code: "no_team_to_keep" });
  assert.deepEqual(await press.tool.forgetTeam(TEAM), { ok: true, value: true });
  assert.deepEqual(await press.tool.forgetTeam(TEAM), { ok: true, value: true });
  assert.deepEqual(press.stored, []);
  assert.deepEqual([press.view.at, found(press)?.kept], ["before", false]);
});

test("no team is found where the page names none, or is not over https", async () => {
  for (const seen of [
    { address: `${TEAM}/`, teamName: "\u200F \n" },
    { address: "http://team.example/", teamName: "The team" },
  ]) {
    const press = new Press();
    press.page.seen = { ...press.page.seen, ...seen };
    await press.tool.look();
    assert.equal(press.view.at === "before" && press.view.found, null);
    assert.deepEqual(await press.tool.keepTeam(), { ok: false, code: "no_team_to_keep" });
  }
});

test("a name that differs only in case, width, space or what shows nothing is told as alike", async () => {
  const named = (name: string, at: number): TeamKept => ({
    ...OTHER,
    name,
    origin: `https://t${at}.example` as TeamOrigin,
  });
  const press = new Press();
  press.stored = ["the team", "ＴＨＥ ＴＥＡＭ", "Theteam", "The\u200B te\u2060am", "The teams"].map(named);
  press.page.seen = { ...press.page.seen, address: `${TEAM}/`, teamName: "The team" };
  await press.tool.look();
  assert.ok(press.view.at === "before" && press.view.found !== null);
  assert.equal(press.view.found.others.length, 5);
  assert.deepEqual(press.view.found.alike, [
    "https://t0.example",
    "https://t1.example",
    "https://t2.example",
    "https://t3.example",
  ]);
});

test("a list that could not be written stays as it was, and says so", async () => {
  const press = new Press();
  press.stored = [OTHER];
  press.writes = false;
  press.page.seen = { ...press.page.seen, address: `${TEAM}/`, teamName: "The team" };
  await press.tool.look();
  assert.deepEqual(await press.tool.keepTeam(), { ok: false, code: "teams_not_written" });
  assert.deepEqual(await press.tool.forgetTeam(OTHER.origin), { ok: false, code: "teams_not_written" });
  assert.deepEqual(press.stored, [OTHER]);
  assert.deepEqual(press.view.at === "before" && press.view.before.teams, [OTHER]);
});

test("a team that another page of the tool kept meanwhile is not lost", async () => {
  const press = new Press();
  press.page.seen = { ...press.page.seen, address: `${TEAM}/`, teamName: "The team" };
  await press.tool.look();
  press.stored = [OTHER];
  await press.tool.keepTeam();
  assert.deepEqual(press.stored, [OTHER, KEPT]);
});

// ---- giving ----

// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
test("a page is given to the team's own page, piece by piece, and the tool lets its copy go once that page has it", async () => {
  const press = new Press();
  press.page.bytes = new Uint8Array(PIECE_BYTES + 3).fill(5);
  const loading = new Loading({}, press.hours);
  joined(press, loading);
  await press.give();
  assert.deepEqual(press.opened, [`${TEAM}/give`]);
  await press.fromTeam(HERE);
  await settle();
  assert.ok(loading.view.at === "received");
  const { bytes, ...offered } = OFFERED;
  assert.deepEqual(loading.view.copy.offered, { ...offered, bytes: PIECE_BYTES + 3 });
  assert.deepEqual(new Uint8Array(loading.view.copy.bytes), press.page.bytes);
  assert.deepEqual(press.view, { at: "given", team: TEAM, left: OFFERED.left });
  assert.equal(press.page.held, false);
  assert.equal(press.hours.waiting, 0);
  // It is spent: another copy takes another press.
  press.tool.give(TEAM);
  assert.equal(press.opened.length, 1);
  assert.deepEqual(await press.tool.saveCopy(), { ok: false, code: "no_copy" });
});

test("giving does nothing before the page is shown, nor to a team that is not kept, and is spent by one call", async () => {
  const press = new Press();
  press.stored = [KEPT];
  press.tool.give(TEAM);
  await press.tool.look();
  press.tool.give(OTHER.origin);
  assert.deepEqual(press.opened, []);
  press.tool.give(TEAM);
  press.tool.give(TEAM);
  await settle();
  assert.deepEqual([press.opened.length, press.page.orders.length], [1, 1]);
  assert.deepEqual(press.page.orders[0], {
    mark: "07".repeat(16),
    address: SOURCE,
    largest: 104_857_600,
    takenAt: AT,
    tool: "1.0",
    keepFor: WAIT_LIMITS.unused,
  });
});

test("nothing is offered before the page is ready, and what other windows and origins say is passed over", async () => {
  const press = new Press();
  await press.give();
  for (const says of [READY, next(0), { civicsmith: "have_it" }, { civicsmith: "refused", why: "tool_too_old" }])
    await press.fromTeam(says);
  assert.deepEqual(press.said, []);
  await press.fromTeam(HERE, "https://evil.example");
  await press.fromTeam({ civicsmith: "nonsense" });
  assert.deepEqual(press.said, []);
  await press.fromTeam(HERE);
  assert.deepEqual(press.said, [{ civicsmith: "hello", protocols: TOOL_PROTOCOLS, tool: "1.0" }]);
  await press.fromTeam(next(0));
  await press.fromTeam({ civicsmith: "sign_in" });
  assert.deepEqual(press.view, { at: "waiting", team: TEAM, for: "sign_in" });
  await press.fromTeam(READY);
  assert.deepEqual(words(press), ["hello", "offer"]);
  await press.fromTeam(next(1));
  await press.fromTeam({ civicsmith: "have_it" });
  assert.deepEqual(words(press), ["hello", "offer"]);
  assert.deepEqual(press.view, { at: "giving", team: TEAM, passed: 0, bytes: 10 });
});

test("a page that is ready first is offered the copy once it is made", async () => {
  const press = new Press();
  let made = (_: unknown): void => {};
  press.page.ready = new Promise((resolve) => {
    made = resolve;
  });
  await press.give();
  await press.fromTeam(HERE);
  await press.fromTeam(READY);
  assert.deepEqual(press.view, { at: "giving", team: TEAM, passed: 0, bytes: null });
  await press.hours.pass(WAIT_LIMITS.answer * 2);
  assert.deepEqual(words(press), ["hello"]);
  made(null);
  await settle();
  assert.deepEqual(words(press), ["hello", "offer"]);
});

test("each loading of the team's page begins again with the same copy, until one has it whole", async () => {
  const press = new Press();
  await press.give();
  const first = new Loading({ signedIn: false }, press.hours);
  joined(press, first);
  await press.fromTeam(HERE);
  await settle();
  assert.equal(press.view.at === "waiting" && press.view.for, "sign_in");
  // Signing in loads it again; and it is loaded once more in the middle of the copy.
  await press.fromTeam(HERE);
  await press.fromTeam(READY);
  await press.fromTeam(next(0));
  const last = new Loading({}, press.hours);
  joined(press, last);
  await settle();
  assert.equal(last.view.at === "received" && last.view.copy.bytes.length, 10);
  assert.equal(press.view.at, "given");
});

test("a team's page has the whole copy only once each piece was passed", async () => {
  const press = new Press();
  press.page.bytes = new Uint8Array(2 * PIECE_BYTES + 3);
  await press.give();
  for (const says of [HERE, READY, next(2), next(2), { civicsmith: "have_it" }]) await press.fromTeam(says);
  assert.deepEqual(press.view, { at: "giving", team: TEAM, passed: 3, bytes: 2 * PIECE_BYTES + 3 });
  assert.equal(press.page.held, true);
  for (const says of [next(0), next(1), { civicsmith: "have_it" }]) await press.fromTeam(says);
  assert.equal(press.view.at, "given");
});

test("a file is offered under a name fit for one, with the ending of its type", async () => {
  const cases = [
    ["https://a.example/files/Minutes%202026.pdf?x=1", "", "application/pdf", "Minutes 2026.pdf"],
    ["https://a.example/files/..%2F..%2F.hidden", "", "application/pdf", "hidden.pdf"],
    ["https://a.example/", "", "application/pdf", "a.example.pdf"],
    ["https://a.example/get.aspx", "", "application/x-unknown", "get.aspx"],
    ["https://a.example/%E0%A4%A.txt", "", "text/plain", "%E0%A4%A.txt"],
    ["https://a.example/x", 'Budget: 2026/27 "draft"', "text/html", "Budget- 2026-27 -draft-.html"],
    ["https://a.example/x", "\u202Elmth.exe", "text/html", "lmth.exe.html"],
    ["https://a.example/x", "a".repeat(900), "text/html", `${"a".repeat(195)}.html`],
  ] as const;
  for (const [address, title, mediaType, name] of cases) {
    const press = new Press();
    press.page.seen = { address, title, mediaType, file: mediaType !== "text/html", teamName: null };
    press.page.left = [];
    const loading = new Loading({}, press.hours);
    joined(press, loading);
    await press.give();
    await press.fromTeam(HERE);
    await settle();
    assert.equal(loading.view.at === "received" && loading.view.copy.offered.name, name);
  }
});

// ---- endings ----

const stopped = (why: GivingStopped, savable: boolean) => ({ at: "stopped", why, savable });
/** A press whose copy is made and offered. */
async function offered(): Promise<Press> {
  const press = new Press();
  await press.give();
  await press.fromTeam(HERE);
  await press.fromTeam(READY);
  return press;
}

test("a window the browser does not open ends it with nothing made", async () => {
  const press = new Press();
  press.opens = false;
  await press.give();
  assert.deepEqual(press.view, stopped("window_blocked", false));
  assert.deepEqual(press.page.orders, []);
});

test("a copy that cannot be made ends it, and the team's page is told", async () => {
  for (const code of ["page_changed", "copy_too_large", "file_not_read"] as const) {
    const press = new Press();
    press.page.taking = { ok: false, code };
    await press.give();
    assert.deepEqual([press.view, words(press)], [stopped(code, false), ["stopped"]]);
    assert.equal(press.hours.waiting, 0);
  }
  const gone = new Press();
  gone.page.taking = "nonsense";
  await gone.give();
  assert.deepEqual(gone.view, stopped("page_gone", false));
});

test("a copy that takes too long is let go", async () => {
  const press = new Press();
  press.page.ready = new Promise(() => {});
  await press.give();
  await press.fromTeam(HERE);
  await press.fromTeam(READY);
  await press.hours.pass(WAIT_LIMITS.copy);
  assert.deepEqual([press.view, press.page.held], [stopped("copy_too_slow", false), false]);
});

test("a page that moved on, or a tab closed, while the copy is passed ends it", async () => {
  const moved = await offered();
  moved.page.held = false;
  await moved.fromTeam(next(0));
  assert.deepEqual([moved.view, words(moved).at(-1)], [stopped("page_changed", false), "stopped"]);
  const closed = await offered();
  closed.page.closed = "page_gone";
  await closed.fromTeam(next(0));
  assert.deepEqual(closed.view, stopped("page_gone", false));
});

test("a team's page that falls silent at any stage where it owes an answer ends it", async () => {
  const silent = async (press: Press): Promise<void> => {
    await press.hours.pass(WAIT_LIMITS.answer - 1);
    assert.notEqual(press.view.at, "stopped");
    await press.hours.pass(1);
    assert.deepEqual([press.view, words(press).at(-1)], [stopped("team_silent", true), "stopped"]);
  };
  const opened = new Press();
  await opened.give();
  await silent(opened);
  const greeted = new Press();
  await greeted.give();
  await greeted.fromTeam(HERE);
  await silent(greeted);
  await silent(await offered());
  const passing = await offered();
  await passing.fromTeam(next(0));
  await silent(passing);
});

test("signing in is waited for half an hour in all, however often the page loads", async () => {
  const press = new Press();
  await press.give();
  await press.fromTeam(HERE);
  await press.fromTeam({ civicsmith: "sign_in" });
  await press.hours.pass(WAIT_LIMITS.sign_in - 1_000);
  await press.fromTeam(HERE);
  await press.fromTeam({ civicsmith: "sign_in" });
  assert.equal(press.view.at, "waiting");
  await press.hours.pass(1_000);
  assert.deepEqual(press.view, stopped("not_signed_in", true));
});

test("a team's page that is closed, refuses or stops ends it, and is told nothing more", async () => {
  const closed = await offered();
  closed.windowClosed = true;
  await closed.hours.pass(WAIT_LIMITS.answer);
  assert.deepEqual([closed.view, words(closed)], [stopped("window_gone", true), ["hello", "offer"]]);
  for (const why of ["tool_too_old", "no_shared_protocol", "address_not_taken"] as const) {
    const press = await offered();
    await press.fromTeam({ civicsmith: "refused", why });
    assert.deepEqual([press.view, words(press)], [stopped(why, true), ["hello", "offer"]]);
  }
  const press = await offered();
  await press.fromTeam({ civicsmith: "stopped" });
  assert.deepEqual([press.view, words(press)], [stopped("team_stopped", true), ["hello", "offer"]]);
  const newer = new Press();
  await newer.give();
  await newer.fromTeam(HERE);
  await newer.fromTeam({ civicsmith: "ready", protocol: 99 });
  assert.deepEqual(newer.view, stopped("no_shared_protocol", true));
});

test("the member's stop, or the closing of the tool's page, lets the copy go and tells the team's page", async () => {
  for (const act of [(press: Press) => press.tool.stop(), (press: Press) => press.closing()]) {
    const press = await offered();
    act(press);
    await settle();
    assert.deepEqual(
      [press.view, words(press).at(-1), press.page.held],
      [stopped("you_stopped", false), "stopped", false],
    );
    assert.equal(press.hours.waiting, 0);
  }
  const making = new Press();
  let made = (_: unknown): void => {};
  making.page.ready = new Promise((resolve) => {
    made = resolve;
  });
  await making.give();
  making.tool.stop();
  made(null);
  await settle();
  assert.deepEqual([making.view, making.page.held], [stopped("you_stopped", false), false]);
});

test("a copy whose unused hour ends while it is given is gone, and is told so", async () => {
  const press = new Press();
  await press.give();
  for (let time = 0; time < 2; time++) {
    for (const says of [HERE, { civicsmith: "sign_in" }]) await press.fromTeam(says);
    await press.hours.pass(WAIT_LIMITS.sign_in - 1_000);
    await press.fromTeam(READY);
  }
  for (const says of [HERE, { civicsmith: "sign_in" }]) await press.fromTeam(says);
  await press.hours.pass(2_000);
  assert.deepEqual([press.view, press.page.held], [stopped("not_signed_in", false), false]);
  assert.deepEqual(await press.tool.saveCopy(), { ok: false, code: "no_copy" });
  assert.equal(press.hours.waiting, 0);
});

test("a host that fails at any act of its own ends nothing but that act", async () => {
  const fails = (): never => {
    throw new Error("no");
  };
  const refuses = async (): Promise<never> => fails();
  const unread = new Press({ kept: refuses });
  await unread.tool.look();
  assert.deepEqual(unread.view.at === "before" && unread.view.before.teams, []);

  // Teams that can't be read are not written over by the one now kept.
  const unlisted = new Press({ kept: refuses });
  unlisted.stored = [OTHER];
  unlisted.page.seen = { ...unlisted.page.seen, address: `${TEAM}/`, teamName: "The team" };
  await unlisted.tool.look();
  assert.deepEqual(await unlisted.tool.keepTeam(), { ok: false, code: "teams_not_written" });
  assert.deepEqual(unlisted.stored, [OTHER]);

  const unkept = new Press({ keep: refuses });
  unkept.page.seen = { ...unkept.page.seen, address: `${TEAM}/`, teamName: "The team" };
  await unkept.tool.look();
  assert.deepEqual(await unkept.tool.keepTeam(), { ok: false, code: "teams_not_written" });

  const unsaved = new Press({ save: refuses });
  await unsaved.give();
  await unsaved.hours.pass(WAIT_LIMITS.answer);
  assert.deepEqual(await unsaved.tool.saveCopy(), { ok: false, code: "copy_not_written" });
  assert.deepEqual(unsaved.view, stopped("team_silent", true));

  // A window that can't be spoken to is heard no more of; one that can't be asked is as good as closed.
  const unsaid = new Press({ open: () => ({ say: fails, closed: () => false }) });
  await unsaid.give();
  await unsaid.fromTeam(HERE);
  await unsaid.hours.pass(WAIT_LIMITS.answer);
  assert.deepEqual(unsaid.view, stopped("team_silent", true));
  const unasked = new Press({ open: () => ({ say: () => {}, closed: fails }) });
  await unasked.give();
  await unasked.hours.pass(WAIT_LIMITS.answer);
  assert.deepEqual(unasked.view, stopped("window_gone", true));
});

// ---- saving ----

test("a copy that was made and not passed on can be saved to the device, once", async () => {
  const press = new Press();
  press.page.bytes = new Uint8Array(PIECE_BYTES + 1).fill(4);
  await press.give();
  assert.deepEqual(await press.tool.saveCopy(), { ok: false, code: "no_copy" });
  await press.hours.pass(WAIT_LIMITS.answer);
  press.saves = false;
  assert.deepEqual(await press.tool.saveCopy(), { ok: false, code: "copy_not_written" });
  assert.deepEqual(press.view, stopped("team_silent", true));
  press.saves = true;
  assert.deepEqual(await Promise.all([press.tool.saveCopy(), press.tool.saveCopy()]), [
    { ok: true, value: true },
    { ok: true, value: true },
  ]);
  assert.equal(press.saved.length, 1);
  assert.equal(press.saved[0]?.name, "A report.html");
  assert.deepEqual(new Uint8Array(press.saved[0]?.bytes ?? []), press.page.bytes);
  assert.deepEqual([press.view, press.page.held], [stopped("team_silent", false), false]);
  assert.deepEqual(await press.tool.saveCopy(), { ok: false, code: "no_copy" });
});

test("a copy left unsaved goes by the member's stop, after an hour unused, or with its page", async () => {
  const silent = async (): Promise<Press> => {
    const press = await offered();
    await press.hours.pass(WAIT_LIMITS.answer);
    assert.deepEqual(press.view, stopped("team_silent", true));
    return press;
  };
  const dropped = await silent();
  dropped.tool.stop();
  const unused = await silent();
  await unused.hours.pass(WAIT_LIMITS.unused);
  const moved = await silent();
  moved.page.held = false;
  assert.deepEqual(await moved.tool.saveCopy(), { ok: false, code: "no_copy" });
  for (const press of [dropped, unused, moved]) {
    assert.deepEqual([press.view, press.page.held], [stopped("team_silent", false), false]);
    assert.equal(press.hours.waiting, 0);
  }
});
