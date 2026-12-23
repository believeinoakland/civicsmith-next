// A document expunged: following names it nowhere any longer, reads its address no more until a member brings it in
// again, and keeps the rest of its history.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type FollowSubject,
  flagSecondLook,
  followSubject,
  follows,
  markWatched,
  nameMeetings,
  portalEntries,
  readFollowNow,
  secondLooks,
  watchMarks,
} from "../../contract.ts";
import {
  DAY,
  entity,
  everyRow,
  following,
  HOUR,
  linksPage,
  looksAt,
  paged,
  readings,
  SETTINGS,
  SITE,
  world,
} from "./support.ts";

const DATA = `${SITE}/permits.csv`;
const permits: FollowSubject = { of: "dataset", address: DATA, key: "number" };
const csv = (body: string) => ({ type: "text/csv", body: `number,kind\n${body}` });

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an expunged document is named nowhere, and its address is not read until a member brings it in again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv("1,roof\n"));
    const { follow } = await following(w, "ann", permits);
    await w.wake();
    await w.pass(HOUR);
    w.pages.set(DATA, csv("1,deck\n"));
    await w.pass(DAY);
    const [first, second] = (await looksAt(w, follow)).map(({ document }) => document ?? "");
    assert.ok(first && second && first !== second);
    const item = { kind: "document", id: second };
    await w.done("ann", markWatched, { item, on: true });
    await w.done("ann", flagSecondLook, { item, note: "It names a home address." });
    const body = await entity(w, "body", "The Council");
    await w.done("ann", nameMeetings, { document: second, meetings: { body, notice: "agenda_posting_regular" } });
    await w.expunge(second);
    const rows = everyRow(w);
    // The one row that may name it is the tombstone's own.
    assert.ok(!rows.replaceAll(`"document":"${second}"`, "").includes("It names a home address."));
    const looks = await looksAt(w, follow);
    assert.deepEqual(
      looks.map(({ document }) => document),
      [first, null],
    );
    assert.deepEqual((await w.done("ann", watchMarks, paged)).items, []);
    assert.deepEqual((await w.done("ann", secondLooks, { item: null, open: false, ...paged })).items, []);

    const asked = w.asked.filter((one) => one === DATA).length;
    await w.pass(3 * DAY);
    assert.equal(w.asked.filter((one) => one === DATA).length, asked);
    const [held] = (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged }))
      .items;
    assert.ok(
      held?.running.runs === false && held.running.why.includes("address_closed"),
      JSON.stringify(held?.running),
    );
    assert.equal(await w.refused("ann", readFollowNow, { followed: follow }), "address_closed");
    const unread = (await w.items("ann")).filter(({ kind }) => String(kind.name) === "follow_unread");
    assert.deepEqual(
      unread.map(({ summary, subject }) => [summary.code, subject.id]),
      [["address_closed", follow]],
    );
    const other = {
      subject: { ...permits, of: "register", about: null },
      settings: SETTINGS,
      project: null,
      until: null,
    };
    delete (other.subject as { key?: string }).key;
    assert.equal(await w.refused("ann", followSubject, other as never), "address_closed");
    const count = (await readings(w, follow)).length;
    w.pages.set(DATA, csv("1,shed\n"));
    await w.fetched("ann", DATA, csv("1,shed\n").body, "text/csv");
    await w.wake();
    await w.pass(DAY + HOUR);
    assert.ok((await readings(w, follow)).length > count);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an expunged listing's addresses go with it, and what another page lists too is told of no more than before": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [list, more] = [`${SITE}/p/list`, `${SITE}/p/more`];
    const page = (...names: readonly string[]) => ({
      type: "text/html",
      body: linksPage(...names.map((name) => [`${SITE}/p/${name}`, name] as const)),
    });
    w.pages.set(list, page("jane-doe-home.txt", "a.txt"));
    w.pages.set(more, page("b.txt"));
    const portal: FollowSubject = { of: "policy_portal", listings: [list, more], under: [`${SITE}/p/`] };
    const { follow } = await following(w, "ann", portal);
    await w.wake();
    await w.pass(HOUR);
    w.pages.set(more, page("b.txt", "a.txt"));
    await w.pass(DAY);
    const told = async () =>
      (await w.items("ann"))
        .filter(({ summary }) => summary.code === "newly_listed")
        .map(({ summary }) => summary.values);
    assert.deepEqual(await told(), [{ count: 3 }]);
    const [first] = await looksAt(w, follow);
    await w.expunge(first?.document ?? "");
    assert.ok(!everyRow(w).includes("jane-doe-home"));
    const listed = (await w.done("ann", portalEntries, { follow, which: "listed", ...paged })).items;
    assert.deepEqual(listed.map(({ address }) => address).sort(), [`${SITE}/p/a.txt`, `${SITE}/p/b.txt`]);
    assert.deepEqual(await told(), [{ count: 2 }]);
  },
});
