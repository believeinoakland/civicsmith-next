// What becomes of sources in a team's copy put back: what every copy carries, and a withdrawal that comes to light when
// a member's part is opened.
import assert from "node:assert/strict";
import { type ConsentTo, type EntryId, senderOf } from "@civicsmith/intake-inbox";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ConsentEntry,
  consents,
  isShownGenuine,
  mayBeShown,
  recordAnswer,
  recordConsent,
  recordShownGenuine,
  settleConsent,
  shownGenuineStated,
  withdrawalsWaiting,
} from "../../contract.ts";
import { at, HOUR, id, MINUTE, moved, refusedWith, SECRET, value, WORDS, type World, world } from "./support.ts";

const shown = async (w: World, source: string): Promise<number> =>
  (await w.done("ann", mayBeShown, { source, audience: "team" })).length;
const consentsOf = async (w: World, source: string): Promise<readonly ConsentEntry[]> =>
  (await w.done("cy", consents, { source, after: null, limit: 9 })).items;
const withdrawing = (w: World) =>
  w.atDoor("answer_as_source", { secret: SECRET, ask: null, answer: "withdraw" }, "192.0.2.7");

/** A source took everything back by their secret and nobody recorded it before the team's copy was put back; there they
 *  knocked anew, and their name and another detail were consented to, before a member opened the part it waits in. */
async function foundLater(state: DurableObjectState, env: Parameters<typeof world>[1]) {
  const before = await world(state, env);
  // Half past midnight by UTC, and still the day before where the team is.
  before.clock.advance(15 * HOUR);
  const { receipt } = await before.knocked("a memo", { secret: { own: SECRET } });
  const earlier = await before.sourceBy(receipt);
  value(await withdrawing(before));
  const part = await before.part("ann");
  const w = await moved(before);
  const again = await w.knocked("a list", { secret: { own: SECRET } });
  const source = await w.sourceBy(again.receipt);
  const document = await w.pulled("bo", again.receipt);
  const agreed = async (kind: "name" | "attribute"): Promise<ConsentEntry> => {
    const revealed = kind === "name" ? { kind, value: "Rosa Diaz" } : { kind, attribute: "role", value: "a clerk" };
    const { entry } = await w.disclosed("ann", source, { revealed });
    return agreedAgain(entry);
  };
  const agreedAgain = (entry: EntryId): Promise<ConsentEntry> => {
    const to: ConsentTo = { detail: { entry }, audience: "public" };
    return w.done("ann", recordConsent, { source, to, given: at(w.clock.now()), evidence: WORDS });
  };
  const name = await agreed("name");
  await agreed("attribute");
  assert.equal(await shown(w, source), 2);
  w.clock.advance(MINUTE);
  assert.equal(w.opens(part), 0);
  w.clock.advance(MINUTE);
  const waits = (await w.items("cy", { kind: "answer" }))[0]?.item ?? "";
  return { w, earlier, source, document, name, agreedAgain, waits };
}

