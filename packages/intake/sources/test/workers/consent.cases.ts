// Consent: asked of a source, answered by their secret or told to a member, taken back, and what stands of it.
import assert from "node:assert/strict";
import { type ConsentTo, discardItems, type EntryId } from "@civicsmith/intake-inbox";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askConsent,
  consents,
  detailReads,
  mayBeShown,
  readConsentEvidence,
  recordAnswer,
  recordConsent,
  recordWithdrawal,
  source,
  withdrawalsWaiting,
} from "../../contract.ts";
import {
  at,
  type CallerName,
  HOUR,
  id,
  MINUTE,
  refusedWith,
  SECRET,
  TIPS,
  value,
  WORDS,
  type World,
  world,
} from "./support.ts";

const show = (entry: EntryId, audience: "team" | "public" = "public"): ConsentTo => ({ detail: { entry }, audience });
const PSEUDONYM: ConsentTo = { detail: "pseudonym", audience: "public" };
/** Answers at the door as whoever holds a secret. */
const answer = (w: World, given: object, address = "192.0.2.50") =>
  w.atDoor("answer_as_source", { secret: SECRET, ask: null, answer: "withdraw", ...given }, address);
const agreed = (w: World, one: string, to: ConsentTo, given = at(w.clock.now()), who: CallerName = "ann") =>
  w.done(who, recordConsent, { source: one, to, given, evidence: WORDS });
const tookBack = (w: World, one: string, of: ConsentTo | "everything", given = at(w.clock.now())) =>
  w.done("ann", recordWithdrawal, { source: one, of, given, evidence: WORDS });
const shown = async (w: World, one: string, audience: "team" | "public" = "public", who: CallerName = "bo") =>
  (await w.done(who, mayBeShown, { source: one, audience })).map(({ is, value: said, basis }) => [is, said, basis]);
const waiting = (w: World, document: string) => withdrawalsWaiting(w.sources, [id(document)]).length;

/** A source who gave a secret, with a name of theirs held and the document they gave. */
async function known(w: World) {
  const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
  const one = await w.sourceBy(receipt);
  const document = await w.pulled("ann", receipt);
  const { entry } = await w.disclosed("ann", one);
  return { one, document, entry };
}

