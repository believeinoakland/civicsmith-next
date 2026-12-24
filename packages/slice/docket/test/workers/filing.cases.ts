import assert from "node:assert/strict";
import { arrivalsOf } from "@civicsmith/intake-capture";
import { fileItem, inboxItem } from "@civicsmith/intake-sources";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, STRANGER, TIPS, type World } from "@civicsmith/world";
import { placed } from "@civicsmith/world/editions";
import { bring, capturingOf, limit } from "@civicsmith/world/intake-capture";
import { arrivalsToName, fileFor, fileToDocket, readFiling, sendToDocket } from "../../contract.ts";
import { actOn, callerOf, fileIn, filingHeld } from "../../src/filing.ts";
import { State } from "../../src/state.ts";
import { FILING } from "../../src/tables.ts";
import { accept, refuse } from "../../src/values.ts";
import { aCase, docketOf, moves, NEIGHBOR, outcome, redacted, response, STATED, world } from "./world.ts";

const sends = async (w: World, of: string, over: object = {}) => {
  const letter = { case: of, edition: 1, as: "subject", name: "The Port Board", handed: { text: "We disagree." } };
  const { receipt } = await w.done(STRANGER, sendToDocket, { ...letter, contact: null, ...over } as never);
  w.clock.advance(1000);
  return receipt;
};
const statusOf = async (w: World, item: string) => (await w.done("dee", inboxItem, { item })).status;
const filesItem = (of: string, item: string, over: object = {}) => ({
  states: response(of, over),
  rests: { item, stated: STATED },
});
const onPaper = (document: string) => ({ document, came: null });
/** What was refused, and what it names. */
const refusal = async (asked: Promise<unknown>) => {
  const { code, items } = (await asked) as { code: string; items?: readonly string[] };
  return [code, items];
};

