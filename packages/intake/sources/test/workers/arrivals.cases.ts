// What is answered of one arrival by its name: which arrivals of a document a person gave, and whether whoever gave one
// of them has taken it back, however many ways the same bytes came.
import assert from "node:assert/strict";
import { archiveEntries } from "@civicsmith/intake-gathering";
import { fileItem, type InboxHold, receiveItem } from "@civicsmith/intake-inbox";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ArrivalGiven,
  arrivalsGiven,
  attributionsChanged,
  daysGiven,
  mayBeShown,
  recordAnswer,
  recordConsent,
  recordGiver,
  recordWithdrawal,
  sameGiver,
  withdrawalsWaiting,
  withdrawnOf,
} from "../../contract.ts";
import {
  at,
  bytesOf,
  type CallerName,
  DAY,
  DUES,
  HOUR,
  id,
  MINUTE,
  moved,
  refusedWith,
  SECRET,
  STATED,
  TIPS,
  value,
  WORDS,
  type World,
  world,
} from "./support.ts";

const PAGE = "https://records.example.gov/budget";

const given = async (w: World, document: string, who: CallerName = "ann") =>
  value(arrivalsGiven(w.sources, await w.as(who), id(document)));
const arrivals = async (w: World, document: string): Promise<readonly ArrivalGiven[]> =>
  (await given(w, document)).arrivals;

type Asked = { readonly given?: string; readonly audience?: "team" | "public"; readonly who?: CallerName };
const asked = async (w: World, document: string, arrival: string, how: Asked = {}) => {
  const of = { document: id(document), arrival: id(arrival), given: (how.given ?? null) as Instant | null };
  return withdrawnOf(w.sources, await w.as(how.who ?? "ann"), of, how.audience ?? "public");
};
const answered = async (w: World, document: string, arrival: string, how: Asked = {}) =>
  value(await asked(w, document, arrival, how)).withdrawn;
/** What is answered of each arrival named, in their order. */
const each = async (w: World, document: string, names: readonly string[]): Promise<readonly string[]> => {
  const found: string[] = [];
  for (const name of names) found.push(await answered(w, document, name));
  return found;
};

/** A person who can be met again: their secret, and their source. */
type Person = { readonly secret: string; readonly source: string };
async function person(w: World, name: string, secret = `the secret of ${name}, a sender`): Promise<Person> {
  const { receipt } = await w.knocked(`hello from ${name}`, { secret: { own: secret } });
  return { secret, source: await w.sourceBy(receipt) };
}
const withdraw = async (w: World, { secret }: Person) =>
  value(await w.atDoor("answer_as_source", { secret, ask: null, answer: "withdraw" }, "192.0.2.77"));
async function recorded(w: World): Promise<void> {
  const [item] = await w.items("ann", { kind: "answer", status: "new" });
  await w.done("ann", recordAnswer, { item: item?.item ?? "", reason: "their secret" });
}
const tookBack = (w: World, { source }: Person, of: object | "everything" = "everything") =>
  w.done("ann", recordWithdrawal, { source, of, given: at(w.clock.now()), evidence: WORDS } as never);
const expunged = async (w: World, document: string) => {
  await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "asked" });
  await w.settle();
};

/** Says who gave an arrival, by the document and the instant it is answered with. */
const says = (w: World, one: ArrivalGiven | undefined, giver: object | "someone_new" | "no_one", who: CallerName) => {
  const { of, at: arrived } = one ?? assert.fail("there is no such arrival");
  return w.done(who, recordGiver, { document: of, arrived, giver, reason: "I met them" } as never);
};
/** States the one arrival still unstated to be a person's, and answers the document. */
async function from(w: World, document: string, { source }: Person, who: CallerName): Promise<string> {
  const unstated = (await arrivals(w, document)).filter(({ gave }) => gave === "unstated");
  assert.equal(unstated.length, 1);
  await says(w, unstated[0], { source }, who);
  return document;
}

/** An archive of text files, a TAR. */
const archive = (name: string, text: string, ...more: readonly (readonly [string, string])[]): string =>
  `${[[name, text] as const, ...more].map(([each, holds]) => entryOf(each, holds)).join("")}${"\0".repeat(1024)}`;
