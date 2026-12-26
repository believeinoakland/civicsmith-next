// The acts on a filing: stating it anew, a redacted copy in its document's place, taking it back, declining it, and
// marking it as pressure.
import assert from "node:assert/strict";
import { newDraftId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS } from "@civicsmith/world-docket";
import {
  arrivalsToName,
  type DeclinedFor,
  declineFiling,
  docketMovedAfter,
  type FilingStated,
  markPressure,
  readFiling,
  restateFiling,
  takeBackFiling,
} from "../../contract.ts";
import { type World, world } from "./world.ts";

type Who = "ann" | "bo" | "cy" | "dee";
const OTHER = { who: "other", name: "The Harbor Post" } as const;
const seenOf = async (w: World, filing: string, who: Who) => (await w.shown(filing, who)).seen;

/** What each act answers: how the filing then stands, or the code it is refused with. */
async function restate(
  w: World,
  filing: string,
  states: FilingStated,
  over: { readonly why?: string; readonly copy?: string; readonly seen?: string } = {},
  who: Who = "ann",
): Promise<string> {
  const { why = "It was filed wrongly.", copy = null, seen = await seenOf(w, filing, who) } = over;
  const answer = await w.ask(who, restateFiling, { filing, seen, states: states as never, why, copy });
  return answer.ok ? answer.value.stands.is : answer.code;
}
async function takeBack(w: World, filing: string, who: Who, seen?: string): Promise<string> {
  const args = { filing, seen: seen ?? (await seenOf(w, filing, who)), reason: "It is of another case." };
  const answer = await w.ask(who, takeBackFiling, args);
  return answer.ok ? answer.value.stands.is : answer.code;
}
async function decline(w: World, filing: string, because: DeclinedFor, who: Who = "bo"): Promise<string> {
  const args = { filing, seen: await seenOf(w, filing, who), because, reason: "We don't list it." };
  const answer = await w.ask(who, declineFiling, args);
  return answer.ok ? answer.value.stands.is : answer.code;
}