export const Cases = casesObject({
  // canon:e7sb3z — A source with no account consents by presenting their secret
  // canon:vh5cnx — A source's consent from outside enters the history only when a member records it
  "a source answers a question by their secret, and it counts once a member records it": async (state, env) => {
    const w = await world(state, env);
    const { one, entry } = await known(w);
    const { ask } = await w.done("bo", askConsent, { source: one, to: show(entry) });
    const received = value(await answer(w, { ask, answer: "consent" }));
    assert.deepEqual(received, { received: at(w.clock.now()) });
    const [item] = await w.items("cy", { kind: "answer" });
    assert.deepEqual(item?.answer, { to: show(entry), answer: "consent", at: at(w.clock.now()) });
    assert.deepEqual([item?.source, item?.words, item?.file, item?.holdsPublication], [one, null, null, false]);
    assert.deepEqual(await shown(w, one), []);
    w.clock.advance(MINUTE);
    const consent = await w.done("bo", recordAnswer, { item: item?.item ?? "", reason: "their secret" });
    assert.deepEqual(consent, {
      consent: consent.consent,
      source: one,
      of: show(entry),
      gives: "consent",
      given: at(w.clock.now() - MINUTE),
      recorded: at(w.clock.now()),
      recordedBy: "bo",
      bySecret: true,
      mayRead: false,
      doubts: [],
    });
    assert.deepEqual(await shown(w, one), [["name", "Rosa Diaz", "consent"]]);
    const { history } = await w.done("bo", source, { source: one });
    assert.deepEqual(history[0]?.consented, ["team", "public"]);
    assert.equal((await w.itemOf("bo", item?.item ?? "")).status, "handled");
    refusedWith(await w.ask("bo", recordAnswer, { item: item?.item ?? "", reason: "again" }), "item_standing");
  },

  // canon:e7sb3z — A source with no account consents by presenting their secret
  "every failure of an answer is one refusal, whatever was wrong, and nothing of it is kept": async (state, env) => {
    const w = await world(state, env);
    const { one, entry } = await known(w);
    await w.knocked("another", { secret: { own: `${SECRET}!` } });
    const { ask } = await w.done("bo", askConsent, { source: one, to: show(entry) });
    const answers = [
      { secret: "a secret nobody ever gave" },
      { secret: "short" },
      { ask: null, answer: "consent" },
      { ask: "no such question", answer: "consent" },
      { ask, secret: `${SECRET}!`, answer: "consent" },
      { ask, answer: "perhaps" },
      { ask, secret: 7 },
      { extra: true },
    ];
    for (const [i, given] of answers.entries()) {
      const refusal = await answer(w, given, `203.0.113.${i}`);
      assert.deepEqual(refusal, { ok: false, code: "answer_unrecognized" });
    }
    refusedWith(await w.atDoor("answer_as_source", "nothing", "203.0.113.99"), "answer_unrecognized");
    assert.deepEqual(await w.items("ann", { kind: "answer" }), []);
    // Each was counted: one more and the door is full.
    refusedWith(await answer(w, { secret: "a secret nobody ever gave" }, "203.0.113.98"), "answer_unrecognized");
    refusedWith(await answer(w, { ask, answer: "consent" }, "203.0.113.97"), "bound_reached_all");
  },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "a withdrawal by a known secret is taken through any flood, holds publication, and fills nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, document } = await known(w);
    for (let i = 0; i < 5; i += 1) await answer(w, { secret: "a secret nobody ever gave" });
    refusedWith(await answer(w, { secret: "a secret nobody ever gave" }), "bound_reached_sender");
    for (let i = 0; i < 12; i += 1) {
      w.clock.advance(MINUTE / 60);
      value(await answer(w, {}));
    }
    const items = await w.items("cy", { kind: "answer" });
    assert.equal(items.length, 1);
    assert.deepEqual(items[0]?.answer, { to: "everything", answer: "withdraw", at: at(w.clock.now()) });
    assert.equal(items[0]?.holdsPublication, true);
    assert.equal(waiting(w, document), 1);
    assert.equal((await w.done("cy", source, { source: one })).withdrawalWaiting, true);
    // It can't be discarded, only recorded, which ends the hold.
    const item = items[0]?.item ?? "";
    const [tried] = await w.done("bo", discardItems, { items: [item], reason: "not now" });
    refusedWith(tried?.outcome ?? {}, "item_standing");
    await w.done("bo", recordAnswer, { item, reason: "their secret" });
    assert.equal(waiting(w, document), 0);
    assert.equal((await w.itemOf("cy", item)).holdsPublication, false);
    // Another after it is a new one.
    value(await answer(w, {}));
    assert.equal(waiting(w, document), 1);
  },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "a withdrawal by a known secret with a question that isn't that source's is one of everything": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document } = await known(w);
    await w.knocked("another", { secret: { own: `${SECRET}!` } });
    const { ask } = await w.done("bo", askConsent, {
      source: await w.sourceBy((await w.items("bo"))[0]?.item ?? ""),
      to: { detail: "pseudonym", audience: "team" },
    });
    const withdraw = { ask, answer: "withdraw" };
    for (const given of [
      { ...withdraw, secret: SECRET },
      { ...withdraw, secret: `${SECRET}!` },
    ])
      value(await answer(w, { ...given }));
    const items = await w.items("ann", { kind: "answer" });
    assert.deepEqual(new Set(items.map((one) => JSON.stringify(one.answer?.to))).size, 2);
    assert.equal(items.filter((one) => one.answer?.to === "everything").length, 1);
    assert.equal(waiting(w, document), 1);
    refusedWith(
      await answer(w, { ask: "no such question", answer: "withdraw", secret: "nobody's secret here" }),
      "answer_unrecognized",
    );
  },

  // canon:f5684r — A consent covers one entry for one audience
  "a consent covers one thing for one audience, and what everyone may see the team may": async (state, env) => {
    const w = await world(state, env);
    const { one, entry } = await known(w);
    const job = await w.disclosed("ann", one, {
      revealed: { kind: "attribute", attribute: "occupation", value: "an accountant" },
    });
    await agreed(w, one, show(entry, "team"));
    assert.deepEqual(await shown(w, one), []);
    assert.deepEqual(await shown(w, one, "team"), [["name", "Rosa Diaz", "consent"]]);
    await agreed(w, one, show(job.entry));
    assert.deepEqual(await shown(w, one), [["occupation", "an accountant", "consent"]]);
    assert.equal((await shown(w, one, "team")).length, 2);
    // Taken back for the team it is taken back for everyone; for everyone, the team's own stays.
    w.clock.advance(MINUTE);
    await agreed(w, one, show(entry));
    w.clock.advance(MINUTE);
    await tookBack(w, one, show(entry));
    assert.deepEqual(await shown(w, one, "team"), [
      ["name", "Rosa Diaz", "consent"],
      ["occupation", "an accountant", "consent"],
    ]);
    await tookBack(w, one, show(job.entry, "team"));
    assert.deepEqual(await shown(w, one), []);
  },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:f5684r — A consent covers one entry for one audience
  "what stands goes by when each was given, whichever was recorded first, and a tie is the withdrawal's": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, entry } = await known(w);
    const [first, then, later] = [0, 1, 2].map((hours) => at(w.clock.now() + hours * HOUR)) as [never, never, never];
    w.clock.advance(HOUR);
    value(await answer(w, {}));
    const [item] = await w.items("bo", { kind: "answer" });
    w.clock.advance(HOUR);
    await w.done("bo", recordAnswer, { item: item?.item ?? "", reason: "their secret" });
    // A call before the withdrawal, written down only after it.
    await agreed(w, one, show(entry), first);
    assert.deepEqual(await shown(w, one), []);
    await agreed(w, one, show(entry), then);
    assert.deepEqual(await shown(w, one), []);
    await agreed(w, one, show(entry), later);
    assert.equal((await shown(w, one)).length, 1);
    const soon = { source: one, to: show(entry), evidence: WORDS };
    refusedWith(await w.ask("ann", recordConsent, { ...soon, given: at(w.clock.now() + 1) }), "given_malformed");
    refusedWith(await w.ask("ann", recordConsent, { ...soon, given: "yesterday" }), "given_malformed");
  },

  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "a pseudonym is shown by consent alone": async (state, env) => {
    const w = await world(state, env);
    const { one } = await known(w);
    const { pseudonym } = await w.done("bo", source, { source: one });
    assert.deepEqual(await shown(w, one, "team"), []);
    await agreed(w, one, PSEUDONYM);
    assert.deepEqual(await shown(w, one), [["pseudonym", pseudonym, "consent"]]);
    assert.deepEqual((await w.done("bo", source, { source: one })).pseudonymConsented, ["team", "public"]);
    const silent = await w.sourceBy((await w.knocked("another")).receipt);
    const to = { source: silent, to: PSEUDONYM };
    refusedWith(await w.ask("ann", askConsent, to), "no_secret");
    refusedWith(
      await w.ask("ann", recordConsent, { ...to, given: at(w.clock.now()), evidence: WORDS }),
      "entry_unknown",
    );
  },

  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  "a hostile claim is asked about only as to whether it may be confirmed, which shows nothing by itself": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one } = await known(w);
    const hostile = { how: "hostile", claimedBy: "a rival paper", claimedOn: "2026-12-01" };
    const claim = await w.disclosed("ann", one, { revealing: hostile, knownTo: "public" });
    refusedWith(await w.ask("bo", askConsent, { source: one, to: show(claim.entry) }), "claim_unconfirmed");
    const { ask } = await w.done("bo", askConsent, { source: one, to: { confirm: claim.entry } });
    value(await answer(w, { ask, answer: "consent" }));
    const [item] = await w.items("bo", { kind: "answer" });
    await w.done("bo", recordAnswer, { item: item?.item ?? "", reason: "their secret" });
    assert.deepEqual(await shown(w, one, "team"), []);
    const confirmed = await w.disclosed("ann", one, { confirms: claim.entry });
    await agreed(w, one, show(confirmed.entry));
    assert.equal((await shown(w, one)).length, 1);
    w.clock.advance(MINUTE);
    await tookBack(w, one, { confirm: claim.entry });
    assert.deepEqual(await shown(w, one), []);
  },

  // canon:gd690k — A source is held as a dated, attributed history of disclosures
  "a consent does not pass to the entry that takes its place, nor show one that was mistaken": async (state, env) => {
    const w = await world(state, env);
    const { one, entry } = await known(w);
    const { ask } = await w.done("bo", askConsent, { source: one, to: show(entry) });
    await agreed(w, one, show(entry));
    value(await answer(w, { ask, answer: "consent" }));
    w.clock.advance(1);
    value(await answer(w, { ask, answer: "withdraw" }));
    const next = await w.disclosed("ann", one, { supersedes: entry });
    assert.deepEqual(await shown(w, one), []);
    refusedWith(await w.ask("bo", askConsent, { source: one, to: show(entry) }), "entry_unknown");
    const [consent, withdrawal] = await w.items("bo", { kind: "answer" });
    refusedWith(await w.ask("bo", recordAnswer, { item: consent?.item ?? "", reason: "x" }), "entry_unknown");
    value(
      (await w.done("bo", discardItems, { items: [consent?.item ?? ""], reason: "asked anew" }))[0]?.outcome as never,
    );
    await w.done("bo", recordAnswer, { item: withdrawal?.item ?? "", reason: "their secret" });
    w.clock.advance(MINUTE);
    await agreed(w, one, show(next.entry));
    assert.equal((await shown(w, one)).length, 1);
    await w.disclosed("bo", one, { revealed: { kind: "mistaken" }, supersedes: next.entry });
    assert.deepEqual(await shown(w, one, "team"), []);
  },

  // canon:gd690k — A source is held as a dated, attributed history of disclosures
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  "consents are read back, those over too, and their evidence only by those who may, each reading logged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, entry } = await known(w);
    const about = await agreed(w, one, show(entry), undefined, "bo");
    const all = await w.done("bo", recordWithdrawal, {
      source: one,
      of: "everything",
      given: at(w.clock.now()),
      evidence: { words: "a letter", cites: { address: "https://records.example.gov/letter" } },
    });
    const list = async (who: CallerName) =>
      (await w.done(who, consents, { source: one, after: null, limit: 9 })).items.map((each) => [
        each.consent,
        each.gives,
        each.mayRead,
      ]);
    assert.deepEqual(await list("bo"), [
      [all.consent, "withdrawal", true],
      [about.consent, "consent", false],
    ]);
    assert.deepEqual(
      (await list("ann")).map(([, , mayRead]) => mayRead),
      [false, true],
    );
    const evidence = (who: CallerName, consent: string) => w.ask(who, readConsentEvidence, { source: one, consent });
    refusedWith(await evidence("bo", about.consent), "detail_withheld");
    refusedWith(await evidence("ann", all.consent), "detail_withheld");
    refusedWith(await evidence("ann", "none"), "consent_unknown");
    assert.deepEqual(value(await evidence("ann", about.consent)), { consent: about.consent, evidence: WORDS });
    assert.equal(value(await evidence("bo", all.consent)).evidence?.words, "a letter");
    const log = async (who: CallerName) =>
      (await w.done(who, detailReads, { source: one, after: null, limit: 9 })).items.map(({ of }) => of);
    assert.deepEqual(await log("adm"), [{ consent: all.consent }, { consent: about.consent }]);
    assert.deepEqual(await log("ann"), [{ consent: about.consent }]);
    // One that came by the secret has that for its evidence.
    value(await answer(w, {}));
    const [item] = await w.items("bo", { kind: "answer" });
    const { consent } = await w.done("bo", recordAnswer, { item: item?.item ?? "", reason: "their secret" });
    assert.equal(value(await evidence("bo", consent)).evidence, null);
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "an answer or a consent about an entry the caller may not see is absent": async (state, env) => {
    const w = await world(state, env);
    const first = await w.knocked("one", { secret: { own: SECRET } });
    const one = await w.sourceBy(first.receipt);
    await w.pulled("ann", first.receipt, [TIPS]);
    const { entry } = await w.disclosed("bo", one);
    await w.knocked("two", { secret: { own: SECRET } });
    const { ask } = await w.done("bo", askConsent, { source: one, to: show(entry) });
    refusedWith(await w.ask("cy", askConsent, { source: one, to: show(entry) }), "entry_unknown");
    await agreed(w, one, show(entry));
    value(await answer(w, { ask, answer: "withdraw" }));
    assert.deepEqual(await w.items("cy", { kind: "answer" }), []);
    assert.equal((await w.items("bo", { kind: "answer" })).length, 1);
    assert.equal((await w.done("cy", source, { source: one })).withdrawalWaiting, false);
    assert.deepEqual((await w.done("cy", consents, { source: one, after: null, limit: 9 })).items, []);
    assert.deepEqual(await shown(w, one, "public", "cy"), []);
    assert.equal((await shown(w, one)).length, 1);
  },

  // canon:f5684r — A consent covers one entry for one audience
  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  "what a source takes back is recorded though another entry took the place of the one it is about": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one } = await known(w);
    const hostile = { how: "hostile", claimedBy: "a rival paper", claimedOn: "2026-12-01" };
    const claim = await w.disclosed("ann", one, { revealing: hostile });
    await agreed(w, one, { confirm: claim.entry });
    const second = await w.disclosed("ann", one, { confirms: claim.entry });
    await w.disclosed("ann", one, { revealed: { kind: "mistaken" }, supersedes: claim.entry });
    w.clock.advance(MINUTE);
    await tookBack(w, one, { confirm: claim.entry });
    const { history } = await w.done("ann", source, { source: one });
    assert.equal(history.find(({ entry }) => entry === second.entry)?.confirmed, false);
    // Bo's entry is replaced by one learned from what cy may not see, so to cy it stands, shown until it is taken back.
    const name = await w.disclosed("bo", one);
    await agreed(w, one, show(name.entry));
    const { receipt } = await w.knocked("a second memo", { secret: { own: SECRET } });
    await w.pulled("ann", receipt, [TIPS]);
    await w.disclosed("ann", one, { supersedes: name.entry });
    assert.equal((await shown(w, one, "public", "cy")).length, 1);
    w.clock.advance(MINUTE);
    await tookBack(w, one, show(name.entry));
    assert.deepEqual(await shown(w, one, "public", "cy"), []);
    // To consent to it still takes one that stands, and what is no detail is none to take back.
    const now = { source: one, given: at(w.clock.now()), evidence: WORDS };
    refusedWith(await w.ask("ann", recordConsent, { ...now, to: show(name.entry) }), "entry_unknown");
    refusedWith(await w.ask("ann", recordWithdrawal, { ...now, of: { confirm: name.entry } }), "entry_unknown");
    refusedWith(await w.ask("ann", recordWithdrawal, { ...now, of: show("none" as EntryId) }), "entry_unknown");
  },
});