export const Cases = casesObject({
  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  "what was sent is filed once: by two at once, and wherever the instance was stopped": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const state = State.of(docketOf(w));
    const both = async (item: string) => {
      const [one, two] = await Promise.all([
        w.done("bo", fileToDocket, filesItem(of, item)),
        w.done("dee", fileToDocket, filesItem(of, item)),
      ]);
      assert.equal(one.filing, two.filing);
      assert.equal(one.stands.is, "to_place");
      return one.filing;
    };
    const held = (filing: string) => filingHeld(state, filing) ?? assert.fail("it is held");

    const first = await sends(w, of);
    const filed = held(await both(first));
    assert.deepEqual([filed.found, filed.item], ["sent", first]);
    assert.equal(await statusOf(w, first), "handled");

    // Stopped once its document was made: the same document is filed, by the same arrival.
    const second = await sends(w, of, { handed: { text: "We still disagree." } });
    const ctx = await w.as("bo");
    const purpose = { question: null, project: null };
    const made = await fileItem(state.inbox?.response as never, ctx, second, { ...STATED, purpose, limitedTo: null });
    assert.ok(made.ok);
    const again = held((await w.done("dee", fileToDocket, filesItem(of, second))).filing);
    const { document, arrival } = made.value;
    assert.deepEqual([again.document, again.came], [document, { arrival, broughtAt: null }]);

    // Stopped before the inbox was told: it is answered as it was filed, and the inbox is told now.
    const third = await sends(w, of, { handed: { text: "For the last time." } });
    const its = await bring(w, "For the last time.");
    const on = { document: its.document, item: third, came: null, suggestion: null, found: "sent" } as const;
    const kept = state.transact(ctx, (tx) =>
      accept(fileIn(state, tx, ctx, { states: response(of), project: TIPS, ...on })),
    );
    assert.equal(await statusOf(w, third), "new");
    const asked = filesItem(of, third, { reason: "Mine." });
    assert.equal((await w.done("cy", fileToDocket, asked)).filing, kept.ok && kept.value);
    assert.equal(await statusOf(w, third), "handled");
    assert.equal(state.rows(sql`SELECT filing FROM ${FILING}`).length, 3);

    // Taken back, it is filed again from its document, and by the arrival it came by.
    const ann = await w.as("ann");
    const reason = "It was filed on the wrong day.";
    state.transact(ann, (tx) => accept(actOn(state, tx, filed, callerOf(ann), { did: "taken_back", reason })));
    const anew = held(await both(first));
    assert.notEqual(anew.filing, filed.filing);
    assert.deepEqual([anew.document, anew.came], [filed.document, filed.came]);
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
  "a claim of standing is let go by an owner alone, and nothing sent is stranded by a refusal": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const claimed = await sends(w, of);
    const files = (item: string, over: object = {}) => filesItem(of, item, over);
    assert.equal(await w.refused("bo", fileToDocket, files(claimed, NEIGHBOR)), "owner_decides");
    assert.equal(await w.refused("ann", fileToDocket, files(claimed, { edition: 2 })), "submission_other");
    const kept = files(claimed, { where: { on: "record_only" } });
    assert.equal(await w.refused("bo", fileToDocket, kept), "must_be_listed");
    const filed = await w.done("bo", fileToDocket, files(claimed));

    // The same again: a claim waits for an owner; what claims nothing, which nobody could discard now, is recorded.
    const again = await sends(w, of);
    assert.deepEqual(await refusal(w.ask("bo", fileToDocket, files(again))), ["filed_already", [filed.filing]]);
    assert.equal(await statusOf(w, again), "new");
    const unclaimed = await sends(w, of, { as: "other" });
    assert.equal(await w.refused("bo", fileToDocket, files(unclaimed)), "filed_already");
    assert.equal(await statusOf(w, unclaimed), "handled");
    // It is still filed once it is stated as from whoever it is from.
    const theirs = await w.done("bo", fileToDocket, files(unclaimed, NEIGHBOR));
    assert.equal(filingHeld(State.of(docketOf(w)), theirs.filing)?.item, unclaimed);

    const closed = await bring(w, "For the project alone.");
    await limit(w, closed.document, [TIPS]);
    const hidden = { states: response(of), rests: onPaper(closed.document) };
    assert.equal(await w.refused("dee", fileToDocket, hidden), "document_unknown");
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:yq4kcs — Only the submitter redacts its own material
  "what somebody sent is filed as theirs, though the team made a redacted copy with the same bytes": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const letter = await bring(w, "We disagree, at a home.");
    const copy = await redacted(w, letter.document, "We disagree.");
    const theirs = filesItem(of, await sends(w, of));
    assert.equal((await w.done("bo", fileToDocket, theirs)).stands.is, "to_place");
    const reaction = { ...response(of, NEIGHBOR), kind: "reaction", summary: null, inPlaceOf: undefined };
    const { homeDetails, inPlaceOf, ...said } = reaction;
    const other = await sends(w, of, { as: "other" });
    await w.done("bo", fileToDocket, { states: said as never, rests: { item: other, stated: STATED } });
    assert.equal(await statusOf(w, other), "handled");

    // Given by hand it is theirs too, by its own arrival; the first letter stays one that the copy was made of.
    w.clock.advance(1000);
    await bring(w, "We disagree.");
    const { arrivals } = await w.done("bo", arrivalsToName, { document: copy });
    // By the first letter's own arrival no response can have come: it isn't offered, and is refused where it is named.
    assert.ok(arrivals.every((one) => one.of === copy));
    const [first] = arrivalsOf(capturingOf(w), letter.document);
    const last = arrivals.at(-1);
    assert.ok(first !== undefined && last !== undefined);
    const files = (came: unknown) => ({
      states: response(of, { from: { who: "other", name: "Another neighbor" } }),
      rests: { document: copy, came } as never,
    });
    assert.equal(await w.refused("bo", fileToDocket, files({ of: letter.document, at: first.at })), "copy_not_fitting");
    assert.equal(await w.refused("bo", fileToDocket, files("not_told")), "copy_not_fitting");
    await w.done("bo", fileToDocket, files({ of: last.of, at: last.at }));
  },

  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  "what is sent again in place of a statement that was listed as received says so": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const { inPlaceOf, ...said } = response(one.case, { namesPrivatePerson: true });
    const states = { ...said, kind: "statement" } as never;
    const speech = await bring(w, "We name a neighbor.");
    const { filing } = await w.done("bo", fileToDocket, { states, rests: onPaper(speech.document) });
    const again = await bring(w, "We name nobody.");
    const resent = { states: response(one.case, { inPlaceOf: filing }), rests: onPaper(again.document) };
    assert.equal(await w.refused("bo", fileToDocket, resent), "nothing_replaced");
    const { from, received } = said;
    await placed(w, one, { kind: "receipt", shelf: "listed", from, received, reason: "It names a private person." });
    const by = (await w.as("ann")).caller;
    const placing = "DPLC-2026-aaaaaaaaaaaaaaaa" as never;
    assert.equal(moves(w, filing, { did: "received", placing, entry: 1, by, session: null }), "accepted");
    const neighbors = { ...resent, states: response(one.case, { inPlaceOf: filing, ...NEIGHBOR }) };
    assert.equal(await w.refused("bo", fileToDocket, neighbors), "nothing_replaced");
    await w.done("bo", fileToDocket, resent);
  },

  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "a name with a hyphen is found, and no response came before its edition was published": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w, { people: ["Ada Winston-Salem"] });
    const paper = await bring(w, "We disagree.");
    const from = (name: string, over: object = {}) => ({
      states: response(of, { from: { who: "subject", name }, ...over }),
      rests: onPaper(paper.document),
    });
    assert.equal(await w.refused("bo", fileToDocket, from("Jean-Luc")), "not_named_in_case");
    const early = from("Ada Winston-Salem", { received: "2026-12-19" });
    assert.equal(await w.refused("bo", fileToDocket, early), "day_malformed");
    await w.done("bo", fileToDocket, from("Ada Winston-Salem"));
  },

  // canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
  "a filing made in another package's commit stands or falls with it": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const docket = docketOf(w);
    const state = State.of(docket);
    const { document } = await bring(w, "We disagree.");
    const bo = await w.as("bo");
    const inOne = (lands: boolean) =>
      state.transact(bo, (tx) => {
        const filed = fileFor(docket, tx, bo, response(of), onPaper(id(document)));
        assert.ok(filed.ok);
        return lands ? filed : refuse("filing_unknown");
      });
    const count = () => state.rows(sql`SELECT filing FROM ${FILING}`).length;
    inOne(false);
    assert.equal(count(), 0);
    inOne(true);
    assert.equal(count(), 1);
  },

  // canon:3r4djs — How responses are found and placed after publication
  "what was made from something a watch brought in was found by the watch": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const { document } = await bring(w, "The vote was held at a home.");
    const copy = await redacted(w, document, "The vote was held.");
    const { name } = s.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%intake_capture%_arrival'")
      .one();
    const isFetched = "came = 'fetched', by_actor = NULL";
    s.storage.sql.exec(`UPDATE "${String(name)}" SET ${isFetched} WHERE document = ?`, document);
    const { filing } = await w.done("bo", fileToDocket, { states: outcome(of), rests: onPaper(copy) });
    assert.equal((await w.done("bo", readFiling, { filing })).found, "watch");
  },
});