export const Cases = casesObject({
  // canon:343836 — A write over a stale base is never silently applied
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  // canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
  "a filing is stated anew over what its reader saw, keeps all that was done, and keeps the mark of a draft": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("post", w.letter());
    const draft = newDraftId({ fill: (bytes) => void crypto.getRandomValues(bytes) });
    const drafted = { draft, edited: false };
    const states = w.states("reaction", {
      where: { on: "record_only" },
      summary: { words: "The Post asks who signed.", drafted },
    });
    const { filing } = await w.file(states, w.on(document));
    const first = await w.shown(filing);
    assert.deepEqual(first.states, states);

    // Another member puts it up for the public docket, in words of their own in place of the draft's.
    const words = { words: "The Post asks who signed the lease.", drafted: null };
    const anew = w.states("reaction", { summary: words, reason: "Readers ask about it." });
    assert.equal(await restate(w, filing, anew, { why: "Let it be listed." }, "dee"), "to_place");
    const now = await w.shown(filing);
    assert.deepEqual(now.states, { ...anew, summary: { ...words, drafted: { draft, edited: true } } });
    assert.deepEqual(
      now.history.map(({ did, by, reason }) => [did, by, reason]),
      [
        ["filed", "ann", states.reason],
        ["restated", "dee", "Let it be listed."],
      ],
    );
    assert.equal(await restate(w, filing, states, { seen: first.seen }), "filing_moved");
    assert.notEqual(now.seen, first.seen);

    const rows: readonly (readonly [FilingStated, string, string])[] = [
      [w.states("outcome"), "It is one.", "kind_fixed"],
      [w.states("reaction", { case: "CASE-2026-zzzzzzzzzzzzzzzz" as never }), "It is.", "kind_fixed"],
      [w.states("reaction", { edition: 7 }), "It is.", "edition_unknown"],
      [states, " ", "text_malformed"],
      [w.states("reaction", { received: "2026-02-30" }), "It is.", "day_malformed"],
    ];
    for (const [stated, why, code] of rows) assert.equal(await restate(w, filing, stated, { why }), code);
    assert.equal((await w.shown(filing)).history.length, 2);

    // What another filing states of the same document already, it can't state too.
    const { filing: other } = await w.file(
      w.states("reaction", { from: { ...OTHER, name: "The Bee" } }),
      w.on(document),
    );
    assert.equal(await restate(w, other, w.states("reaction")), "filed_already");
    assert.equal(await restate(w, other, w.states("reaction", { from: { ...OTHER, name: "The Owl" } })), "to_place");
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "what the docket owes is ended by an owner alone, by stating it as what isn't owed or by taking it back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(w.letter());
    const { filing } = await w.file(w.states("response"), w.on(document));
    assert.equal(await restate(w, filing, w.states("response", { contests: true })), "to_place");
    // Ann administers the team and filed it, and doesn't own the project.
    assert.equal(await restate(w, filing, w.states("response", { from: OTHER })), "owner_decides");
    assert.equal(await restate(w, filing, w.states("response", { where: { on: "record_only" } })), "must_be_listed");
    assert.equal(await takeBack(w, filing, "ann"), "owner_decides");
    assert.equal(await takeBack(w, filing, "dee"), "not_the_filer");
    const stale = await seenOf(w, filing, "bo");
    assert.equal(await restate(w, filing, w.states("response", { from: OTHER }), {}, "bo"), "to_place");
    assert.equal((await w.shown(filing)).owed, false);
    assert.equal(await takeBack(w, filing, "bo", stale), "filing_moved");
    // It isn't owed any more, so whoever filed it takes it back; it stays, and the same may be filed again.
    assert.equal(await takeBack(w, filing, "ann"), "taken_back");
    const back = await w.shown(filing);
    assert.deepEqual(
      [back.stands.is, back.owed, back.history.at(-1)?.reason],
      ["taken_back", false, "It is of another case."],
    );
    assert.equal(await takeBack(w, filing, "ann"), "filing_settled");
    assert.equal(await restate(w, filing, w.states("response")), "filing_settled");
    assert.equal(await w.filing(w.states("response"), w.on(document)), "to_place");
  },

  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:yz1ber — There are no confidential docket entries
  "a redacted copy takes a document's place, and what was said on the document stays with whoever may see that": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const page = await w.fetched("minutes", w.letter());
    const { filing } = await w.file(w.states("disclosure", { reason: "It names the clerk's street." }), w.on(page));
    const stated = w.states("disclosure", { printed: { is: "covered" } });
    const other = await w.redacted(await w.fetched("agenda", w.letter()), "identity", "The agenda, covered.\n");
    assert.equal(await restate(w, filing, stated, { copy: other }), "copy_not_fitting");
    const { seen } = await w.shown(filing);
    const unheld = { filing, seen, states: stated as never, why: "It is covered.", copy: "INFO-2026-zzzzzzzzzzzzzzzz" };
    assert.deepEqual(await w.ask("ann", restateFiling, unheld), {
      ok: false,
      code: "document_unknown",
      items: [unheld.copy],
      facts: [{ name: "field", code: "copy", owner: "@civicsmith/slice-docket" }],
    });
    const copy = await w.redacted(page, "identity", "The minutes, covered.\n");
    await w.done("ann", markPressure, { filing, pressure: "legal", note: "The clerk's street is on page 2." });
    await w.limit(copy, [DUES]);
    // Bo sees the document, and wouldn't see the copy.
    assert.equal(await restate(w, filing, stated, { copy }), "copy_not_fitting");
    const open = await w.redacted(page, "identity", "The minutes, with the street covered.\n");
    assert.equal(await restate(w, filing, stated, { copy: open, why: "The copy is covered." }), "to_place");
    assert.equal((await w.shown(filing)).document, open);

    await w.limit(page, [TIPS]);
    const told = async (who: Who) => {
      const { history, pressure, states } = await w.shown(filing, who);
      return [states?.reason, pressure?.kind, pressure?.note, ...history.map(({ reason }) => reason)];
    };
    const note = "The clerk's street is on page 2.";
    assert.deepEqual(await told("bo"), [
      stated.reason,
      "legal",
      note,
      "It names the clerk's street.",
      note,
      "The copy is covered.",
    ]);
    assert.deepEqual(await told("cy"), [stated.reason, "legal", null, null, null, "The copy is covered."]);

    // What the subject sent goes as it was sent, or not at all.
    const letter = await w.read(w.letter());
    const { filing: response } = await w.file(w.states("response"), w.on(letter));
    const cut = await w.redacted(letter, "identity", "Dear team, a name is left out here.\n");
    assert.equal(await restate(w, response, w.states("response"), { copy: cut }), "copy_not_fitting");
  },

  // canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  "an owner declines what the docket doesn't owe, and what it owes only for what is so of it": async (state, env) => {
    const w = await world(state, env);
    const letter = async (from?: typeof OTHER) => {
      const document = await w.read(w.letter());
      return { document, ...(await w.file(w.states("response", from === undefined ? {} : { from }), w.on(document))) };
    };
    const { filing: other } = await letter(OTHER);
    assert.equal(await decline(w, other, "not_listed", "ann"), "not_an_owner");
    assert.equal(await decline(w, other, "expunged"), "cause_not_so");
    assert.equal(await decline(w, other, "nothing_to_disclose"), "cause_not_so");
    assert.equal(await decline(w, other, "not_listed"), "declined");
    const { stands } = await w.shown(other);
    assert.ok(stands.is === "declined");
    assert.deepEqual([stands.because, stands.reason, stands.by], ["not_listed", "We don't list it.", "bo"]);
    assert.equal(await decline(w, other, "not_listed"), "filing_settled");

    const { filing: owed } = await letter();
    assert.equal(await decline(w, owed, "not_listed"), "must_be_listed");
    assert.equal(await decline(w, owed, "expunged"), "must_be_listed");
    assert.equal(await decline(w, owed, "redacted"), "declined");
    const { filing: disclosure } = await w.file(w.states("disclosure"), null);
    assert.equal(await decline(w, disclosure, "redacted"), "must_be_listed");
    assert.equal(await decline(w, disclosure, "nothing_to_disclose"), "declined");

    const { filing: withdrawn, document } = await letter();
    const at = (await w.shown(withdrawn)).at;
    const { arrivals } = await w.done("ann", arrivalsToName, { document });
    const source = await w.gave(document, arrivals[0]?.at ?? at);
    await w.pass(1000);
    await w.withdrew(source);
    assert.equal(await decline(w, withdrawn, "redacted"), "must_be_listed");

    // A member kept it to the record, so nobody lists or declines it before one states it for the public.
    const kept = w.states("reaction", { where: { on: "record_only" } });
    const { filing: ours } = await w.file(kept, w.on(await w.fetched("kept", w.letter())));
    assert.equal(await decline(w, ours, "not_listed"), "filing_settled");
  },

  // canon:2ch1t7 — Pressure is evidence
  // canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
  "any member marks a filing as pressure, whatever became of it, and the latest mark stands": async (state, env) => {
    const w = await world(state, env);
    const { filing } = await w.file(w.states("reaction"), w.on(await w.fetched("threat", w.letter())));
    const mark = async (pressure: "legal" | "retaliation" | null, note: string, who: Who | "helper" = "dee") => {
      const answer = await w.ask(who, markPressure, { filing, pressure, note });
      return answer.ok ? (answer.value.pressure?.kind ?? null) : answer.code;
    };
    assert.equal(await mark(null, "There is none."), null);
    // No mark stood, so nothing is told to others (`docketMovedAfter`), and what the member said is kept.
    assert.deepEqual(docketMovedAfter(w.docket, null, 10).moved, []);
    assert.deepEqual((await w.shown(filing)).history.map(({ did, reason }) => [did, reason]).slice(1), [
      ["unmarked_pressure", "There is none."],
    ]);
    assert.equal(await mark("legal", " "), "text_malformed");
    assert.equal(await mark("legal", "They say they will sue."), "legal");
    assert.equal(await mark("retaliation", "They called her employer."), "retaliation");
    const { pressure } = await w.shown(filing);
    assert.deepEqual(
      [pressure?.kind, pressure?.note, pressure?.by],
      ["retaliation", "They called her employer.", "dee"],
    );
    // On a filing taken back it is pressure no more, until somebody marks it anew.
    assert.equal(await takeBack(w, filing, "ann"), "taken_back");
    assert.equal((await w.shown(filing)).pressure, null);
    assert.equal(await mark("legal", "It was sent all the same."), "legal");
    assert.equal(await mark(null, "It was a joke."), null);
    const { history } = await w.shown(filing);
    assert.deepEqual(
      history.map(({ did }) => did),
      [
        "filed",
        "unmarked_pressure",
        "marked_pressure",
        "marked_pressure",
        "taken_back",
        "marked_pressure",
        "unmarked_pressure",
      ],
    );
    assert.equal(await w.refused("cy", readFiling, { filing: "DFIL-2026-zzzzzzzzzzzzzzzz" }), "filing_unknown");
  },
});
