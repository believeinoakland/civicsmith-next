// Watching a publisher's docket: what it says that is taken for the publisher's, what that moves, and that not reading
// it is never told as nothing having changed.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { publicDataPath } from "@civicsmith/slice-public-read";
import { pauseFetching } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  type CasesEnv,
  caseOf,
  DAY,
  HOUR,
  newKey,
  type Packed,
  Publisher,
  pack,
  type World,
  world,
} from "./support.ts";

async function brought(w: World): Promise<{ theirs: Publisher; first: Packed; at: C.ImportedRef }> {
  const theirs = await Publisher.at(w);
  const first = await pack(caseOf(), theirs.key);
  theirs.publish(first);
  return { theirs, first, at: w.editionIn(await w.bring(theirs.casePage())) };
}
const watch = (w: World, at: C.ImportedRef, who: "ann" | "bo" | "cy" = "bo", publisher: string | null = null) =>
  w.done(who, C.watchDocket, { imported: at.imported, publisher });
const seen = async (w: World, at: C.ImportedRef) =>
  w.done("cy", C.docketSeen, { imported: at.imported, after: null, limit: 200 });
const read = (w: World, at: C.ImportedRef) => w.done("cy", C.readDocketNow, { imported: at.imported });
const WITHDRAWAL = { kind: "withdrawal", reason: "We misread the minutes." };
const newEdition = (newer: number) => ({ kind: "new_edition", newer, whatChanged: ["We corrected the date."] });
const response = {
  kind: "response",
  from: { who: "subject", name: "Port of Oakland" },
  received: "2026-12-19",
  captured: {
    sha256: sha256("a reply"),
    sealed: false,
    copy: null,
    origin: "a letter",
    grade: null,
    archived: null,
    carried: true,
  },
};

