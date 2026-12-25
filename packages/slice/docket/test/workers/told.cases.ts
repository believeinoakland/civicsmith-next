// What members are told: the items for what waits, what is owed and what a member chose for the public docket; a cited
// passage that a newer copy changes, once for each; and the published lane of the timeline.
import assert from "node:assert/strict";
import { registerTimelineSource, timeline } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type About, asCoveredCopy, fileOf, publish } from "@civicsmith/world-docket/cases";
import * as C from "../../contract.ts";
import {
  DAY,
  deletionOrdered,
  HOUR,
  MINUTES,
  OFFICE,
  outcome,
  PAGE,
  published,
  response,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

/** A case whose one finding quotes the first paragraph of a page fetched from an address. */
async function quoting(w: World, body = MINUTES, over: Pick<About, "over"> = {}) {
  const document = await w.fetched("minutes", body);
  const finding = await w.claimed("lease", "The lease was approved without a vote", body, { document, para: 0 });
  const about = { project: TIPS, findings: [{ ...finding, office: OFFICE }], ...over } as const;
  const edition = await publish(w, about);
  await w.settle();
  w.clock.advance(DAY);
  return { edition, document, finding, about };
}
const cited = async (w: World, who: "bo" | "ann" | "dee" = "bo") =>
  (await w.items(who)).filter((one) => one.kind.name === "docket_cited_passage");
const moved = async (w: World, of: string) => (await w.done("bo", C.citationsMoved, { case: of, ...PAGE })).items;

export const Cases = casesObject({
  // canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  "a cited passage that a newer copy changes or drops is told to the case's owners alone, once for each copy": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { edition, document, about } = await quoting(w);
    const { case: of } = edition;
    // A copy in which the passage stands, elsewhere on the page, tells nobody anything.
    await w.fetched("minutes", `A new heading.\n\n${MINUTES}`);
    assert.deepEqual([await moved(w, of), await cited(w)], [[], []]);
    w.clock.advance(HOUR);
    const newer = await w.fetched("minutes", "The Board approved the lease of pier two.\n\nNo vote was held.\n");
    const [found, ...more] = await moved(w, of);
    assert.equal(more.length, 0);
    assert.deepEqual(
      [found?.edition, found?.document, found?.newer, found?.quoted, found?.survives.grade],
      [1, document, newer, "The Board approved the lease of pier one.", "C"],
    );
    const [item] = await cited(w);
    assert.deepEqual([item?.summary.code, item?.detail.code], ["changed", "newer_copy"]);
    assert.deepEqual(item?.basis.derivation, { shown: true, how: { code: "by_comparison", values: {} } });
    assert.deepEqual(item?.addressed, [{ to: "owners", project: TIPS }]);
    for (const who of ["ann", "dee"] as const) assert.deepEqual(await cited(w, who), []);
    assert.equal(await w.refused("dee", C.citationsMoved, { case: of, ...PAGE }), "not_an_owner");
    assert.equal(await w.refused("bo", C.citationsMoved, { case: "CASE-x", ...PAGE }), "case_unknown");
    assert.equal(await w.refused("bo", C.citationsMoved, { case: of, after: "x", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("unsigned", C.citationsMoved, { case: of, ...PAGE }), "not_a_session");
    // Worked out again, the same pair raises no second.
    await w.pass(2 * DAY);
    assert.deepEqual(
      (await cited(w)).map(({ id }) => id),
      [item?.id],
    );
    w.clock.advance(HOUR);
    await w.fetched("minutes", "The page has moved.\n");
    const codes = (await cited(w)).map((one) => one.summary.code).sort();
    assert.deepEqual(codes, ["changed", "not_found"]);
    const first = await w.done("bo", C.citationsMoved, { case: of, after: null, limit: 1 });
    const rest = await w.done("bo", C.citationsMoved, { case: of, after: first.next, limit: 1 });
    assert.deepEqual([first.items.length, rest.items.length, rest.next], [1, 1, null]);
    // It leaves when the next edition is published.
    await publish(w, about, of);
    await w.settle();
    assert.deepEqual([await cited(w), await moved(w, of)], [[], []]);
  },

  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  // canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
  "a newer copy that came while an order withheld the edition is told once a later order ends that": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { edition } = await quoting(w);
    const document = await w.fetched("order", "It is ordered.\n");
    const enter = async (order: C.OrderAsked["order"], says: string) => {
      const asking = { place: "court_order", case: edition.case, editions: 1, document, origin: null } as const;
      const asked = { ...asking, carries: false, order, says, drafted: null, filing: null } as const;
      return (await w.done("bo", C.enterCourtOrder, await w.signed(asked))).entry;
    };
    const sealed = await enter({ effect: "seal", parts: [{ part: "edition" }] }, "A judge ordered it withheld.");
    w.clock.advance(HOUR);
    await w.fetched("minutes", "The page has moved.\n");
    await w.pass(HOUR);
    assert.deepEqual(await cited(w), []);
    await enter({ effect: "unseal", order: sealed, parts: null }, "The judge ended it.");
    assert.deepEqual(
      (await cited(w)).map((one) => one.summary.code),
      ["not_found"],
    );
  },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a passage of a document carried as a covered copy is compared all the same, though the case names it by a sealed fingerprint":
    async (state, env) => {
      const w = await world(state, env);
      const { edition } = await quoting(w, MINUTES, { over: asCoveredCopy });
      await w.fetched("minutes", `A new heading.\n\n${MINUTES}`);
      assert.deepEqual([await moved(w, edition.case), await cited(w)], [[], []]);
      w.clock.advance(HOUR);
      await w.fetched("minutes", "The Board approved the lease of pier two.\n");
      assert.deepEqual(
        (await moved(w, edition.case)).map(({ survives }) => survives.grade),
        ["C"],
      );
      assert.deepEqual(
        (await cited(w)).map(({ summary }) => summary.code),
        ["changed"],
      );
    },

  // canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  "a newer copy an owner may not see is left out, and one that can't be compared is told as undetermined": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { edition } = await quoting(w);
    const infected = "The Board approved the lease of pier three.\n";
    w.verdicts.set(fileOf(infected), ["Eicar-Signature"]);
    const held = await w.fetched("minutes", infected);
    assert.deepEqual(await cited(w), [], "it may still be cleared");
    await w.pass(3 * DAY);
    const [item] = await cited(w);
    assert.equal(item?.summary.code, "undetermined");
    const [found] = await moved(w, edition.case);
    assert.deepEqual([found?.newer, found?.survives.grade], [held, "undetermined"]);
    await w.limit(held, ["PROJ-2026-bbbbbbbbbbbbbbbb" as never]);
    assert.deepEqual([await cited(w), await moved(w, edition.case)], [[], []]);
  },

  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "an owner's to-dos: what waits in the inbox, what is owed, and what a member chose for the public docket": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const { case: of } = edition;
    const sent = { case: of, edition: 1, handed: { text: "A word." }, contact: null };
    await w.done("stranger", C.sendToDocket, { ...sent, as: "subject", name: OFFICE });
    await w.done("stranger", C.sendToDocket, { ...sent, as: "other", name: "Lee" });
    const owed = await w.filed(response(edition), { document: await w.read("We put it to a vote.\n") });
    const chosen = await w.filed(outcome(edition), null);
    const items = await w.items();
    assert.deepEqual(items.map((one) => [one.kind.name, one.summary.code]).sort(), [
      ["docket_owes", "listing_chosen"],
      ["docket_owes", "response_owed"],
      ["docket_submission_waits", "claimed_response_waits"],
      ["docket_submission_waits", "submission_waits"],
    ]);
    for (const item of items) {
      assert.deepEqual(item.addressed, [{ to: "owners", project: TIPS }]);
      assert.deepEqual([item.subject.id, item.subject.title], [of, "The harbor lease"]);
    }
    for (const who of ["ann", "cy", "dee"] as const) assert.deepEqual(await w.items(who), []);
    const doors = (code: string) => {
      const door = items.find((one) => one.summary.code === code)?.door;
      assert.ok(door != null && door !== "general_resolve");
      return door.map(({ op, on }) => [String(op.name), on?.id ?? null] as const);
    };
    assert.deepEqual(
      doors("claimed_response_waits").map(([op]) => op),
      ["file_to_docket", "set_claim_aside"],
    );
    assert.deepEqual(
      doors("submission_waits").map(([op]) => op),
      ["file_to_docket", "discard_items"],
    );
    assert.deepEqual(doors("response_owed"), [
      ["place_entry", null],
      ["decline_filing", owed],
    ]);
    // A page at a time, none twice and none missed.
    const paged: string[] = [];
    for (let after: string | null = null; ; ) {
      const page = await w.itemsAfter("bo", after, 1);
      paged.push(...page.items.map(({ id }) => id));
      after = page.next;
      if (after === null) break;
    }
    assert.deepEqual(
      paged,
      items.map(({ id }) => id),
    );
    // Each kind the docket owes says so in its own words.
    const { inPlaceOf: _, ...said } = response(edition);
    await w.filed({ ...said, kind: "statement" } as C.FilingStated, { document: await w.read("A speech.\n") });
    const more = { case: of, edition: 1, reason: "It was missed.", origin: null } as const;
    await w.filed({ ...more, kind: "disclosure", says: "We rent there.", drafted: null }, null);
    const order = await w.filed(
      { ...more, kind: "court_order", received: "2026-12-22" },
      { document: await w.read("It is ordered.\n") },
    );
    const now = await w.items();
    const codes = now.map((one) => one.summary.code);
    for (const code of ["statement_owed", "disclosure_owed", "order_to_enter"]) assert.ok(codes.includes(code), code);
    const entering = now.find((one) => one.summary.code === "order_to_enter");
    assert.deepEqual([entering?.basis.rests[0]?.id, Array.isArray(entering?.door) && entering.door.length], [order, 1]);
    for (const one of (await w.owed(of)).items) {
      if (one.owes !== "filing" || one.filing === owed) continue;
      const back = { filing: one.filing, seen: await w.seen(one.filing), reason: "Not now." };
      await w.done("bo", C.takeBackFiling, back);
    }
    await w.place({ place: "filing", filing: chosen });
    await w.place({ place: "filing", filing: owed });
    assert.deepEqual(
      (await w.told()).map(([kind]) => kind),
      ["docket_submission_waits", "docket_submission_waits"],
    );
  },

  // canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
  // canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
  "the published lane shows each edition and entry of a case about what is asked for, a deleted edition by its days alone":
    async (state, env) => {
      const w = await world(state, env);
      value(registerTimelineSource(w.time, "published", C.publishedLane(w.docket)));
      const harbor = await w.entity("office", "the harbor office");
      const other = await w.entity("office", "the parks office");
      const finding = await w.claimed("lease", "The lease was approved without a vote", MINUTES, { about: [harbor] });
      const edition = await publish(w, { project: TIPS, findings: [{ ...finding, office: OFFICE }] });
      const { case: of } = edition;
      const lane = async (over: string, days: { from: string | null; to: string | null } = { from: null, to: null }) =>
        (await w.done("ann", timeline, { over: [over], ...days, limit: 50 })).whatWeDid
          .filter((one) => one.source === "published")
          .map(({ id, kind, when }) => [id, kind, when?.value]);
      assert.deepEqual(await lane(harbor), [[`${of}#edition-1`, "edition_published", "2026-12-22"]]);
      await w.settle();
      const filing = await w.filed(response(edition), { document: await w.read("We put it to a vote.\n") });
      w.clock.advance(DAY);
      await w.place({ place: "filing", filing });
      const asked = {
        place: "deletion",
        case: of,
        what: { edition: 1 },
        ground: await deletionOrdered(w, of),
        reason: "A judge ordered it deleted.",
      } as const;
      const { seen } = await w.done("bo", C.beforeDeletion, asked);
      await w.done("bo", C.deleteForCause, { ...(await w.signed(asked)), seen });
      const all = [
        [`${of}#edition-1`, "edition_deleted", "2026-12-23"],
        [`${of}#edition-1`, "edition_published", "2026-12-22"],
        [`${of}#entry-1`, "entry_response", "2026-12-23"],
        [`${of}#entry-1`, "response_received", "2026-12-22"],
        [`${of}#entry-2`, "entry_court_order", "2026-12-23"],
        [`${of}#entry-3`, "entry_deletion", "2026-12-23"],
      ];
      assert.deepEqual((await lane(harbor)).sort(), all.sort());
      assert.deepEqual(await lane(other), []);
      const second = { from: "2026-12-23", to: "2026-12-23" };
      assert.equal((await lane(harbor, second)).length, 4);
      const document = await w.fetched("order", "It is ordered.\n");
      const order = { effect: "seal", parts: [{ part: "entry", entry: 1 }] } as const;
      const says = "A judge ordered that the reply be withheld.";
      const asking = { place: "court_order", case: of, editions: 1, document, origin: null, carries: false } as const;
      const ordered = { ...asking, order, says, drafted: null, filing: null } as const;
      await w.done("bo", C.enterCourtOrder, await w.signed(ordered as C.OrderAsked));
      const withheld = (await lane(harbor)).filter(([id]) => String(id).endsWith("#entry-1"));
      assert.deepEqual(withheld, [[`${of}#entry-1`, "entry_withheld", "2026-12-23"]]);
    },
});