export const Cases = casesObject({
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:f5684r — A consent covers one entry for one audience
  "a consent is in doubt against a withdrawal that came to light, until a member says which holds": async (
    state,
    env,
  ) => {
    const { w, earlier, source, document, name, agreedAgain, waits } = await foundLater(state, env);
    assert.deepEqual(senderOf(w.inbox, id(earlier))?.same, [source]);
    // It holds publication for whoever presented the same secret, and shows nothing less by itself until recorded.
    assert.deepEqual(withdrawalsWaiting(w.sources, [id(document)]), [document]);
    assert.equal(await shown(w, source), 2);
    assert.deepEqual(await w.notices("cy"), []);

    const { consent: withdrawal } = await w.done("bo", recordAnswer, { item: waits, reason: "their secret" });
    assert.deepEqual(withdrawalsWaiting(w.sources, [id(document)]), []);
    // Of another id of theirs, only what names them is reached.
    assert.equal(await shown(w, source), 1);
    const [other, doubted] = await consentsOf(w, source);
    assert.deepEqual(other?.doubts, []);
    const doubt = { withdrawal, given: "2026-12-22", source: earlier, since: at(w.clock.now()), settled: null };
    assert.deepEqual(doubted, { ...name, mayRead: false, doubts: [doubt] });

    // Whoever sees the consent and may act on it is asked, and nobody else.
    const [raised, ...more] = await w.notices("cy");
    assert.deepEqual(
      [raised?.subject, raised?.addressed, more],
      [{ kind: "source", id: source, title: null }, "nobody_yet", []],
    );
    w.here.idle.add("bo");
    assert.deepEqual(await w.notices("bo"), []);

    const said = { source, consent: name.consent, withdrawal, holds: "consent", reason: "I asked them again" } as const;
    refusedWith(await w.ask("cy", settleConsent, { ...said, withdrawal: name.consent }), "consent_unknown");
    refusedWith(await w.ask("cy", settleConsent, { ...said, consent: other?.consent ?? "" }), "not_in_doubt");
    refusedWith(await w.ask("cy", settleConsent, { ...said, reason: " " }), "words_malformed");
    refusedWith(await w.ask("bo", settleConsent, said), "capability_missing");
    refusedWith(await w.ask("cy", settleConsent, said), "detail_withheld");
    const settled = { holds: "consent", by: "ann", at: at(w.clock.now()), reason: said.reason };
    assert.deepEqual((await w.done("ann", settleConsent, said)).doubts, [{ ...doubt, settled }]);
    assert.equal(await shown(w, source), 2);
    assert.deepEqual(await w.notices("cy"), []);
    refusedWith(await w.ask("cy", settleConsent, { ...said, holds: "withdrawal" }), "not_in_doubt");

    // What is recorded once it has come to light is in no doubt against it.
    const { of } = name;
    if (of === "everything" || !("detail" in of) || of.detail === "pseudonym") assert.fail("the consent is of a name");
    assert.deepEqual((await agreedAgain(of.detail.entry)).doubts, []);
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "where a member says that the withdrawal holds, the consent is over, and only another shows the detail": async (
    state,
    env,
  ) => {
    const { w, source, name, agreedAgain, waits } = await foundLater(state, env);
    const { consent: withdrawal } = await w.done("bo", recordAnswer, { item: waits, reason: "their secret" });
    const said = { source, consent: name.consent, withdrawal, holds: "withdrawal", reason: "they meant it" } as const;
    await w.done("cy", settleConsent, said);
    assert.equal(await shown(w, source), 1);
    const { of } = name;
    if (of === "everything" || !("detail" in of) || of.detail === "pseudonym") assert.fail("the consent is of a name");
    await agreedAgain(of.detail.entry);
    assert.equal(await shown(w, source), 2);
  },

  // canon:f5684r — A consent covers one entry for one audience
  "a withdrawal sent again once its part was opened ends what was consented to before, and leaves no doubt": async (
    state,
    env,
  ) => {
    const { w, source } = await foundLater(state, env);
    value(await withdrawing(w));
    for (const { item } of await w.items("bo", { kind: "answer" }))
      await w.done("bo", recordAnswer, { item, reason: "their secret" });
    assert.equal(await shown(w, source), 0);
    assert.deepEqual(
      (await consentsOf(w, source)).flatMap(({ doubts }) => doubts),
      [],
    );
    assert.deepEqual(await w.notices("cy"), []);
  },

  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  "that a document was shown genuine is in every copy, and the words that show it lie open in none": async (
    state,
    env,
  ) => {
    const before = await world(state, env);
    const document = await before.bring("ann", "a memo");
    const stated = { by: "issuer", who: "the county clerk", how: "she read it out" } as const;
    await before.done("ann", recordShownGenuine, { document, shown: stated, reason: "I called" });
    const on = at(before.clock.now());
    const w = await moved(before);
    assert.equal(value(isShownGenuine(w.sources, await w.as("bo"), id(document))), true);
    const { items } = await w.done("bo", shownGenuineStated, { document, after: null, limit: 9 });
    assert.deepEqual(items, [{ shown: { by: "issuer", who: null, how: null }, by: "ann", at: on, reason: null }]);
    assert.deepEqual((await w.attribution(document)).genuine, {
      shown: { by: "issuer", who: null, how: null },
      by: "ann",
    });
  },
});