export const Cases = casesObject({
  // canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
  // canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
  // canon:3f6drk — A docket entry never makes anything evidence
  "a watched docket is read once a day, and a withdrawal reaches what rests on it": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await theirs.place(response);
    assert.equal(await w.refused("ann", C.stopWatching, { imported: at.imported }), "not_watching");
    assert.deepEqual(await w.done("ann", C.docketWatch, { imported: at.imported }), { watch: null });
    const set = await watch(w, at);
    assert.deepEqual(
      [set.publisher, set.givenBy, set.behind.member, set.runs, set.last, set.paused],
      ["https://harbor.example.org/", "member", "bo", true, null, null],
    );
    await w.settle();
    const { last } = (await w.done("ann", C.docketWatch, { imported: at.imported })).watch ?? {};
    assert.ok(last?.outcome === "read" && last.newEntries === 1);
    // What was there already is told together, to who set the watch alone.
    assert.deepEqual(await w.said("bo"), [["docket_entry", "entries_there_already"]]);
    assert.deepEqual((await w.said("cy")).length, 0);
    await w.accepts(at);
    const [held] = await w.findings(at);
    const question = await w.question();
    await w.rest(question, held?.ref ?? assert.fail());

    const asked = () => w.asked.filter((address) => address.includes("/docket")).length;
    const before = asked();
    await theirs.place(WITHDRAWAL);
    await w.pass(HOUR);
    assert.equal(asked(), before);
    await w.pass(DAY);
    assert.equal(asked(), before + 1);
    const { items } = await seen(w, at);
    assert.deepEqual(
      items.map((one) => [one.entry, one.kind, one.is, one.key]),
      [
        [1, "response", "verified", "of_an_edition"],
        [2, "withdrawal", "verified", "of_an_edition"],
      ],
    );
    const { publisher } = await w.shown(at);
    assert.deepEqual([publisher.withdrawn?.editions, publisher.withdrawn?.reason], [1, "We misread the minutes."]);
    assert.ok(publisher.readAt !== null);
    assert.ok((await w.said("bo")).some(([, code]) => code === "entry_withdrawal"));
    assert.ok((await w.said("ann")).some(([, code]) => code === "withdrawn_by_publisher"));
    const moves = w.changes().filter(({ happened }) => happened === "publisher_moved");
    assert.deepEqual(
      moves.map(({ at: of, findings }) => [of.edition, findings]),
      [[1, null]],
    );
    // An acceptance is raised, and ended by nobody but a member.
    assert.equal((await w.findings(at))[0]?.acceptance?.stands.is, "in_force");
    assert.equal((await w.findings(at))[0]?.acceptance?.raised[0]?.happened, "withdrawn");

    assert.deepEqual(await w.done("bo", C.stopWatching, { imported: at.imported }), { watch: null });
    await w.pass(3 * DAY);
    assert.equal(asked(), before + 1);
    const { items: kept } = await seen(w, at);
    assert.equal(kept.length, 2);
  },

  // canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
  // canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
  "an entry that is not the publisher's is told as refused, and moves nothing": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await w.accepts(at);
    const forger = await newKey();
    // Signed by a key nobody lists, which is said and hides nothing.
    await theirs.place(response, { key: forger });
    // By a key that is not the one it is listed under.
    const forged = await theirs.place(WITHDRAWAL, { key: forger });
    Object.assign(forged, { key: theirs.key.key });
    await theirs.place(WITHDRAWAL, { previous: sha256("another entry") });
    await theirs.place(WITHDRAWAL, { team: "somebody-else" });
    theirs.refresh();
    const done = await read(w, at);
    assert.ok(done.outcome === "read" && done.newEntries === 4);
    const { items } = await seen(w, at);
    assert.deepEqual(
      items.map((one) => [one.entry, one.key, one.is, one.is === "refused" ? one.why : null]),
      [
        [1, "not_listed", "verified", null],
        [2, "of_an_edition", "refused", "signature_fails"],
        [3, "of_an_edition", "refused", "chain_breaks"],
        [4, "of_an_edition", "refused", "entry_other"],
      ],
    );
    assert.equal((await w.shown(at)).publisher.withdrawn, null);
    assert.deepEqual((await w.findings(at))[0]?.acceptance?.raised, []);
  },

  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  "a new edition taken back is raised no longer, and a withdrawal is never taken back": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await w.accepts(at);
    await theirs.place(newEdition(2));
    await read(w, at);
    const raised = async () => (await w.findings(at))[0]?.acceptance?.raised.map((move) => move.happened);
    assert.deepEqual(await raised(), ["new_edition"]);
    const { newer } = (await w.shown(at)).publisher;
    assert.deepEqual(
      [newer?.edition, newer?.held, newer?.whatChanged, newer?.entry],
      [2, false, ["We corrected the date."], 1],
    );
    await theirs.place({ kind: "take_back", entry: 1, reason: "It was a mistake." });
    await theirs.place(WITHDRAWAL, { edition: { through: 1 } });
    await theirs.place({ kind: "take_back", entry: 3, reason: "We changed our mind." });
    await theirs.place({ kind: "take_back", entry: 9, reason: "There is none." });
    await read(w, at);
    const { items } = await seen(w, at);
    assert.deepEqual(
      items.map((one) => [one.takenBack, one.is === "refused" ? one.why : one.is]),
      [
        [2, "verified"],
        [null, "verified"],
        [null, "verified"],
        [null, "takes_back_nothing"],
        [null, "takes_back_nothing"],
      ],
    );
    assert.deepEqual(await raised(), ["withdrawn"]);
    const standing = (await w.shown(at)).publisher;
    assert.deepEqual([standing.newer, standing.withdrawn?.editions], [null, { through: 1 }]);
    const told = w.changes().flatMap((one) => (one.happened === "publisher_moved" ? [one.move] : []));
    // The new edition is told again with the entry that took it back.
    assert.deepEqual(
      told.map((move) => [move.happened, move.happened === "new_edition" ? move.takenBack : null]),
      [
        ["new_edition", 2],
        ["new_edition", 2],
        ["withdrawn", null],
      ],
    );
  },

  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  // canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
  "an edition its publisher deleted says so and why, and this team's copy stays": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await w.accepts(at);
    const ground = { is: "court_order", order: { case: "CASE-2026-0b1b2c3d4e5f6a7b", entry: 1 } };
    await theirs.place({ kind: "deletion", ground, reason: "A judge ordered it deleted." });
    await read(w, at);
    const edition = await w.shown(at);
    assert.deepEqual(
      [edition.publisher.deleted?.ground, edition.publisher.deleted?.reason, edition.marks.recreated],
      ["court_order", "A judge ordered it deleted.", 3],
    );
    const item = (await w.items()).find(({ summary }) => summary.code === "deleted_by_publisher");
    assert.equal(item?.summary.values.ground, "court_order");
  },

  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "the copy of an entry its publisher deleted is told of, moves no edition and is never taken back": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await theirs.place(response);
    await watch(w, at);
    await w.settle();
    const ground = { is: "unlawful_to_hold" };
    await theirs.place({ kind: "copy_deletion", entry: 1, ground, reason: "It held a sealed file." });
    await theirs.place({ kind: "take_back", entry: 2, reason: "We changed our mind." });
    await read(w, at);
    const { items } = await seen(w, at);
    assert.deepEqual(
      items.map((one) => [one.kind, one.takenBack, one.is === "refused" ? one.why : one.is]),
      [
        ["response", null, "verified"],
        ["copy_deletion", null, "verified"],
        ["take_back", null, "takes_back_nothing"],
      ],
    );
    assert.ok((await w.said("bo")).some(([, code]) => code === "entry_copy_deletion"));
    assert.equal((await w.shown(at)).publisher.deleted, null);
  },

  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  "a new edition with no entry yet is known by its own signed text": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { theirs, first, at } = await brought(w);
    theirs.publish(await pack(caseOf({}, first.document), theirs.key));
    await read(w, at);
    const { newer, lists } = (await w.shown(at)).publisher;
    assert.deepEqual([newer?.edition, newer?.verifiedBy, newer?.entry, lists], [2, "signed_text", null, "this_text"]);
    // Its entry, once there is one, is the same news.
    await theirs.place(newEdition(2));
    await read(w, at);
    const { newer: now } = (await w.shown(at)).publisher;
    assert.deepEqual([now?.verifiedBy, now?.entry], ["signed_text", 1]);
    assert.equal(w.changes().filter(({ happened }) => happened === "publisher_moved").length, 1);
  },

  // canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  "a docket that can't be read, is another page or lost entries is said to be unread, and why": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    theirs.pageOf = 2;
    for (let i = 0; i < 5; i += 1) await theirs.place(response);
    await watch(w, at);
    await w.settle();
    assert.equal((await seen(w, at)).items.length, 5);
    const whole = (await w.done("bo", C.docketWatch, { imported: at.imported })).watch?.lastWhole;
    assert.ok(whole !== null);

    const last = theirs.entries.pop();
    theirs.refresh();
    const shorter = await read(w, at);
    assert.ok(shorter.outcome === "unread" && shorter.why === "entries_gone" && shorter.next !== null);
    assert.equal((await seen(w, at)).items.length, 5);
    theirs.entries.push(last ?? assert.fail());
    theirs.refresh();
    assert.equal((await read(w, at)).outcome, "read");

    theirs.serve("/public/cases/CASE-2026-4k7m2p9qa3xtn6bw/docket?as=data", {
      body: new TextEncoder().encode("<p>Hi"),
    });
    const other = await read(w, at);
    assert.ok(other.outcome === "unread" && other.why === "not_a_public_page");
    w.pages.clear();
    w.hosts.clear();
    const gone = await read(w, at);
    assert.ok(gone.outcome === "unread" && gone.why === "source_failed");
    assert.deepEqual((await seen(w, at)).last, gone);
    const status = async () => (await w.said("bo")).filter(([kind]) => kind === "docket_unread");
    assert.deepEqual(await status(), []);
    await w.pass(3 * DAY);
    assert.deepEqual(await status(), [["docket_unread", "docket_unread"]]);
    assert.deepEqual(
      (await w.said("ann")).filter(([kind]) => kind === "docket_unread"),
      [],
    );
    // An entry of that number with another text stands beside the one read before, refused.
    theirs.entries.pop();
    w.hosts.add(theirs.host);
    await theirs.place({ ...response, received: "2026-12-18" });
    await read(w, at);
    const twice = (await seen(w, at)).items.filter(({ entry }) => entry === 5);
    assert.deepEqual(
      twice.map((one) => (one.is === "refused" ? one.why : one.is)),
      ["verified", "entry_replaced"],
    );
    assert.deepEqual(await status(), []);
  },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "an entry withheld by an order says that alone, and is read once the order has ended": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    const placed = await theirs.place(WITHDRAWAL);
    const { says } = placed;
    const order = { case: "CASE-2026-4k7m2p9qa3xtn6bw", entry: 2 };
    Object.assign(placed, { says: { withheld: order } });
    theirs.refresh();
    await read(w, at);
    const [held] = (await seen(w, at)).items;
    assert.ok(held?.is === "withheld");
    assert.deepEqual([held.by, (await w.shown(at)).publisher.withdrawn], [order, null]);
    Object.assign(placed, { says });
    theirs.refresh();
    await read(w, at);
    assert.equal((await seen(w, at)).items[0]?.is, "verified");
    assert.equal((await w.shown(at)).publisher.withdrawn?.editions, 1);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "a case has one watch, which presents as the first member still here and stops with the last": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    const first = await watch(w, at, "bo");
    const second = await watch(w, at, "cy", theirs.address("/"));
    assert.equal(second.watch, first.watch);
    assert.deepEqual(
      second.setBy.map(({ member }) => member),
      ["bo", "cy"],
    );
    const behind = (member: string) => C.importsStandingBehind(w.importing)(member as never);
    assert.deepEqual(await behind("bo"), []);
    w.here.left.add("bo");
    await w.settle();
    const now = (await w.done("ann", C.docketWatch, { imported: at.imported })).watch;
    assert.deepEqual([now?.behind.member, now?.runs, now?.last?.outcome], ["cy", true, "read"]);
    assert.deepEqual(
      (await behind("cy"))?.map(({ ref }) => ref),
      [first.watch],
    );
    w.here.left.add("cy");
    const asked = w.asked.length;
    await w.pass(3 * DAY);
    assert.equal(w.asked.filter((address, i) => i >= asked && address.includes("/docket")).length, 0);
    assert.equal((await w.done("ann", C.docketWatch, { imported: at.imported })).watch?.why, "member_gone");
    assert.deepEqual((await w.said("ann")).filter(([kind]) => kind === "docket_watch_paused").length, 1);
    await watch(w, at, "ann");
    await w.done("ann", pauseFetching, { reason: "We are moving." });
    const paused = (await w.done("ann", C.docketWatch, { imported: at.imported })).watch;
    assert.deepEqual([paused?.why, paused?.runs, paused?.paused !== null], ["fetching_paused", false, true]);
    // A member reads it all the same, as their own act.
    assert.equal((await w.done("ann", C.readDocketNow, { imported: at.imported })).outcome, "read");
    const acts = (await w.history(at)).filter(({ did }) => did === "watch_set").map(({ by }) => by);
    assert.deepEqual(acts, ["ann", "cy", "bo"]);
  },

  "a watch needs an address that can be asked, and a member who may contribute": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const packed = await pack(
      caseOf({ team: { slug: "harbor-watch", address: "nowhere at all" } as never }),
      await newKey(),
    );
    const at = w.editionIn(await w.send(packed.parts));
    const { imported } = at;
    assert.equal(await w.refused("ann", C.watchDocket, { imported, publisher: null }), "publisher_unknown");
    assert.equal(await w.refused("ann", C.readDocketNow, { imported }), "publisher_unknown");
    assert.equal(await w.refused("ann", C.watchDocket, { imported, publisher: "nowhere" }), "address_malformed");
    assert.equal(await w.refused("ann", C.watchDocket, { imported: "x", publisher: null }), "import_unknown");
    await w.done("ann", C.watchDocket, { imported, publisher: "https://harbor.example.org/" });
    w.here.idle.add("ann");
    assert.equal(await w.refused("ann", C.watchDocket, { imported, publisher: null }), "capability_missing");
    assert.equal(await w.refused("ann", C.readDocketNow, { imported }), "capability_missing");
    // Whoever may do nothing else may still end what is done in their name.
    assert.equal(await w.refused("ann", C.stopWatching, { imported }), "accepted");
  },

  // canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
  // canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
  "an entry refused because one before it was left out is judged again, and moves what it moves": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await w.accepts(at);
    await theirs.place(newEdition(2));
    await theirs.place(WITHDRAWAL);
    await theirs.place({ kind: "take_back", entry: 1, reason: "It was a mistake." });
    // A page that is not the latest, and lacks the first entry.
    const [left] = theirs.entries.splice(0, 1);
    theirs.refresh();
    await read(w, at);
    const judged = async () =>
      (await seen(w, at)).items.map((one) => [one.entry, one.takenBack, one.is === "refused" ? one.why : one.is]);
    assert.deepEqual(await judged(), [
      [2, null, "chain_breaks"],
      [3, null, "takes_back_nothing"],
    ]);
    assert.equal((await w.shown(at)).publisher.withdrawn, null);
    theirs.entries.unshift(left ?? assert.fail());
    theirs.refresh();
    const whole = await read(w, at);
    // Only the one never read before is new.
    assert.ok(whole.outcome === "read" && whole.newEntries === 1);
    assert.deepEqual(await judged(), [
      [1, 3, "verified"],
      [2, null, "verified"],
      [3, null, "verified"],
    ]);
    assert.equal((await w.shown(at)).publisher.withdrawn?.editions, 1);
    assert.deepEqual(
      (await w.findings(at))[0]?.acceptance?.raised.map(({ happened }) => happened),
      ["withdrawn"],
    );
  },

  // canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
  "a newer edition listed whose entry is refused is known by its text, and one that can't be had is said": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, first, at } = await brought(w);
    theirs.publish(await pack(caseOf({}, first.document), theirs.key));
    const forged = await theirs.place(newEdition(2), { key: await newKey() });
    Object.assign(forged, { key: theirs.key.key });
    theirs.refresh();
    for (const address of w.pages.keys()) if (address.startsWith(theirs.casePage(2))) w.pages.delete(address);
    const unread = await read(w, at);
    assert.ok(unread.outcome === "read" && unread.unverified === 2);
    const listed = (await w.shown(at)).publisher;
    assert.deepEqual([listed.newer, listed.unverified, listed.readAt !== null], [null, 2, true]);
    theirs.refresh();
    const now = await read(w, at);
    assert.ok(now.outcome === "read" && now.unverified === null);
    const { newer, unverified } = (await w.shown(at)).publisher;
    assert.deepEqual([newer?.edition, newer?.verifiedBy, newer?.entry, unverified], [2, "signed_text", null, null]);
    // A docket that nobody watches is tried again by nobody, and says so.
    w.pages.clear();
    w.hosts.clear();
    const alone = await read(w, at);
    assert.ok(alone.outcome === "unread" && alone.next === null);
    await watch(w, at);
    const watched = await read(w, at);
    assert.ok(watched.outcome === "unread" && watched.next !== null);
    await w.done("bo", C.stopWatching, { imported: at.imported });
    const { last } = await seen(w, at);
    assert.ok(last?.outcome === "unread" && last.next === null);
  },

  // canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "taking back the entry of a new edition undoes nothing of one its signed text shows here": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, first, at } = await brought(w);
    await w.accepts(at);
    await theirs.place(newEdition(2));
    await read(w, at);
    theirs.publish(await pack(caseOf({}, first.document), theirs.key));
    w.editionIn(await w.bring(theirs.casePage(2)));
    await theirs.place({ kind: "take_back", entry: 1, reason: "It was a mistake." });
    await read(w, at);
    const { newer } = (await w.shown(at)).publisher;
    assert.deepEqual(
      [newer?.edition, newer?.held, newer?.verifiedBy, newer?.entry, newer?.takenBack],
      [2, true, "signed_text", 1, 2],
    );
    assert.deepEqual(
      (await w.findings(at))[0]?.acceptance?.raised.map(({ happened }) => happened),
      ["new_edition"],
    );
  },

  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "a new edition taken back while an order withheld its entry is not raised once the order ends": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await w.accepts(at);
    const placed = await theirs.place(newEdition(2));
    const { says } = placed;
    Object.assign(placed, { says: { withheld: { case: "CASE-2026-4k7m2p9qa3xtn6bw", entry: 2 } } });
    await theirs.place({ kind: "take_back", entry: 1, reason: "It was a mistake." });
    await read(w, at);
    const [held] = (await seen(w, at)).items;
    assert.deepEqual([held?.is, held?.takenBack], ["withheld", 2]);
    Object.assign(placed, { says });
    theirs.refresh();
    await read(w, at);
    const [opened] = (await seen(w, at)).items;
    assert.deepEqual([opened?.is, opened?.takenBack], ["verified", 2]);
    assert.deepEqual((await w.findings(at))[0]?.acceptance?.raised, []);
    assert.equal((await w.shown(at)).publisher.newer, null);
    assert.ok(!w.changes().some(({ happened }) => happened === "publisher_moved"));
  },

  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  "how an entry's key stands is told anew once the team's page answers, or lists it": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    theirs.publish(await pack(caseOf(), theirs.key));
    const team = theirs.address(publicDataPath({ at: "team" }));
    const page = w.pages.get(team) ?? assert.fail();
    w.pages.set(team, { status: 404 });
    const at = w.editionIn(await w.bring(theirs.casePage()));
    await w.accepts(at);
    const place = async (...given: Parameters<Publisher["place"]>) => {
      await theirs.place(...given);
      w.pages.set(team, { status: 404 });
    };
    const second = await newKey();
    await place(response);
    await place(WITHDRAWAL, { key: second });
    await read(w, at);
    const keys = async () => (await seen(w, at)).items.map(({ key }) => key);
    assert.deepEqual(await keys(), ["not_told", "not_told"]);
    // A member's check reads the page, and shows the edition; the docket is not read for it.
    w.pages.set(team, page);
    await w.done("ann", C.checkAgain, { at, publisher: null });
    await w.settle();
    assert.deepEqual(await keys(), ["of_an_edition", "not_listed"]);
    const raised = async () => (await w.findings(at))[0]?.acceptance?.raised.map(({ key }) => key);
    assert.deepEqual(await raised(), ["not_listed"]);
    assert.ok((await w.said()).some(([, code]) => code === "key_not_listed"));
    const { seen: before } = await w.shown(at);
    theirs.keys.push({ key: second.key, revoked: false });
    theirs.refresh();
    await read(w, at);
    assert.deepEqual([await keys(), await raised()], [["of_an_edition", "listed"], ["listed"]]);
    assert.notEqual((await w.shown(at)).seen, before);
    assert.ok((await w.said()).some(([, code]) => code === "withdrawn_by_publisher"));
  },

  // canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  "each way a docket goes unread is told by its own word": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await theirs.place(response);
    await theirs.place(response);
    await watch(w, at);
    await w.settle();
    const docket = theirs.address("/public/cases/CASE-2026-4k7m2p9qa3xtn6bw/docket?as=data");
    const told = async (page: object | string) => {
      const body = new TextEncoder().encode(typeof page === "string" ? page : JSON.stringify(page));
      w.pages.set(docket, { type: "application/json", body });
      const done = await read(w, at);
      await w.pass(3 * DAY);
      const [status] = (await w.said("bo")).filter(([kind]) => kind === "docket_unread");
      return [done.outcome === "unread" ? done.why : done.outcome, status?.[1]];
    };
    const sound = JSON.parse(new TextDecoder().decode((w.pages.get(docket) ?? assert.fail()).body));
    assert.deepEqual(await told({ ...sound, format: "civicsmith-public/99" }), [
      "public_format_unknown",
      "page_not_read",
    ]);
    assert.deepEqual(await told({ ...sound, entries: 4 }), ["public_page_malformed", "page_not_read"]);
    assert.deepEqual(await told({ ...sound, at: "team" }), ["public_page_other", "page_not_read"]);
    const large = `${JSON.stringify(sound).slice(0, -1)},"more":"${"x".repeat(8_400_000)}"}`;
    assert.deepEqual(await told(large), ["public_page_too_large", "page_not_read"]);
    assert.deepEqual(await told({ ...sound, entries: sound.entries.slice(0, 1) }), ["entries_gone", "docket_shorter"]);
    assert.deepEqual(await told(sound), ["read", undefined]);
    w.pages.delete(docket);
    assert.equal((await read(w, at)).outcome, "unread");
    await w.pass(3 * DAY);
    const status = async () => (await w.said("bo")).find(([kind]) => kind === "docket_unread")?.[1];
    assert.equal(await status(), "address_gone");
    // A browser never read, as in a copy put back, is no fault of the publisher's.
    theirs.refresh();
    w.empty("intake_fetch", "browser");
    await w.pass(3 * DAY);
    const stopped = (await w.done("ann", C.docketWatch, { imported: at.imported })).watch;
    assert.deepEqual([stopped?.why, stopped?.runs, await status()], ["browser_unread", false, "browser_unread"]);
    state.storage.sql.exec(`ALTER TABLE "${w.tableOf("slice_operations", "pause")}" RENAME TO elsewhere`);
    const unread = (await w.done("ann", C.docketWatch, { imported: at.imported })).watch;
    assert.deepEqual([unread?.why, unread?.runs, unread?.paused], ["pause_unread", false, "pause_unread"]);
  },
});
