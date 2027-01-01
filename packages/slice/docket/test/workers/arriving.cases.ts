// By which arrival of its document a response came: when a member is asked, what they may name, and what no response
// can have come by.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { arrivalsOf, madeFrom } from "@civicsmith/intake-capture";
import { fileOnItsOwn } from "@civicsmith/intake-gathering";
import { beginOwnBrowserFetch } from "@civicsmith/intake-member-sign-ins";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, MINE, TIPS } from "@civicsmith/world-docket";
import { ARCHIVE, COVERED_ARCHIVE } from "@civicsmith/world-docket/cases";
import { type ArrivalShown, arrivalsToName, type CameNamed, fileToDocket } from "../../contract.ts";
import { type World, world } from "./world.ts";

const PICTURE = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="),
  (one) => one.charCodeAt(0),
);
const NAMES = ["Ana Ruiz", "Ben Cho", "Cai Dunn", "Didi Eze", "Eli Fox"] as const;
/** A response from one of several people, none of whom has standing. */
const from = (w: World, who: number, received = w.today()) =>
  w.states("response", { from: { who: "other", name: NAMES[who] as string }, received });
const arrivals = (w: World, document: string) => w.done("ann", arrivalsToName, { document });
const named = (one: ArrivalShown | undefined): CameNamed => {
  assert.ok(one !== undefined);
  return { of: one.of, at: one.at };
};