function entryOf(name: string, text: string): string {
  const octal = (number: number, digits: number) => `${number.toString(8).padStart(digits, "0")}\0`;
  const [before, after] = [
    `${name.padEnd(100, "\0")}${octal(0o644, 7)}${octal(0, 7)}${octal(0, 7)}${octal(text.length, 11)}${octal(0, 11)}`,
    `0${"\0".repeat(100)}ustar\x0000${"\0".repeat(247)}`,
  ];
  const sum = [...`${before}${" ".repeat(8)}${after}`].reduce((all, one) => all + one.charCodeAt(0), 0);
  const body = text.padEnd(Math.ceil(text.length / 512) * 512, "\0");
  return `${before}${octal(sum, 6)} ${after}${body}`;
}
/** The documents of the files cut from an archive, in their order. */
async function cutFrom(w: World, who: CallerName, document: string): Promise<readonly string[]> {
  await w.settle();
  const { entries } = await w.done(who, archiveEntries, { document, state: null, after: null, limit: 9 });
  return entries.items.map(({ state }) => {
    if (state.entry !== "filed" && state.entry !== "already_held") assert.fail(JSON.stringify(entries));
    return state.document ?? assert.fail("the file is not seen");
  });
}
/** Has a member bring in an archive that holds a file, answering the archive's document and the file's. */
async function packed(
  w: World,
  who: CallerName,
  name: string,
  text: string,
  stated: Parameters<World["bring"]>[2] = {},
) {
  const whole = await w.bring(who, archive(name, text), stated);
  const [file] = await cutFrom(w, who, whole);
  return { whole, file: file ?? assert.fail("the archive is empty") };
}

/** Has a person's sending of a text brought into the record, answering its document. */
type Way = (w: World, hold: InboxHold, text: string, by: Person) => Promise<string>;
const uploaded =
  (who: CallerName): Way =>
  async (w, _hold, text, by) =>
    from(w, await w.bring(who, text), by, who);
const knocked: Way = async (w, _hold, text, { secret }) =>
  w.pulled("ann", (await w.knocked(text, { secret: { own: secret } })).receipt);
const sentIn: Way = async (w, hold, text, by) => {
  const file = { file: bytesOf(text), name: "reply.txt", mediaType: null };
  const sent = { words: "a reply", contact: null, file };
  const { receipt } = value(await receiveItem(hold, await w.as("operator"), "case 1", sent, null));
  const filed = value(await fileItem(hold, await w.as("bo"), receipt, STATED));
  // The item's own arrival has one name, whoever asks for it and by which way.
  assert.equal(value(await fileItem(hold, await w.as("ann"), receipt, STATED)).arrival, filed.arrival);
  const unstated = (await arrivals(w, filed.document)).filter(({ gave }) => gave === "unstated");
  assert.deepEqual(
    unstated.map(({ arrival, throughInbox }) => [arrival, throughInbox]),
    [[filed.arrival, true]],
  );
  return from(w, filed.document, by, "bo");
};
const inArchive =
  (who: CallerName, name: string): Way =>
  async (w, _hold, text, by) => {
    const { whole, file } = await packed(w, who, name, text);
    await from(w, whole, by, who);
    return file;
  };

const TWICE: readonly (readonly [string, Way, Way])[] = [
  ["two uploads by one member", uploaded("ann"), uploaded("ann")],
  ["uploads by two members", uploaded("ann"), uploaded("bo")],
  ["two knocks", knocked, knocked],
  ["a knock and an upload", knocked, uploaded("bo")],
  ["another package's item and a knock", sentIn, knocked],
  ["two items of another package", sentIn, sentIn],
  ["an upload and a file of an archive", uploaded("ann"), inArchive("bo", "one.txt")],
  ["the files of two archives", inArchive("ann", "one.txt"), inArchive("bo", "two.txt")],
];

