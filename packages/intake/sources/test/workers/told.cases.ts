// What is told of who gave a document: what a member states, what a case may say, and what holds one.
import assert from "node:assert/strict";
import { admitRegisterPart, arrivalsOf, expungeDocument } from "@civicsmith/intake-capture";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ArrivalNamed,
  arrivalOfItem,
  attributionOf,
  attributionsChanged,
  type EntryId,
  giversStated,
  isShownGenuine,
  mayBeShown,
  recordAnswer,
  recordConsent,
  recordDisclosure,
  recordGiver,
  recordShownGenuine,
  recordWithdrawal,
  restsOf,
  sameGiver,
  sayKnowsSource,
  shownGenuineStated,
  source,
  withdrawalsWaiting,
  withdrawnOf,
} from "../../contract.ts";
import {
  at,
  type CallerName,
  DAY,
  DUES,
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

const PAGE = "https://records.example.gov/budget";
const NAMED_AT = { address: "https://news.example.com/who-spoke-up" } as const;
const agree = (w: World, one: string, entry: EntryId, audience: "team" | "public" = "public") =>
  w.done("ann", recordConsent, {
    source: one,
    to: { detail: { entry }, audience },
    given: at(w.clock.now()),
    evidence: WORDS,
  });
/** What a document stands on for the public, how many sources are told of, and which timestamps may be shown. */
const stands = async (w: World, document: string): Promise<readonly unknown[]> => {
  const { rests, sources, timestamps } = await w.attribution(document);
  return [rests, sources.length, timestamps];
};
const withdraw = (w: World) =>
  w.atDoor("answer_as_source", { secret: SECRET, ask: null, answer: "withdraw" }, "192.0.2.77").then(value);
const waiting = (w: World, ...documents: readonly string[]) => withdrawalsWaiting(w.sources, documents.map(id));
/** Records the withdrawal that waits. */
async function recorded(w: World): Promise<void> {
  const [item] = await w.items("ann", { kind: "answer", status: "new" });
  await w.done("ann", recordAnswer, { item: item?.item ?? "", reason: "their secret" });
}
const changed = (w: World, after: Parameters<typeof attributionsChanged>[1] = null) =>
  attributionsChanged(w.sources, after, 500);

export const Cases = casesObject({
  // canon:d5fzkw — Source and disclosure
  // canon:zaczyy — A source may be named or unnamed; a capture's stated source never changes
  // canon:hpw9ba — The capturing member is never recorded as the source
  "who gave a document is unstated until its bringer says, and the latest thing said governs": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("bo", "a letter");
    const arrived = at(w.clock.now());
    const seen = async (who: CallerName) => (await w.sourcesOf(who, document)).arrivals;
    assert.deepEqual(await seen("bo"), [{ arrived, own: true, gave: "unstated", source: null }]);
    const one = await w.given("bo", document, "someone_new");
    assert.deepEqual(await seen("cy"), [{ arrived, own: false, gave: "person", source: one }]);
    assert.equal((await w.done("cy", source, { source: one ?? "" })).rung, "unknown");
    w.clock.advance(MINUTE);
    assert.equal(await w.given("bo", document, "no_one"), null);
    assert.deepEqual(await seen("cy"), [{ arrived, own: false, gave: "no_one", source: null }]);
    const stated = await w.done("cy", giversStated, { document, after: null, limit: 1 });
    assert.deepEqual(stated.items, [{ arrived, source: null, by: "bo", at: at(w.clock.now()), reason: "I was there" }]);
    // Nobody but bo, who recorded them, sees a source whom nothing here came from any more, nor that one is left out.
    assert.equal(stated.next, null);
    const own = await w.done("bo", giversStated, { document, after: null, limit: 9 });
    assert.deepEqual(
      own.items.map((each) => each.source),
      [null, one],
    );
  },

  // canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
  // canon:d5fzkw — Source and disclosure
  "each arrival of the same bytes has its own giver, stated by who brought it, or once they left by anyone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "a letter");
    w.clock.advance(MINUTE);
    assert.equal(await w.bring("bo", "a letter"), document);
    w.clock.advance(MINUTE);
    assert.equal(await w.fetched("cy", PAGE, "a letter"), document);
    const [first, second, third] = arrivalsOf(w.capturing, id(document));
    const state_ = (who: CallerName, arrived: string | undefined) =>
      w.ask(who, recordGiver, { document, arrived: arrived ?? "", giver: "someone_new", reason: "I asked them" });
    refusedWith(await state_("bo", first?.at), "not_the_bringer");
    refusedWith(await state_("cy", third?.at), "not_given");
    refusedWith(await state_("bo", at(w.clock.now() + 1)), "arrival_unknown");
    refusedWith(await state_("bo", "then"), "arrival_unknown");
    value(await state_("ann", first?.at));
    assert.deepEqual(
      (await w.sourcesOf("cy", document)).arrivals.map(({ gave }) => gave),
      ["person", "unstated", "no_one"],
    );
    w.here.gone.add("bo");
    value(await state_("cy", second?.at));
    assert.deepEqual(
      (await w.sourcesOf("cy", document)).arrivals.map(({ gave }) => gave),
      ["person", "person", "no_one"],
    );
  },

  // canon:d5fzkw — Source and disclosure
  "nobody can state a giver of what was fetched, pulled, or made from another document": async (state, env) => {
    const w = await world(state, env);
    const page = await w.fetched("ann", PAGE, "a budget");
    const browsed = await w.browsed("ann", `${PAGE}/2`, "a table", null);
    const pulled = await w.pulled("ann", (await w.knocked("a memo")).receipt);
    const limited = await w.bring("ann", "a letter", { limitedTo: [TIPS] });
    const copy = await w.redacted("ann", limited, "a let");
    for (const document of [page, browsed, pulled, copy]) {
      const [arrival] = arrivalsOf(w.capturing, id(document));
      const giver = { document, arrived: arrival?.at ?? "", giver: "someone_new", reason: "x" } as const;
      refusedWith(await w.ask("ann", recordGiver, giver), "not_given");
    }
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a copy made from what the caller may not see says so, and never that nobody gave it": async (state, env) => {
    const w = await world(state, env);
    const limited = await w.bring("ann", "a letter", { limitedTo: [TIPS] });
    const one = await w.given("ann", limited, "someone_new");
    const copy = await w.redacted("ann", limited, "a let");
    assert.deepEqual(await w.sourcesOf("cy", copy), { arrivals: [], originUnseen: true });
    const { arrivals, originUnseen } = await w.sourcesOf("bo", copy);
    assert.deepEqual([arrivals.map((each) => each.source), originUnseen], [[one], false]);
    assert.deepEqual(await stands(w, copy), ["withheld", 1, "day_end"]);
    // It is judged on everything held, whoever asks.
    assert.equal((await w.attribution(copy, "public", "cy")).rests, "withheld");
    assert.equal(value(restsOf(w.sources, await w.as("cy"), id(copy), "public")), "withheld");
  },

  // canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
  "the rows kept of a register's file stand on whoever gave that file": async (state, env) => {
    const w = await world(state, env);
    const file = await w.bring("ann", "phone,name\n5,Roe\n");
    const one = await w.given("ann", file, "someone_new");
    async function* rows() {
      yield new TextEncoder().encode("name\nRoe\n");
    }
    const ann = await w.as("ann");
    const kept = value(
      await admitRegisterPart(
        w.capturing,
        ann,
        {
          route: "register_part",
          locator: { locator: "address", address: `${PAGE}/register.csv` },
          fetch: null,
          servedBy: null,
          fromDocument: id(file),
          file: sha256("phone,name\n5,Roe\n"),
          fileOf: "file",
          inside: null,
          fileAt: at(w.clock.now()) as Instant,
          dropped: ["phone"],
        },
        rows(),
        "Part 1.csv",
        ann.caller,
      ),
    );
    const { arrivals } = await w.sourcesOf("bo", kept.document);
    assert.deepEqual(
      arrivals.map((each) => each.source),
      [one],
    );
    assert.deepEqual(await stands(w, kept.document), ["withheld", 1, "day_end"]);
  },

  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
  // canon:bas156 — Published case
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "a knock's document stands on its sender, withheld with a fingerprint and a day until they may be named": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt, fingerprint } = await w.knocked("a memo", { secret: { own: SECRET } });
    const one = await w.sourceBy(receipt);
    await w.wait(2 * DAY);
    const document = await w.pulled("bo", receipt);
    const told = {
      source: one,
      receipts: [{ fingerprint, day: "2026-12-22" }],
      shown: [],
      withheld: "nothing_allows_naming",
      said: [],
    };
    const withheld = { rests: "withheld", sources: [told], timestamps: "day_end", genuine: null };
    assert.deepEqual(await w.attribution(document), withheld);
    assert.equal(JSON.stringify(withheld).includes(receipt), false);
    const { entry } = await w.disclosed("ann", one);
    assert.deepEqual(await w.attribution(document), withheld);
    await agree(w, one, entry, "team");
    assert.equal((await w.attribution(document)).rests, "withheld");
    assert.equal((await w.attribution(document, "team")).rests, "named");
    await agree(w, one, entry);
    assert.deepEqual(await w.attribution(document), {
      rests: "named",
      sources: [
        {
          ...told,
          shown: [{ detail: { entry }, is: "name", value: "Rosa Diaz", basis: "consent" }],
          withheld: null,
        },
      ],
      timestamps: "any",
      genuine: null,
    });
  },

  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  "each member's own latest word on whether they know a source is given to who publishes, and to no other member":
    async (state, env) => {
      const w = await world(state, env);
      const { receipt } = await w.knocked("a memo");
      const one = await w.sourceBy(receipt);
      const document = await w.pulled("ann", receipt);
      const saidOf = async () => (await w.attribution(document)).sources.map(({ said }) => said);
      const known = async (who: CallerName) => (await w.done(who, source, { source: one })).known;
      // To have recorded something of the source is not to have said that one knows them.
      await w.disclosed("ann", one, { knownTo: "member" });
      const { rung } = await w.done("cy", source, { source: one });
      assert.deepEqual([await saidOf(), await known("ann")], [[[]], null]);
      assert.deepEqual(await w.done("bo", sayKnowsSource, { source: one, knows: true }), {
        source: one,
        knows: true,
        at: at(w.clock.now()),
      });
      await w.done("ann", sayKnowsSource, { source: one, knows: false });
      const both = (bo: boolean) => [
        [
          { by: "ann", knows: false },
          { by: "bo", knows: bo },
        ],
      ];
      assert.deepEqual(await saidOf(), both(true));
      assert.deepEqual([await known("ann"), await known("bo"), await known("cy")], [false, true, null]);
      const seen = await w.done("cy", source, { source: one });
      assert.deepEqual([seen.rung, seen.history.length], [rung, 1]);
      await w.done("bo", sayKnowsSource, { source: one, knows: false });
      assert.deepEqual(await saidOf(), both(false));
      // Whoever has said it sees the source still, though nothing they may see came from it.
      await w.limited("ann", document, [TIPS]);
      assert.equal(await known("bo"), false);
      refusedWith(await w.ask("cy", source, { source: one }), "source_unknown");
    },

  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  "what shows a document genuine is told whole to members and to who publishes, and that it is so to every class":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.pulled("ann", (await w.knocked("a memo")).receipt, [TIPS]);
      const copy = await w.redacted("ann", document, "a me");
      const isShown = async (who: Parameters<typeof w.as>[0], of = document) =>
        isShownGenuine(w.sources, await w.as(who), id(of));
      const statements = async (limit = 9, after: string | null = null) =>
        w.done("ann", shownGenuineStated, { document, after, limit });
      assert.deepEqual([value(await isShown("ann")), (await statements()).items], [false, []]);
      const shown = { by: "issuer", who: "the county clerk", how: "it sent the same letter when asked" } as const;
      const first = await w.done("ann", recordShownGenuine, { document, shown, reason: "I asked the clerk" });
      assert.deepEqual(first, { shown, by: "ann", at: at(w.clock.now()), reason: "I asked the clerk" });
      assert.deepEqual((await w.attribution(document)).genuine, { shown, by: "ann" });
      for (const who of ["run", "ann", "away"] as const) assert.equal(value(await isShown(who)), true, who);
      refusedWith(await isShown("cy"), "document_unknown");
      // It holds of that document alone, and not of what was made from it.
      assert.deepEqual([value(await isShown("cy", copy)), (await w.attribution(copy)).genuine], [false, null]);
      w.clock.advance(MINUTE);
      const last = await w.done("ann", recordShownGenuine, { document, shown: null, reason: "It was another letter" });
      assert.deepEqual([value(await isShown("ann")), (await w.attribution(document)).genuine], [false, null]);
      const page = await statements(1);
      assert.deepEqual(page.items, [last]);
      assert.deepEqual(await statements(1, page.next), { items: [first], next: null });
      refusedWith(await w.ask("ann", shownGenuineStated, { document, after: "2", limit: 1 }), "position_malformed");
    },

  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  // canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
  "what a document stands on is judged by all its arrivals, and so are the timestamps that would tell the hour": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const page = await w.fetched("ann", PAGE, "a budget");
    assert.deepEqual(await stands(w, page), ["no_source", 0, "any"]);
    const letter = await w.bring("ann", "a letter");
    assert.deepEqual(await stands(w, letter), ["undetermined", 0, "day_end"]);
    const one = (await w.given("ann", letter, "someone_new")) ?? "";
    assert.deepEqual(await stands(w, letter), ["withheld", 1, "day_end"]);
    // A second giver of the same bytes, still to be said, and then one who may be named.
    w.clock.advance(MINUTE);
    await w.bring("bo", "a letter");
    assert.deepEqual(await stands(w, letter), ["undetermined", 1, "day_end"]);
    const { entry } = await w.disclosed("ann", one);
    await agree(w, one, entry);
    assert.deepEqual(await stands(w, letter), ["named", 1, "day_end"]);
    // The public copy tells nothing of anyone who gave it as well.
    w.clock.advance(HOUR);
    await w.fetched("cy", `${PAGE}/letter`, "a letter");
    assert.deepEqual(await stands(w, letter), ["no_source", 0, { since: at(w.clock.now()) }]);
    const made = await w.bring("ann", "a photo", {
      evidence: "recording",
      arrival: {
        came: "in_person",
        madeAt: at(w.clock.now()),
        deviceOrSetting: "my camera",
        custody: "mine",
        attestation: "I took it",
      },
    });
    assert.deepEqual(await stands(w, made), ["no_source", 0, "any"]);
    const counter = await w.bring("ann", "a leaflet");
    await w.given("ann", counter, "no_one");
    assert.deepEqual(await stands(w, counter), ["no_source", 0, "any"]);
  },

  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  "a detail already public is shown with where, unless a hostile party ever claimed one of its kind": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
    const one = await w.sourceBy(receipt);
    const document = await w.pulled("ann", receipt);
    const { entry } = await w.disclosed("ann", one, { knownTo: "public", publicAt: NAMED_AT });
    const name = { detail: { entry }, is: "name", value: "Rosa Diaz", basis: "already_public", where: NAMED_AT };
    assert.deepEqual(await w.done("cy", mayBeShown, { source: one, audience: "public" }), [name]);
    assert.deepEqual((await w.attribution(document)).sources[0]?.shown, [name]);
    const job = { kind: "attribute", attribute: "occupation", value: "an accountant" } as const;
    const page = await w.fetched("cy", PAGE, "staff list");
    await w.disclosed("ann", one, { revealed: job, knownTo: "public", publicAt: { document: page } });
    const kinds = async () => (await w.done("cy", mayBeShown, { source: one, audience: "public" })).map(({ is }) => is);
    assert.deepEqual(await kinds(), ["name", "occupation"]);
    // Known to the public with no citation, it is not shown.
    await w.disclosed("ann", one, { revealed: { ...job, attribute: "role" }, knownTo: "public" });
    assert.deepEqual(await kinds(), ["name", "occupation"]);
    const hostile = { how: "hostile", claimedBy: "a rival paper", claimedOn: "2026-12-01" };
    const claim = await w.disclosed("ann", one, { revealing: hostile, knownTo: "public" });
    assert.deepEqual(await kinds(), ["occupation"]);
    await w.disclosed("ann", one, { revealed: { kind: "mistaken" }, supersedes: claim.entry });
    assert.deepEqual(await kinds(), ["occupation"], "one ever recorded, standing or not");
    await agree(w, one, entry);
    assert.deepEqual(await kinds(), ["name", "occupation"]);
  },

  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what only some members were told is public is not told to a case's other readers": async (state, env) => {
    const w = await world(state, env);
    const first = await w.knocked("one", { secret: { own: SECRET } });
    const second = await w.knocked("two", { secret: { own: SECRET } });
    const one = await w.sourceBy(first.receipt);
    const limited = await w.pulled("ann", first.receipt, [TIPS]);
    await w.pulled("ann", second.receipt, [TIPS]);
    await w.disclosed("bo", one, { knownTo: "public", publicAt: NAMED_AT });
    const third = await w.knocked("three", { secret: { own: SECRET } });
    const open = await w.pulled("ann", third.receipt);
    assert.equal((await w.attribution(limited)).rests, "named");
    assert.equal((await w.attribution(open)).rests, "withheld");
  },

  // canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
  "what a document stands on is told to every class that may see it, and who gave it to a session alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.pulled("ann", (await w.knocked("a memo")).receipt, [DUES]);
    for (const who of ["run", "scheduler", "operator", "away"] as const) {
      const ctx = await w.as(who);
      refusedWith(attributionOf(w.sources, ctx, id(document), "public"), "document_unknown");
      const rests = restsOf(w.sources, ctx, id(document), "public");
      if (who === "run" || who === "away" || rests.ok) assert.equal(value(rests), "withheld", who);
    }
    refusedWith(attributionOf(w.sources, await w.as("bo"), id(document), "public"), "document_unknown");
    refusedWith(restsOf(w.sources, await w.as("bo"), id(document), "public"), "document_unknown");
  },

  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  // canon:54kb1a — A claim that two sources are one person does not merge them
  "two documents of one source, or of two said to be one person, are not independent": async (state, env) => {
    const w = await world(state, env);
    const pull = async (text: string, given: object = {}) => w.pulled("ann", (await w.knocked(text, given)).receipt);
    const [a, b] = [await pull("one", { secret: { own: SECRET } }), await pull("two", { secret: { own: SECRET } })];
    const [c, d] = [await pull("three"), await pull("four")];
    const page = await w.fetched("ann", PAGE, "a budget");
    const all = [a, b, c, d, page, a].map(id);
    assert.deepEqual(sameGiver(w.sources, all), [[a, b]]);
    const who = async (document: string) => (await w.sourcesOf("ann", document)).arrivals[0]?.source ?? "";
    const claim = { how: "hostile", claimedBy: "a rival paper", claimedOn: "2026-12-01" };
    await w.disclosed("ann", await who(d), { revealed: { kind: "link", to: await who(a) }, revealing: claim });
    assert.deepEqual(sameGiver(w.sources, all), [[a, b]]);
    const link = await w.disclosed("ann", await who(c), { revealed: { kind: "link", to: await who(a) } });
    await w.disclosed("ann", await who(c), { revealed: { kind: "link", to: await who(d) } });
    assert.equal(sameGiver(w.sources, all).length, 6, "each two of the four, through others too");
    await w.disclosed("ann", await who(c), { revealed: { kind: "mistaken" }, supersedes: link.entry });
    assert.deepEqual(sameGiver(w.sources, all), [
      [a, b],
      [c, d],
    ]);
    // One that also came from no person rests on nobody.
    await w.fetched("cy", `${PAGE}/two`, "two");
    assert.deepEqual(sameGiver(w.sources, all), [[c, d]]);
  },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "a waiting withdrawal holds what its source gave, whatever is stated of the giver meanwhile, until it is recorded":
    async (state, env) => {
      const w = await world(state, env);
      const knocked = await w.knocked("a memo", { secret: { own: SECRET } });
      const one = await w.sourceBy(knocked.receipt);
      const memo = await w.pulled("ann", knocked.receipt);
      const letter = await w.bring("ann", "a letter");
      await w.given("ann", letter, { source: one });
      const before = await w.bring("ann", "an old letter");
      await w.given("ann", before, { source: one });
      w.clock.advance(MINUTE);
      await w.given("ann", before, "someone_new");
      const other = await w.bring("ann", "another");
      await w.given("ann", other, "someone_new");
      assert.deepEqual(waiting(w, memo, letter, before, other), []);
      w.clock.advance(MINUTE);
      await withdraw(w);
      assert.deepEqual(waiting(w, memo, letter, before, other, memo), [memo, letter]);
      // Said meanwhile to be from somebody else, or from nobody, it is held still.
      w.clock.advance(MINUTE);
      await w.given("ann", letter, "no_one");
      assert.equal((await w.attribution(letter)).rests, "no_source");
      assert.deepEqual(waiting(w, letter), [letter]);
      await w.given("ann", other, { source: one });
      await w.given("ann", other, "someone_new");
      assert.deepEqual(waiting(w, other), [other]);
      // A public copy names nobody, and is not held.
      await w.fetched("cy", PAGE, "a memo");
      assert.deepEqual(waiting(w, memo, letter), [letter]);
      await recorded(w);
      assert.deepEqual(waiting(w, memo, letter, before, other), []);
    },

  // canon:f5684r — A consent covers one entry for one audience
  "a recorded withdrawal stands on what its source gave until then, and ends by a later consent to be named": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const knocked = await w.knocked("a memo", { secret: { own: SECRET } });
    const one = await w.sourceBy(knocked.receipt);
    const memo = await w.pulled("ann", knocked.receipt, [DUES]);
    const letter = await w.bring("ann", "a letter");
    await w.given("ann", letter, { source: one });
    const { entry } = await w.disclosed("ann", one);
    const role = { revealed: { kind: "attribute", attribute: "role", value: "a clerk" } };
    const other = await w.disclosed("ann", one, role);
    const byItem = (item: string) => ({ item: id(item) });
    const arrivals = arrivalsOf(w.capturing, id(letter)).map(({ at: then, by }) => ({ of: id(letter), at: then, by }));
    const [first] = arrivals.map((arrival) => ({ ...arrival, given: arrival.at }));
    const says = async (
      document: string,
      arrival: ArrivalNamed | undefined,
      audience: "team" | "public" = "public",
      who: CallerName = "ann",
    ) =>
      withdrawnOf(
        w.sources,
        await w.as(who),
        { document: id(document), arrival: arrival ?? assert.fail("it never arrived") },
        audience,
      );
    const both = async () => [value(await says(memo, byItem(knocked.receipt))), value(await says(letter, first))];
    const tookBack = (of: object | "everything") =>
      w.done("ann", recordWithdrawal, { source: one, of, given: at(w.clock.now()), evidence: WORDS } as never);

    await tookBack({ detail: { entry: other.entry }, audience: "team" });
    assert.deepEqual(await both(), ["none", "none"]);
    await agree(w, one, entry);
    w.clock.advance(MINUTE);
    await tookBack({ detail: { entry }, audience: "public" });
    assert.deepEqual([await both(), value(await says(letter, first, "team"))], [["stands", "stands"], "none"]);
    w.clock.advance(MINUTE);
    await agree(w, one, entry);
    assert.deepEqual(await both(), ["ended", "ended"]);

    w.clock.advance(MINUTE);
    await withdraw(w);
    assert.deepEqual(await both(), ["ended", "ended"]);
    await recorded(w);
    assert.deepEqual(await both(), ["stands", "stands"]);
    for (const who of ["run", "scheduler"] as const)
      assert.equal(value(await says(letter, first, "public", who)), "stands", who);
    refusedWith(await says(memo, byItem(knocked.receipt), "public", "bo"), "document_unknown");
    assert.equal(value(await says(letter, byItem(knocked.receipt))), "none");
  },

  // canon:f5684r — A consent covers one entry for one audience
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a withdrawal is told of the arrival asked of alone, however else its bytes came, and once they are expunged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const knocked = await w.knocked("a memo", { secret: { own: SECRET } });
    const one = await w.sourceBy(knocked.receipt);
    const memo = await w.pulled("ann", knocked.receipt);
    const letter = await w.bring("ann", "a letter");
    await w.given("ann", letter, { source: one });
    w.clock.advance(MINUTE);
    assert.equal(await w.bring("ann", "a letter"), letter);
    const says = async (document: string, arrival: ArrivalNamed) =>
      value(withdrawnOf(w.sources, await w.as("ann"), { document: id(document), arrival }, "public"));
    const letters = async () => {
      const found: string[] = [];
      for (const { at: then, by } of came)
        found.push(await says(letter, { of: id(letter), at: then, by, given: then }));
      return found;
    };
    const came = [...arrivalsOf(w.capturing, id(letter))];
    const states = (nth: number, giver: object | string) =>
      w.done("ann", recordGiver, { document: letter, arrived: came[nth]?.at, giver, reason: "I asked" } as never);
    await states(1, "someone_new");
    w.clock.advance(MINUTE);
    const given = at(w.clock.now());
    await w.done("ann", recordWithdrawal, { source: one, of: "everything", given, evidence: WORDS } as never);
    assert.deepEqual(await letters(), ["stands", "none"]);

    // The same source gives both again, and both are found in public.
    w.clock.advance(MINUTE);
    const again = await w.knocked("a memo", { secret: { own: SECRET } });
    assert.equal(await w.pulled("ann", again.receipt), memo);
    await w.bring("ann", "a letter");
    came.push(...arrivalsOf(w.capturing, id(letter)).slice(came.length));
    await states(2, { source: one });
    await w.fetched("cy", PAGE, "a memo");
    await w.fetched("cy", `${PAGE}/letter`, "a letter");
    const memos = async () => [
      await says(memo, { item: id(knocked.receipt) }),
      await says(memo, { item: id(again.receipt) }),
    ];
    assert.deepEqual(
      [await memos(), await letters()],
      [
        ["stands", "none"],
        ["stands", "none", "none"],
      ],
    );
    // Each item is told apart by its arrival; one that waits has none.
    const itsOwn = arrivalsOf(w.capturing, id(memo)).slice(0, 2);
    assert.deepEqual(
      [knocked, again].map(({ receipt }) => arrivalOfItem(w.sources, id(receipt))),
      itsOwn.map(({ at: then, by }) => ({ of: memo, at: then, by })),
    );
    assert.equal(arrivalOfItem(w.sources, id((await w.knocked("a third memo", {})).receipt)), null);
    // Brought in later than it was given: its giver withdrew between the two.
    const [, , third] = came;
    const { at: then, by } = third ?? assert.fail("it came three times");
    assert.equal(await says(letter, { of: id(letter), at: then, by, given }), "stands");

    for (const document of [memo, letter])
      await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "asked" } as never);
    await w.settle();
    assert.deepEqual(
      [await memos(), await letters()],
      [
        ["stands", "none"],
        ["stands", "none", "none"],
      ],
    );
  },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "a withdrawal holds a publisher who may not see it, and one whose documents are gone can still be recorded": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
    const limited = await w.pulled("ann", receipt, [TIPS]);
    const copy = await w.redacted("ann", limited, "a me");
    await withdraw(w);
    assert.deepEqual(await w.items("cy", { kind: "answer" }), []);
    assert.deepEqual(waiting(w, copy), [copy]);
    await w.done("ann", expungeDocument, {
      document: limited,
      ground: { ground: "unlawful_to_hold" },
      reason: "found out",
    });
    await w.settle();
    assert.deepEqual(waiting(w, copy), [copy]);
    assert.deepEqual(await w.items("cy", { kind: "answer" }), []);
    // Who could see the document last sees the item and the withdrawal still.
    assert.equal((await w.itemOf("bo", receipt)).status, "expunged");
    await recorded(w);
    assert.deepEqual(waiting(w, copy), []);
    assert.equal((await w.attribution(copy)).rests, "withheld", "the copy still stands on who gave its original");
  },

  // canon:f5684r — A consent covers one entry for one audience
  "the feed names each document of which something may have changed, and what was made from it": async (state, env) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
    const one = await w.sourceBy(receipt);
    const limited = await w.pulled("ann", receipt, [TIPS]);
    const copy = await w.redacted("ann", limited, "a me");
    await w.settle();
    let { next } = changed(w);
    const since = async (act: () => Promise<unknown>): Promise<readonly string[]> => {
      await act();
      await w.settle();
      const read = changed(w, next);
      next = read.next;
      assert.deepEqual(changed(w, next), { changed: [], next });
      return [...new Set(read.changed.map(({ document }) => document))].sort();
    };
    const both = [limited, copy].sort();
    let entry = "" as EntryId;
    assert.deepEqual(await since(async () => ({ entry } = await w.disclosed("ann", one))), both);
    assert.deepEqual(await since(() => agree(w, one, entry)), both);
    assert.deepEqual(await since(() => withdraw(w)), both);
    assert.deepEqual(await since(() => recorded(w)), both);
    const taken = { source: one, of: "everything", given: at(w.clock.now()), evidence: WORDS } as const;
    assert.deepEqual(await since(() => w.done("ann", recordWithdrawal, taken)), both);
    const know = () => w.done("ann", sayKnowsSource, { source: one, knows: true });
    assert.deepEqual([await since(know), await since(know)], [both, []]);
    const shown = { by: "other", who: "a reader", how: "they hold the first print" } as const;
    const say = (given: typeof shown | null) => () =>
      w.done("ann", recordShownGenuine, { document: copy, shown: given, reason: "asked" });
    assert.deepEqual([await since(say(null)), await since(say(shown)), await since(say(null))], [[], [copy], [copy]]);
    const letter = await w.bring("ann", "a letter");
    assert.deepEqual(await since(() => w.given("ann", letter, "no_one")), [letter]);
    assert.equal(attributionsChanged(w.sources, null, 1).changed.length, 1);
  },

  // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "two knocks of the same bytes pulled by one member in one instant are each their own source's": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const knocks = [await w.knocked("a memo"), await w.knocked("a memo", { secret: { own: SECRET } })];
    const [first, second] = knocks as [(typeof knocks)[0], (typeof knocks)[0]];
    // The one that came last is pulled first, so that neither order stands for the other.
    const document = await w.pulled("ann", second.receipt);
    assert.equal(await w.pulled("ann", first.receipt), document);
    const { sources } = await w.attribution(document);
    const told = await Promise.all(
      knocks.map(async ({ receipt, fingerprint }) => [await w.sourceBy(receipt), [fingerprint]]),
    );
    assert.deepEqual(
      sources.map((each) => [each.source, each.receipts.map(({ fingerprint }) => fingerprint)]),
      told.sort(([a], [b]) => (String(a) < String(b) ? -1 : 1)),
    );
    await withdraw(w);
    assert.deepEqual(waiting(w, document), [document]);
  },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  "the feed names a document that came again, unless no person ever gave it, and wakes for nothing else": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const memo = await w.pulled("ann", (await w.knocked("a memo")).receipt);
    const page = await w.fetched("ann", PAGE, "a budget");
    await w.fetched("ann", `${PAGE}/2`, "a table");
    await w.settle();
    let { next } = changed(w);
    const since = async (act: () => Promise<unknown>): Promise<readonly string[]> => {
      w.clock.advance(MINUTE);
      await act();
      await w.settle();
      const read = changed(w, next);
      next = read.next;
      return [...new Set(read.changed.map(({ document }) => document))];
    };
    assert.deepEqual(await stands(w, memo), ["withheld", 1, "day_end"]);
    assert.deepEqual(await since(() => w.fetched("cy", `${PAGE}/memo`, "a memo")), [memo]);
    assert.deepEqual(await stands(w, memo), ["no_source", 0, { since: arrivalsOf(w.capturing, id(memo))[1]?.at }]);
    assert.deepEqual(await stands(w, page), ["no_source", 0, "any"]);
    assert.deepEqual(await since(() => w.bring("bo", "a budget")), [page]);
    assert.deepEqual(await stands(w, page), ["no_source", 0, { since: arrivalsOf(w.capturing, id(page))[0]?.at }]);
    assert.deepEqual(await since(() => w.fetched("cy", `${PAGE}/2`, "a table")), []);
    assert.ok((w.alarm() ?? Number.POSITIVE_INFINITY) > w.clock.now(), "what was read is not due again");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "limiting or opening what a public detail was learned from is told of all its source gave": async (state, env) => {
    const w = await world(state, env);
    const letter = await w.bring("ann", "a letter");
    const one = (await w.given("ann", letter, "someone_new")) ?? "";
    await w.disclosed("ann", one, { knownTo: "public", publicAt: NAMED_AT });
    const memo = await w.bring("ann", "a memo");
    await w.given("ann", memo, { source: one });
    await w.settle();
    let { next } = changed(w);
    const since = async (act: () => Promise<unknown>): Promise<readonly string[]> => {
      w.clock.advance(MINUTE);
      await act();
      await w.settle();
      const read = changed(w, next);
      next = read.next;
      return [...new Set(read.changed.map(({ document }) => document))].sort();
    };
    assert.equal((await w.attribution(memo)).rests, "named");
    assert.deepEqual(await since(() => w.limited("ann", letter, [TIPS])), [letter, memo].sort());
    assert.equal((await w.attribution(memo)).rests, "withheld");
    assert.deepEqual(await since(() => w.opened("ann", letter)), [letter, memo].sort());
    assert.equal((await w.attribution(memo)).rests, "named");
  },

  // canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
  "a copy made from two documents is told of, and what cites it flagged, for the source of either": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [first, second] = [await w.knocked("a long letter"), await w.knocked("a longer letter")];
    const [one, two] = [await w.pulled("ann", first.receipt, [TIPS]), await w.pulled("ann", second.receipt, [TIPS])];
    const copy = await w.redacted("ann", one, "a letter");
    await w.settle();
    assert.equal(await w.redacted("ann", two, "a letter"), copy);
    await w.settle();
    const { next } = changed(w);
    await w.disclosed("ann", await w.sourceBy(second.receipt));
    await w.settle();
    const told = [...new Set(changed(w, next).changed.map(({ document }) => document))].sort();
    assert.deepEqual(told, [two, copy].sort());
    assert.deepEqual([...(await w.flagged())].sort(), [two, copy].sort());
  },

  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "what a person gave is no public place for a detail, though the record fetched it too, whichever came first": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a speech", { secret: { own: SECRET } });
    const one = await w.sourceBy(receipt);
    const own = await w.pulled("ann", receipt);
    assert.equal(await w.fetched("cy", PAGE, "a speech"), own);
    const named = { source: one, revealing: { how: "source" }, knownTo: "public", evidence: WORDS } as const;
    const rest = { revealed: { kind: "name", value: "Rosa Diaz" }, readers: ["ann"], supersedes: null, confirms: null };
    const cite = (document: string) =>
      w.ask("ann", recordDisclosure, { ...named, ...rest, publicAt: { document } } as never);
    refusedWith(await cite(own), "evidence_missing");
    const page = await w.fetched("cy", `${PAGE}/staff`, "staff list");
    value(await cite(page));
    const shown = async () => (await w.done("cy", mayBeShown, { source: one, audience: "public" })).length;
    assert.equal(await shown(), 1);
    // Once anyone brings the same bytes in, it may be the source who gave them.
    await w.settle();
    const { next } = changed(w);
    await w.bring("bo", "staff list");
    await w.settle();
    assert.equal(await shown(), 0);
    const told = [...new Set(changed(w, next).changed.map(({ document }) => document))].sort();
    assert.deepEqual(told, [own, page].sort());
    await w.done("bo", recordGiver, {
      document: page,
      arrived: arrivalsOf(w.capturing, id(page))[1]?.at ?? "",
      giver: "no_one",
      reason: "I printed it",
    });
    assert.equal(await shown(), 1);
  },
});