export const Cases = casesObject({
  // canon:37xj01 — Where a response may have come by several arrivals, the member who files it is asked which
  "a member is asked which arrival a response came by where several fit or none does, and never where one alone does":
    async (state, env) => {
      const w = await world(state, env);
      const text = w.letter();
      const document = await w.read(text);
      // One arrival, and nobody has said who gave it: nothing is asked.
      assert.equal(await w.filing(from(w, 0), w.on(document)), "to_place");
      // It is that filing's now, so none fits another person's, which may be named all the same.
      assert.equal(await w.filing(from(w, 1), w.on(document)), "arrival_unclear");
      assert.equal(
        await w.filing(from(w, 1), w.on(document, { of: document, at: "2026-01-01T00:00:00.000Z" })),
        "arrival_unknown",
      );
      const first = await arrivals(w, document);
      assert.equal(first.whole, true);
      assert.deepEqual(
        first.arrivals.map(({ at: _, reached: __, ...one }) => one),
        [{ of: document, throughInbox: false, own: true, gave: "unstated" }],
      );
      assert.equal(await w.filing(from(w, 1), w.on(document, named(first.arrivals[0]))), "to_place");

      // The same letter comes by another member: that one alone fits, and two more make a member say which.
      await w.pass(1000);
      await w.read(text, {}, "bo");
      assert.equal(await w.filing(from(w, 2), w.on(document)), "to_place");
      await w.pass(1000);
      await w.read(text, {}, "bo");
      await w.pass(1000);
      await w.read(text);
      assert.equal(await w.filing(from(w, 3), w.on(document)), "arrival_unclear");
      const all = await arrivals(w, document);
      assert.deepEqual(
        all.arrivals.map(({ own }) => own),
        [true, false, false, true],
      );
      // One who can't tell says so; and what that one came by isn't known, so that the next is asked, though one is left.
      assert.equal(await w.filing(from(w, 3), w.on(document, "not_told")), "to_place");
      assert.equal(await w.filing(from(w, 4), w.on(document)), "arrival_unclear");
    },

  // canon:37xj01 — Where a response may have come by several arrivals, the member who files it is asked which
  "that a member can't tell by which arrival it came is kept so, though one alone fits": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(w.letter());
    const { filing } = await w.file(from(w, 0), w.on(document, "not_told"));
    const { arrivals: held } = await arrivals(w, document);
    const source = await w.gave(document, held[0]?.at ?? "");
    await w.pass(1000);
    await w.withdrew(source);
    // Whoever gave that arrival ends nobody else's right to be listed, and it is said that this can't be told.
    const shown = await w.shown(filing);
    assert.deepEqual(
      [shown.withdrawn, shown.senderUntold, shown.bars.includes("sender_withdrew")],
      [null, true, false],
    );
  },

  // canon:yq4kcs — Only the submitter redacts its own material
  "a file cut from the team's redacted archive is what was sent only where the original is known to have held it":
    async (state, env) => {
      const w = await world(state, env);
      const original = await w.brought(ARCHIVE, { name: "letters.zip", mediaType: "application/zip" });
      await w.settle();
      const copy = await w.redacted(original, "identity", COVERED_ARCHIVE);
      await w.settle();
      const [covered = "", ...more] = madeFrom(w.gives.capturing, copy).map(({ document }) => document);
      assert.deepEqual(more, []);
      const inBoth = madeFrom(w.gives.capturing, original as Id<string>)
        .map(({ document }) => document)
        .find((one) => arrivalsOf(w.gives.capturing, one).length > 1);
      assert.ok(inBoth !== undefined);
      assert.deepEqual(await arrivals(w, covered), { arrivals: [], whole: true });
      for (const kind of ["response", "statement", "reaction"] as const)
        assert.equal(await w.filing(w.states(kind), w.on(covered)), "copy_not_fitting");
      assert.equal(await w.filing(from(w, 0), w.on(inBoth)), "to_place");
      // Once the copy is gone nothing tells any more what lay between, and the member names what they know.
      await w.purged(copy);
      const { arrivals: left } = await arrivals(w, covered);
      assert.deepEqual(
        left.map(({ of }) => of),
        [original],
      );
      assert.equal(await w.filing(from(w, 0), w.on(covered)), "arrival_unclear");
      assert.equal(await w.filing(from(w, 0), w.on(covered, named(left[0]))), "to_place");
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "a page's part is no copy of the team's once its page is gone": async (state, env) => {
    const w = await world(state, env);
    const address = "https://city.example.org/reply-page";
    const words = "<p>Our reply about the lease stands in the picture below, in full.</p>";
    const body = `<html><head><title>Reply</title></head><body>${words}<img src="/letter.png" alt=""></body></html>`;
    w.pages.set("https://city.example.org/letter.png", { type: "image/png", body: PICTURE });
    w.pages.set(address, { type: "text/html", body: bytesOf(body) });
    const page = await w.fetchedAt(address);
    const weighing = { classification: "fact", criticality: "supporting" } as const;
    const { document } = await w.done("ann", fileOnItsOwn, { page, part: sha256(PICTURE), weighing });
    await w.purged(page);
    assert.equal(await w.filing(w.states("statement"), w.on(document)), "to_place");
    assert.equal(await w.filing(w.states("reaction"), w.on(document)), "to_place");
    const { filing } = await w.file(w.states("response"), w.on(document));
    assert.equal((await w.shown(filing)).senderUntold, true);
  },

  // canon:37xj01 — Where a response may have come by several arrivals, the member who files it is asked which
  "an arrival fits from the day the response came, and what no person can have given asks for none": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(w.letter());
    await w.pass(DAY);
    assert.equal(await w.filing(from(w, 0), w.on(document)), "arrival_unclear");
    const { arrivals: held } = await arrivals(w, document);
    assert.equal(await w.filing(from(w, 0), w.on(document, named(held[0]))), "to_place");

    const text = w.letter();
    const page = await w.fetched("reply", text);
    assert.equal(await w.filing(from(w, 0), w.on(page)), "to_place");
    await w.pass(DAY);
    assert.equal(await w.fetched("reply-again", text), page);
    await w.pass(DAY);
    assert.equal(await w.fetched("reply-thrice", text), page);
    const early = new Date(w.clock.now() - 2 * DAY).toISOString().slice(0, 10);
    assert.equal(await w.filing(from(w, 1, early), w.on(page)), "to_place");
    const shown = await arrivals(w, page);
    assert.deepEqual(
      shown.arrivals.map(({ gave }) => gave),
      ["no_one", "no_one", "no_one"],
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "where an arrival is hidden from the member they are asked, and are told only of what they may see": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const original = await w.read(w.letter());
    const copy = await w.redacted(original, "identity", "Dear team, the name is left out.\n");
    // The copy came besides by somebody who sent just that: with its original hidden, there may be another.
    await w.pass(1000);
    await w.read("Dear team, the name is left out.\n", {}, "bo");
    await w.limit(original, [MINE]);
    const { arrivals: told, whole } = await w.done("bo", arrivalsToName, { document: copy });
    assert.equal(whole, false);
    assert.deepEqual(
      told.map(({ of, own }) => ({ of, own })),
      [{ of: copy, own: true }],
    );
    assert.equal(await w.filing(from(w, 0), w.on(copy), "bo"), "arrival_unclear");
    assert.equal(await w.filing(from(w, 0), w.on(copy, "not_told"), "bo"), "copy_not_fitting");
    assert.equal(await w.filing(from(w, 0), w.on(copy, named(told[0])), "bo"), "to_place");
    await w.limit(copy, [TIPS]);
    assert.equal(await w.refused("cy", arrivalsToName, { document: copy }), "document_unknown");
  },

  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  "a response, a statement and a reaction rest on no copy the team made, but a statement's that leaves out a session's key":
    async (state, env) => {
      const w = await world(state, env);
      const original = await w.read(w.letter());
      const copy = await w.redacted(original, "identity", "Dear team, no name here.\n");
      assert.equal(await w.filing(from(w, 0), w.on(copy)), "copy_not_fitting");
      assert.equal(await w.filing(w.states("statement"), w.on(copy)), "copy_not_fitting");
      assert.equal(await w.filing(w.states("reaction"), w.on(copy)), "copy_not_fitting");
      // What the team itself adds may be such a copy.
      assert.equal(await w.filing(w.states("disclosure"), w.on(copy)), "to_place");
      assert.equal(await w.filing(w.states("outcome"), w.on(copy)), "to_place");

      // A page that a member read signed in, in their own browser.
      const { ticket } = await w.done("ann", beginOwnBrowserFetch, {
        address: "https://city.example.org/members-only" as never,
        costsShown: ["source_sees_your_address", "source_sees_your_sign_in", "record_names_you"],
      });
      const arrival = { came: "own_browser", ticket, means: "saved_file", signedInAs: "member" } as const;
      const page = await w.read(w.letter(), { arrival });
      const keyless = await w.redacted(page, "security", "Dear team, no key here.\n");
      assert.equal(await w.filing(w.states("reaction"), w.on(keyless)), "copy_not_fitting");
      assert.equal(await w.filing(w.states("statement"), w.on(keyless)), "to_place");
    },

  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "what its sender withdrew is owed as its own once it comes again, and stands in the way until then": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const text = w.letter();
    const document = await w.read(text);
    const { filing } = await w.file(w.states("response"), w.on(document));
    const { arrivals: held } = await arrivals(w, document);
    const source = await w.gave(document, held[0]?.at ?? "");
    await w.pass(1000);
    await w.withdrew(source);
    const again = { states: w.states("response") as never, rests: w.on(document, "not_told") };
    assert.deepEqual(await w.ask("ann", fileToDocket, again), {
      ok: false,
      code: "filed_already",
      items: [filing as Id<string>],
    });
    await w.pass(1000);
    await w.read(text);
    // It is another sending now, though nobody has said yet who gave it.
    assert.equal(await w.filing(w.states("response"), w.on(document)), "to_place");
  },
});