export const Cases = casesObject({
  // canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
  // canon:f5684r — A consent covers one entry for one audience
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "however the same bytes came twice, each giver's withdrawal is of their own arrival, waiting and recorded": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const hold = w.bind({ bytesMax: 5000 });
    for (const [way, first, second] of TWICE) {
      await w.wait(DAY);
      const [one, two] = [await person(w, `one, ${way}`), await person(w, `two, ${way}`)];
      const text = `a letter, by ${way}`;
      const document = await first(w, hold, text, one);
      w.clock.advance(1);
      assert.equal(await second(w, hold, text, two), document, way);
      const { arrivals: both, whole } = await given(w, document);
      assert.deepEqual([both.map(({ gave }) => gave), whole], [["person", "person"], true], way);
      const names = both.map(({ arrival }) => arrival);
      assert.equal(new Set(names).size, 2, way);
      const answers = [await each(w, document, names)];
      for (const giver of [one, two])
        for (const act of [() => withdraw(w, giver), () => recorded(w)]) {
          w.clock.advance(MINUTE);
          await act();
          answers.push(await each(w, document, names));
        }
      assert.deepEqual(
        answers,
        [
          ["none", "none"],
          ["waits", "none"],
          ["stands", "none"],
          ["stands", "waits"],
          ["stands", "stands"],
        ],
        way,
      );
    }
  },

  // canon:f5684r — A consent covers one entry for one audience
  "what one source sent before they withdrew is taken back, and what they send again is not": async (state, env) => {
    const w = await world(state, env);
    const one = await person(w, "one", SECRET);
    const sent = await w.knocked("a memo", { secret: { own: SECRET } });
    const letter = await w.bring("ann", "a letter");
    await from(w, letter, one, "ann");
    w.clock.advance(HOUR);
    const between = at(w.clock.now());
    await tookBack(w, one);
    w.clock.advance(HOUR);
    // Pulled and brought in only now, the one was sent and the other given before they withdrew.
    const memo = await w.pulled("ann", sent.receipt);
    assert.equal(await w.bring("ann", "a letter"), letter);
    await from(w, letter, one, "ann");
    const [first] = await arrivals(w, memo);
    assert.deepEqual([first?.reached, first?.at], [sent.received, at(w.clock.now())]);
    const again = await w.knocked("a memo", { secret: { own: SECRET } });
    assert.equal(await w.pulled("ann", again.receipt), memo);
    assert.deepEqual(
      await each(
        w,
        memo,
        (await arrivals(w, memo)).map(({ arrival }) => arrival),
      ),
      ["stands", "none"],
    );
    const names = (await arrivals(w, letter)).map(({ arrival }) => arrival);
    assert.deepEqual(await each(w, letter, names), ["stands", "none"]);
    const last = names[1] ?? "";
    assert.equal(await answered(w, letter, last, { given: between }), "stands");
    assert.equal(await answered(w, letter, names[0] ?? "", { given: at(w.clock.now()) }), "stands");
    // One that waits holds even what was sent since, until it is recorded.
    w.clock.advance(MINUTE);
    await withdraw(w, one);
    assert.equal(await answered(w, letter, last), "waits");
  },

  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  "one that stands is told with the day it was first made on, or last for what was given between the two": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await person(w, "one", SECRET);
    const [before, between] = [await w.bring("ann", "a letter"), await w.bring("ann", "a note")];
    w.clock.advance(HOUR);
    await withdraw(w, one);
    w.clock.advance(DAY);
    const then = at(w.clock.now());
    assert.equal(await w.bring("ann", "a note"), between);
    for (const document of [before, between])
      for (const arrived of await arrivals(w, document)) await says(w, arrived, { source: one.source }, "ann");
    w.clock.advance(DAY);
    await withdraw(w, one);
    const told = async () => {
      const found = [];
      for (const document of [before, between])
        for (const { arrival } of await arrivals(w, document)) found.push(value(await asked(w, document, arrival)));
      return found;
    };
    assert.deepEqual(await told(), Array(3).fill({ withdrawn: "waits", day: null }));
    await recorded(w);
    // A withdrawal made later still moves the day of nothing that an earlier one took back.
    w.clock.advance(DAY);
    await tookBack(w, one);
    assert.equal(then.slice(0, 10), "2026-12-23");
    assert.deepEqual(
      (await told()).map(({ day }) => day),
      ["2026-12-22", "2026-12-22", "2026-12-24"],
    );
  },

  // canon:f5684r — A consent covers one entry for one audience
  "only a withdrawal of a name, a pseudonym or everything counts, for its audience, until a later consent": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await person(w, "one", SECRET);
    const letter = await from(w, await w.bring("ann", "a letter"), one, "ann");
    const [{ arrival } = assert.fail("it never arrived")] = await arrivals(w, letter);
    const { entry } = await w.disclosed("ann", one.source);
    const role = await w.disclosed("ann", one.source, {
      revealed: { kind: "attribute", attribute: "role", value: "a clerk" },
    });
    const told = async () => [
      await answered(w, letter, arrival, { audience: "team" }),
      await answered(w, letter, arrival),
    ];
    const consents = (detail: object | "pseudonym", audience: "team" | "public") =>
      w.done("ann", recordConsent, {
        source: one.source,
        to: { detail, audience },
        given: at(w.clock.now()),
        evidence: WORDS,
      } as never);
    const pseudonym = { detail: "pseudonym", audience: "team" };
    const steps: readonly (readonly [() => Promise<unknown>, string, string])[] = [
      [() => tookBack(w, one, { detail: { entry: role.entry }, audience: "team" }), "none", "none"],
      [() => tookBack(w, one, { detail: { entry }, audience: "public" }), "none", "stands"],
      [() => consents("pseudonym", "public"), "none", "stands"],
      [() => consents({ entry }, "team"), "none", "stands"],
      [() => consents({ entry }, "public"), "none", "ended"],
      [() => tookBack(w, one, pseudonym), "stands", "stands"],
      [() => consents("pseudonym", "team"), "ended", "stands"],
      [() => consents("pseudonym", "public"), "ended", "ended"],
      [() => tookBack(w, one), "stands", "stands"],
      [() => consents("pseudonym", "public"), "stands", "stands"],
      [() => consents({ entry }, "public"), "ended", "ended"],
      // That consent was the only one left, for the team too.
      [() => tookBack(w, one, { detail: { entry }, audience: "public" }), "stands", "stands"],
    ];
    for (const [step, [act, team, everyone]] of steps.entries()) {
      w.clock.advance(MINUTE);
      await act();
      assert.deepEqual(await told(), [team, everyone], `step ${step}`);
    }
  },

  // canon:d5fzkw — Source and disclosure
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "what was fetched or that nobody gave is no arrival given, and neither moves what waits for one that was": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await person(w, "one", SECRET);
    const letter = await w.bring("ann", "a letter");
    const [{ arrival } = assert.fail("it never arrived")] = await arrivals(w, letter);
    assert.deepEqual(await arrivals(w, letter), [
      {
        arrival,
        of: letter,
        at: at(w.clock.now()),
        reached: at(w.clock.now()),
        throughInbox: false,
        own: true,
        fromCopy: false,
        gave: "unstated",
      },
    ]);
    assert.equal(await answered(w, letter, arrival), "unstated");
    await from(w, letter, one, "ann");
    w.clock.advance(MINUTE);
    await w.fetched("cy", PAGE, "a letter");
    await withdraw(w, one);
    assert.deepEqual(
      (await arrivals(w, letter)).map((seen) => [seen.arrival, seen.gave]),
      [[arrival, "person"]],
    );
    // A case names nobody by a public copy, and is not held; what this person sent is.
    assert.deepEqual(withdrawalsWaiting(w.sources, [id(letter)]), []);
    assert.equal(await answered(w, letter, arrival), "waits");
    const [stated] = await arrivals(w, letter);
    await says(w, stated, "no_one", "ann");
    assert.deepEqual((await given(w, letter)).arrivals, []);
    assert.equal(await answered(w, letter, arrival), "waits");
    await recorded(w);
    assert.equal(await answered(w, letter, arrival), "none");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "arrivals are told to a member's session alone, and never one of a document they may not see": async (state, env) => {
    const w = await world(state, env);
    const one = await person(w, "one", SECRET);
    const limited = await from(w, await w.bring("ann", "a letter", { limitedTo: [TIPS] }), one, "ann");
    const other = await w.bring("ann", "another", { limitedTo: [DUES] });
    const copy = await w.redacted("ann", limited, "a let");
    const { arrivals: all, whole } = await given(w, copy, "bo");
    assert.deepEqual([all.map(({ of, own }) => [of, own]), whole], [[[limited, false]], true]);
    assert.deepEqual(await given(w, copy, "cy"), { arrivals: [], whole: false });
    for (const who of ["away", "run", "scheduler", "operator"] as const)
      refusedWith(arrivalsGiven(w.sources, await w.as(who), id(copy)), "document_unknown");
    refusedWith(arrivalsGiven(w.sources, await w.as("cy"), id(limited)), "document_unknown");
    // The package that states a case's instants is told the days without anybody's sight.
    const today = at(w.clock.now()).slice(0, 10);
    assert.deepEqual(daysGiven(w.sources, id(copy)), { days: [today], whole: true });
    await tookBack(w, one);
    const name = all[0]?.arrival ?? "";
    for (const who of ["cy", "away", "run", "scheduler"] as const)
      assert.equal(await answered(w, copy, name, { who }), "stands", who);
    refusedWith(await asked(w, limited, name, { who: "cy" }), "document_unknown");
    const [elsewhere] = await arrivals(w, other);
    refusedWith(await asked(w, copy, elsewhere?.arrival ?? ""), "arrival_unknown");
    refusedWith(await asked(w, copy, "no name at all"), "arrival_unknown");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:d5fzkw — Source and disclosure
  "a file that came again in a limited archive is told to whoever sees that, and is whole for nobody else": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two] = [await person(w, "one"), await person(w, "two")];
    const letter = await from(w, await w.bring("ann", "a letter"), one, "ann");
    // The file has a copy of its own, whose original so came untold.
    const copy = await w.redacted("ann", letter, "a let");
    w.clock.advance(MINUTE);
    const { whole, file } = await packed(w, "ann", "one.txt", "a letter", { limitedTo: [TIPS] });
    assert.equal(file, letter);
    await from(w, whole, two, "ann");
    const told = async (document: string, who: CallerName) => {
      const { arrivals: all, whole: isWhole } = await given(w, document, who);
      return [all.map(({ of, gave, fromCopy }) => [of, gave, fromCopy]), isWhole];
    };
    const open = (fromCopy: boolean) => [letter, "person", fromCopy];
    // The archive may have held the copy's own bytes too, beside the letter.
    for (const [document, fromCopy, archived] of [
      [letter, false, false],
      [copy, true, null],
    ] as const) {
      assert.deepEqual(await told(document, "bo"), [[open(fromCopy), [whole, "person", archived]], true]);
      assert.deepEqual(await told(document, "cy"), [[open(fromCopy)], false]);
    }
    const names = (await arrivals(w, letter)).map(({ arrival }) => arrival);
    // Whoever sent the bytes so holds the open letter too, and is no independent source beside it.
    const other = await from(w, await w.bring("ann", "a note"), two, "ann");
    assert.deepEqual(sameGiver(w.sources, [id(letter), id(other)]), [[letter, other]]);
    await withdraw(w, two);
    assert.deepEqual(withdrawalsWaiting(w.sources, [id(letter)]), [letter]);
    await recorded(w);
    assert.deepEqual(await each(w, letter, names), ["none", "stands"]);
    // Once that is expunged it can't be told from an original that a redacted copy took the place of.
    await expunged(w, whole);
    assert.deepEqual(await told(letter, "bo"), [[open(false), [whole, "person", null]], false]);
    assert.deepEqual(await told(letter, "cy"), [[open(false)], false]);
    assert.deepEqual(await each(w, letter, names), ["none", "stands"]);
  },

  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "a page the record fetched is no public proof once a person handed the same bytes in, in a limited archive too":
    async (state, env) => {
      const w = await world(state, env);
      const { source: one } = await person(w, "one");
      const page = await w.fetched("ann", "https://records.example.gov/staff", "staff list");
      const publicAt = { document: page };
      const cited = { knownTo: "public", publicAt, readers: ["ann"] };
      await w.disclosed("ann", one, cited);
      const shown = async () => (await w.done("ann", mayBeShown, { source: one, audience: "public" })).length;
      assert.equal(await shown(), 1);
      await packed(w, "ann", "one.txt", "staff list", { limitedTo: [TIPS] });
      assert.equal(await shown(), 0);
      await assert.rejects(w.disclosed("ann", one, cited), /evidence_missing/);
    },

  // canon:d5fzkw — Source and disclosure
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what an original archive came by is never told as surely behind the team's redacted copy, nor denied of a file that stood in it":
    async (state, env) => {
      const w = await world(state, env);
      const [one, two] = [await person(w, "one"), await person(w, "two")];
      const rest = ["two.txt", "the rest"] as const;
      const original = await from(w, await w.bring("ann", archive("one.txt", "a letter", rest)), one, "ann");
      await w.settle();
      const covered = archive("one.txt", "a let", rest);
      const copy = await w.redacted("ann", original, covered);
      const [cut = "", stood = ""] = await cutFrom(w, "ann", copy);
      w.clock.advance(MINUTE);
      const told = async () => {
        const found = [];
        for (const document of [copy, cut, stood])
          found.push((await arrivals(w, document)).map(({ of, fromCopy }) => [of, fromCopy]));
        return found;
      };
      // Of a file cut from the copy, nothing says whether the archive that was sent held it so.
      const behind = [original, null];
      assert.deepEqual(await told(), [[behind], [behind], [[original, false]]]);
      // Somebody sends the covered archive itself: that is a sending of it, and of each file in it.
      assert.equal(await w.bring("bo", covered), copy);
      await from(w, copy, two, "bo");
      const sent = [copy, false];
      assert.deepEqual(await told(), [
        [behind, sent],
        [behind, sent],
        [[original, false], sent],
      ]);
      await expunged(w, copy);
      assert.deepEqual(
        (await arrivals(w, cut)).map(({ of, fromCopy }) => [of, fromCopy]),
        [behind, sent],
      );
      // A file that stood unchanged in a limited archive has no arrival but the open copy's, and was sent all the same.
      const more = ["two.txt", "more of it"] as const;
      const limited = await w.bring("ann", archive("one.txt", "a memo", more), { limitedTo: [TIPS] });
      await w.settle();
      const opened = await w.redacted("ann", limited, archive("one.txt", "a me", more));
      const [, unchanged = ""] = await cutFrom(w, "ann", opened);
      const { arrivals: only, whole } = await given(w, unchanged);
      assert.deepEqual([only.map(({ of, fromCopy }) => [of, fromCopy]), whole], [[[limited, null]], true]);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "once an archive is expunged its known givers answer still, and that there may be others is said": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const hold = w.bind({ bytesMax: 5000 });
    const [one, two] = [await person(w, "one"), await person(w, "two")];
    const { whole, file } = await packed(w, "ann", "one.txt", "a letter");
    await from(w, whole, one, "ann");
    // The archive came again as another package's item, and then from a member who has not said who gave it.
    const tar = archive("one.txt", "a letter");
    w.clock.advance(MINUTE);
    assert.equal(await sentIn(w, hold, tar, two), whole);
    w.clock.advance(MINUTE);
    assert.equal(await w.bring("bo", tar), whole);
    const names = (await arrivals(w, file)).map(({ arrival }) => arrival);
    assert.equal(names.length, 3);
    await tookBack(w, two);
    await expunged(w, whole);
    const left = await given(w, file);
    assert.deepEqual([left.arrivals.map(({ arrival }) => arrival), left.whole], [names.slice(0, 2), false]);
    assert.deepEqual(await each(w, file, names), ["none", "stands", "unstated"]);
    await expunged(w, file);
    refusedWith(arrivalsGiven(w.sources, await w.as("ann"), id(file)), "document_unknown");
    assert.deepEqual(await each(w, file, names), ["none", "stands", "unstated"]);
    assert.deepEqual(await each(w, whole, names), ["none", "stands", "unstated"]);
  },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "past an archive that is expunged, whoever gave the one it was cut from is known still": async (state, env) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("", {
      material: {
        file: bytesOf(archive("inner.tar", archive("one.txt", "a letter"))),
        name: "outer.tar",
        mediaType: null,
      },
      secret: { own: SECRET },
    });
    const outer = await w.pulled("ann", receipt);
    const [inner = ""] = await cutFrom(w, "ann", outer);
    const [file = ""] = await cutFrom(w, "ann", inner);
    const [{ arrival, of } = assert.fail("it never arrived")] = await arrivals(w, file);
    assert.equal(of, outer);
    await withdraw(w, { secret: SECRET, source: "" });
    await expunged(w, inner);
    assert.deepEqual(withdrawalsWaiting(w.sources, [id(file)]), [file]);
    const left = await given(w, file);
    assert.deepEqual([left.arrivals.map((one) => one.arrival), left.whole], [[arrival], false]);
    assert.equal(await answered(w, file, arrival), "waits");
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "in a team's copy put back a knock's arrival keeps its name, and when it came is said not to be known": async (
    state,
    env,
  ) => {
    const before = await world(state, env);
    const { receipt } = await before.knocked("a memo");
    before.clock.advance(HOUR);
    const between = at(before.clock.now());
    before.clock.advance(HOUR);
    const memo = await before.pulled("ann", receipt);
    const [{ arrival } = assert.fail("it never arrived")] = await arrivals(before, memo);
    const w = await moved(before);
    const [left, ...more] = await arrivals(w, memo);
    assert.deepEqual([left?.arrival, left?.reached, left?.throughInbox, left?.gave], [arrival, null, true, "unstated"]);
    assert.equal(more.length, 0);
    assert.equal(await answered(w, memo, arrival), "unstated");
    const { source } = await says(w, left, "someone_new", "ann");
    const taken = { source: source ?? "", of: "everything", given: between, evidence: WORDS } as const;
    await w.done("ann", recordWithdrawal, taken);
    assert.equal(await answered(w, memo, arrival), "stands");
  },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "a copy of what is expunged is never told as though its known giver were the only one": async (state, env) => {
    const w = await world(state, env);
    const one = await person(w, "one");
    const limited = await from(w, await w.bring("ann", "a letter", { limitedTo: [TIPS] }), one, "ann");
    const { entry } = await w.disclosed("ann", one.source);
    await w.done("ann", recordConsent, {
      source: one.source,
      to: { detail: { entry }, audience: "public" },
      given: at(w.clock.now()),
      evidence: WORDS,
    });
    w.clock.advance(MINUTE);
    assert.equal(await w.bring("ann", "a letter", { limitedTo: [TIPS] }), limited);
    const copy = await w.redacted("ann", limited, "a let");
    const told = async () => {
      const { rests, timestamps, sources } = await w.attribution(copy);
      return [rests, timestamps, sources.map(({ source }) => source)];
    };
    const before = await told();
    assert.deepEqual(before, ["named", "day_end", [one.source]]);
    await expunged(w, limited);
    assert.deepEqual(await told(), before);
  },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "that what a document was made from is expunged is told of the document": async (state, env) => {
    const w = await world(state, env);
    const one = await person(w, "one");
    const { whole, file } = await packed(w, "ann", "one.txt", "a letter");
    await from(w, whole, one, "ann");
    const { entry } = await w.disclosed("ann", one.source);
    await w.done("ann", recordConsent, {
      source: one.source,
      to: { detail: { entry }, audience: "public" },
      given: at(w.clock.now()),
      evidence: WORDS,
    });
    await w.settle();
    assert.equal((await w.attribution(file)).timestamps, "any");
    const { next } = attributionsChanged(w.sources, null, 200);
    await expunged(w, whole);
    assert.equal((await w.attribution(file)).timestamps, "day_end");
    assert.deepEqual(
      attributionsChanged(w.sources, next, 200).changed.map(({ document }) => document),
      [file],
    );
  },
});
