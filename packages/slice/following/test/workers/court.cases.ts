// A register followed for a proceeding, a standard or one identifier, and a register behind an account: what its rows
// hand on, and what cannot be read of it.
import assert from "node:assert/strict";
import { withdrawIdentifier } from "@civicsmith/substrate-entities";
import { eventsFor } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  compareVersions,
  type FollowSubject,
  follows,
  giveReading,
  readFollowNow,
  rowsLeftOut,
} from "../../contract.ts";
import { ANSWERED, DOCKET, docket, FILED, ORDERED, roll } from "./pages.ts";
import {
  DAY,
  entity,
  following,
  found,
  HOUR,
  looksAt,
  paged,
  policy,
  readings,
  SITE,
  type World,
  world,
} from "./support.ts";

const html = (body: string) => ({ type: "text/html", body });
const of = (id: string, address = DOCKET): FollowSubject => ({
  of: "register",
  address,
  about: { of: "proceeding", id },
});
const events = async (w: World, about: string) =>
  (await w.done("ann", eventsFor, { entity: about, kinds: null, from: null, to: null, after: null, limit: 50 })).items;

export const Cases = casesObject({
  // canon:dnexe7 — The member follows the court's register
  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  "each entry of a proceeding's register that has a number is an event of it, once, and one with none is left out":
    async (state, env) => {
      const w = await world(state, env);
      const suit = await entity(w, "proceeding", "Harbour Residents v. Port");
      const unnumbered = `<div class="row" id="minute-entry-9"><div><p></p></div><div><p>May 2, 2024</p></div><div><p>Minute entry.</p></div></div>`;
      w.pages.set(DOCKET, html(docket([FILED, ANSWERED]).replace("</main>", `${unnumbered}</main>`)));
      const { follow } = await following(w, "ann", of(suit));
      await w.wake();
      await w.pass(HOUR);
      const [first] = await readings(w, follow);
      assert.deepEqual(first?.handed, { written: 2, moved: 0, lines: 0, leftOut: 1 });
      const days = async () => (await events(w, suit)).map(({ kind, when }) => [kind, when?.value]).sort();
      assert.deepEqual(await days(), [
        ["other", "2024-03-04"],
        ["other", "2024-04-11"],
      ]);
      assert.deepEqual(
        (await w.done("ann", rowsLeftOut, { follow, ...paged })).items.map(({ why }) => why),
        ["no_identifier"],
      );
      assert.equal(await w.refused("ann", rowsLeftOut, { follow, after: "x", limit: 1 }), "position_malformed");
      w.pages.set(DOCKET, html(docket([FILED, [2, "Apr 12, 2024", ANSWERED[2]], ORDERED])));
      await w.pass(DAY);
      assert.deepEqual((await readings(w, follow)).at(-1)?.handed, { written: 1, moved: 1, lines: 0, leftOut: 0 });
      assert.deepEqual(await days(), [
        ["other", "2024-03-04"],
        ["other", "2024-04-12"],
        ["other", "2024-06-14"],
      ]);
    },

  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  // canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
  "a register behind an account is read from the copy a member brought from their own browser": async (state, env) => {
    const w = await world(state, env);
    const address = "https://eportal.alameda.courts.ca.gov/?q=node/410&case=24CV000123";
    const suit = await entity(w, "proceeding", "Residents v. Commission");
    const { follow } = await following(w, "ann", of(suit, address), { settings: { access: "account" } });
    const arrival = { came: "given", from: "my own account at the portal", where: { address } } as const;
    const document = await w.read(roll("Petition filed."), { name: "case.html", arrival });
    const given = await w.done("ann", giveReading, { followed: follow, document, taken: null });
    assert.deepEqual([given.settled, given.because], [null, "member_gave"], "its rows are still to be handed on");
    await w.wake();
    await w.pass(HOUR);
    // An entry with no number of the court's own is no event.
    assert.deepEqual((await readings(w, follow)).at(-1)?.handed, { written: 0, moved: 0, lines: 0, leftOut: 1 });
    const second = await w.read(roll("Petition filed.", "Answer filed."), { name: "case.html", arrival });
    const next = await w.done("ann", giveReading, { followed: follow, document: second, taken: null });
    assert.deepEqual(next.rows, { added: 1, removed: 0, changed: 0, undetermined: 0 });
  },

  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  // canon:32zv2z — A standard's new editions are told by following the page or register that lists them
  "a register's answer for one identifier is read alone, and a standard's list of editions is followed for it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const filer = `${SITE}/filer/1422`;
    w.pages.set(filer, html(docket([FILED])));
    const query = { of: "register_query", address: filer, identifier: "1422", is: "filer", entity: null } as const;
    const { follow } = await following(w, "ann", query);
    const text = await w.fetched("ann", `${SITE}/gagas.txt`, "Auditors must be independent.");
    const standard = await policy(w, text, {
      detail: { designation: "GAGAS", edition: "2024", editionDate: null, access: "free", target: null },
      kind: "standard",
      citation: "GAGAS 2024",
      issuer: { name: "The Comptroller General" },
    });
    const editions = `${SITE}/editions`;
    w.pages.set(
      editions,
      html("<html><body><main><p>The 2024 revision is the latest edition published.</p></main></body></html>"),
    );
    const about = { of: "standard", id: standard.id } as const;
    const listed = await following(w, "ann", { of: "register", address: editions, about });
    await w.wake();
    await w.pass(HOUR);
    assert.deepEqual([await found(w, follow), await found(w, listed.follow)], [["first"], ["first"]]);
    w.pages.set(filer, html(docket([FILED, ANSWERED])));
    await w.pass(DAY);
    assert.deepEqual((await readings(w, follow)).at(-1)?.rows, { added: 1, removed: 0, changed: 0, undetermined: 0 });
    w.pages.set(
      editions,
      html("<html><body><main><p>The 2027 revision is the latest edition published.</p></main></body></html>"),
    );
    await w.pass(DAY);
    const [told] = (await w.items("ann")).filter(({ subject }) => subject.id === listed.follow);
    assert.deepEqual([String(told?.kind.name), told?.summary.code], ["follow_changed", "differs_untold"]);
    assert.ok(
      told?.options.some(({ op }) => String(op.name) === "declare_norm"),
      "its edition may be declared there",
    );
    const all = (await w.done("ann", follows, { which: "all", of: null, project: null, about: standard.id, ...paged }))
      .items;
    assert.deepEqual(
      all.map((one) => one.follow),
      [listed.follow],
    );
  },

  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  "what cannot be set against each other says why, and a body whose number was withdrawn is not read": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(DOCKET, html(docket([FILED])));
    const { follow } = await following(w, "ann", { of: "register", address: DOCKET, about: null });
    await w.wake();
    await w.pass(HOUR);
    w.pages.set(DOCKET, html(`${docket([FILED, ANSWERED])}<!--${"x".repeat(9_000_000)}-->`));
    await w.pass(DAY + 6 * HOUR);
    const [first, second] = (await looksAt(w, follow)).map(({ document }) => document ?? "");
    const versions = { follow, before: first ?? "", after: second ?? "", position: null, limit: 5 };
    assert.equal(await w.refused("ann", compareVersions, versions), "over_limit");
    assert.deepEqual((await readings(w, follow)).at(-1)?.rows, { why: "over_limit" });

    const council = await entity(w, "body", "The Council", "1");
    const body = await following(w, "ann", { of: "body", body: council, period: { from: "2026-12-01", until: null } });
    await w.done("ann", withdrawIdentifier, {
      entity: council,
      space: "body",
      value: "1",
      reason: "It was another's.",
    });
    assert.equal(await w.refused("ann", readFollowNow, { followed: body.follow }), "body_unread");
    const [held] = (
      await w.done("ann", follows, { which: "not_running", of: "body", project: null, about: null, ...paged })
    ).items;
    assert.ok(held?.running.runs === false && held.running.why.includes("body_unread"), JSON.stringify(held?.running));
    const unread = (await w.items("ann")).filter(({ subject }) => subject.id === body.follow);
    assert.deepEqual(
      unread.map(({ summary }) => summary.code),
      ["body_unread"],
    );
  },

  "a register whose words the profiles lack is told as that": async (state, env) => {
    const w = await world(state, env, { courtless: true });
    w.pages.set(DOCKET, html(docket([FILED])));
    const { follow } = await following(w, "ann", { of: "register", address: DOCKET, about: null });
    await w.wake();
    await w.pass(HOUR);
    w.pages.set(DOCKET, html(docket([FILED, ANSWERED])));
    await w.pass(DAY);
    assert.deepEqual((await readings(w, follow)).at(-1)?.rows, { why: "words_lacking" });
  },

  // canon:dnexe7 — The member follows the court's register
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a register that could not be read as it was handed on is left out whole, and handed on once it can be": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const vocabulary = w.start.view().vocabulary as Record<string, unknown>;
    const { register_words: words } = vocabulary;
    delete vocabulary.register_words;
    const suit = await entity(w, "proceeding", "Harbour Residents v. Port");
    w.pages.set(DOCKET, html(docket([FILED, ANSWERED])));
    const { follow } = await following(w, "ann", of(suit));
    await w.wake();
    await w.pass(HOUR);
    const last = async () => (await readings(w, follow)).at(-1)?.handed;
    assert.deepEqual(await last(), { written: 0, moved: 0, lines: 0, leftOut: 1 });
    const left = async () => (await w.done("ann", rowsLeftOut, { follow, ...paged })).items;
    const [look] = await looksAt(w, follow);
    assert.deepEqual(await left(), [{ document: look?.document, key: null, names: null, why: "document_unread" }]);
    vocabulary.register_words = words;
    await w.pass(DAY);
    assert.deepEqual(await last(), { written: 2, moved: 0, lines: 0, leftOut: 0 });
    assert.deepEqual([await left(), (await events(w, suit)).length], [[], 2]);
  },
});
