// By which arrival a response came: chosen where it is certain, asked where it isn't, and what a withdrawal of its
// giver's does to the same sent again.
import assert from "node:assert/strict";
import { localDay } from "@civicsmith/found-civil-time";
import { arrivalsOf, expungeDocument, openToTeam } from "@civicsmith/intake-capture";
import {
  answerAsSource,
  inboxItem,
  knock,
  pullItem,
  recordConsent,
  recordDisclosure,
  recordGiver,
  recordWithdrawal,
} from "@civicsmith/intake-sources";
import { instantAt } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DAY, HOUR, MINUTE, STRANGER, TIPS, type World } from "@civicsmith/world";
import { bring, capture, capturingOf } from "@civicsmith/world/intake-capture";
import {
  arrivalsToName,
  type CameNamed,
  declineFiling,
  fileToDocket,
  readFiling,
  restateFiling,
  sendToDocket,
  takeBackFiling,
} from "../../contract.ts";
import { ARRIVAL_TABLE } from "../../src/arrival.ts";
import { filingHeld } from "../../src/filing.ts";
import { State } from "../../src/state.ts";
import { aCase, docketOf, fileOf, NEIGHBOR, redacted, renamed, response, STATED, world, zipped } from "./world.ts";

const today = (w: World) => new Date(w.clock.now()).toISOString().slice(0, 10);
const asked = (of: string, document: string, came: CameNamed | null = null, over: object = {}) => ({
  states: response(of, over),
  rests: { document, came },
});
const cameOf = (w: World, filing: string) => filingHeld(State.of(docketOf(w)), filing)?.came;
/** The arrivals of a document as the record itself has them, the first first. */
const arrivals = (w: World, document: string) => arrivalsOf(capturingOf(w), document as never);
const nthOf = (w: World, document: string, nth: number) => {
  const { arrival, at } = arrivals(w, document)[nth] ?? assert.fail("it arrived so often");
  return { arrival, broughtAt: at };
};
/** Brings a text in again, some time after. */
const brings = async (w: World, text: string, who = "ann") => {
  w.clock.advance(MINUTE);
  return (await bring(w, text, {}, who)).document;
};
/** Has who brought one arrival in state who gave it, and that person take everything back. */
const withdraws = async (w: World, document: string, nth: number, who = "ann") => {
  const { at: arrived } = arrivals(w, document)[nth] ?? assert.fail("it arrived so often");
  const giver = { document, arrived, giver: "someone_new", reason: "I asked them." } as const;
  const { source } = await w.done(who, recordGiver, giver);
  w.clock.advance(MINUTE);
  const given = new Date(w.clock.now()).toISOString();
  const evidence = { words: "They wrote to us.", cites: null };
  await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
  w.clock.advance(MINUTE);
};

/** Has the team's copy put back: no table of `intake/sources` is in one, its items' neither. */
const forgetsItems = ({ storage: { sql } }: DurableObjectState) => {
  const items = sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
    .toArray()
    .filter(({ name }) => /intake_sources.*[^a-z]item$/.test(String(name)));
  assert.equal(items.length, 1);
  for (const { name } of items) sql.exec(`DELETE FROM "${String(name)}"`);
};

const iso = (milliseconds: number) => new Date(milliseconds).toISOString();
/** The day it is where the team is. */
const teamsDay = (w: World) => String(localDay(instantAt(w.clock.now(), "second"), "America/Halifax"));
const from = (name: string) => ({ from: { who: "other", name } });
const kept = { purpose: { question: null, project: null }, limitedTo: null };
/** The most recent arrival of a document, by which a member names it, and as a filing keeps it. */
const newestOf = (w: World, document: string, isInbox = false) => {
  const { arrival, at } = arrivals(w, document).at(-1) ?? assert.fail("it arrived");
  return { name: { of: document, at }, came: { arrival, broughtAt: isInbox ? null : at } };
};
/** States who gave the arrival a document came by last. */
const gives = (w: World, document: string, giver: unknown) => {
  const arrived = newestOf(w, document).name.at;
  return w.done("ann", recordGiver, { document, arrived, giver, reason: "I was there." } as never);
};
const takesBack = async (w: World, source: unknown, given = iso(w.clock.now())) => {
  const evidence = { words: "They wrote to us.", cites: null };
  await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
  w.clock.advance(MINUTE);
};
/** Brings in an archive of one file, a text, and answers both documents. */
const archived = async (w: World, text: string) => {
  const { document: archive } = await bring(w, await zipped(bytesOf(text)), { name: "letter.txt.gz" });
  await w.settle();
  const document = await fileOf(w, archive);
  w.clock.advance(MINUTE);
  return { archive, document };
};
const expunges = async (w: World, document: string) => {
  const removal = { document, ground: { ground: "confidential" }, reason: "They asked." };
  await w.done("ann", expungeDocument, removal as never);
  await w.settle();
};

/** What became of a response as it is filed from a document: what is kept of how it came, or why it was refused. */
const filedBy = async (w: World, of: string, document: string, came: CameNamed | null, over: object, who = "ann") => {
  const done = await w.ask(who, fileToDocket, asked(of, document, came, over));
  return done.ok ? { filing: done.value.filing, kept: cameOf(w, done.value.filing) } : { kept: done.code };
};
/** A letter that arrived in one way: the document it is, and the arrival as `Came` has it, `null` for nobody's. */
type Letter = { readonly document: string; readonly name: CameNamed; readonly came: unknown };
/** The ways in which a letter may arrive, each in two steps, so that days may go by between them: it reaches the team; and
 *  it is in the record. */
const WAYS = {
  given: async (w, text) => {
    const { document } = await bring(w, text);
    return async () => ({ document, ...newestOf(w, document) });
  },
  given_by_someone: async (w, text) => {
    const { document } = await bring(w, text);
    await gives(w, document, "someone_new");
    return async () => ({ document, ...newestOf(w, document) });
  },
  given_by_no_one: async (w, text) => {
    const { document } = await bring(w, text);
    await gives(w, document, "no_one");
    return async () => ({ document, ...newestOf(w, document) });
  },
  in_an_archive: async (w, text) => {
    const { archive, document } = await archived(w, text);
    return async () => ({ document, ...newestOf(w, archive) });
  },
  fetched: async (w, text) => {
    const { document } = await capture(w, `https://port.example.org/${text.replace(/\W/g, "")}`, text);
    return async () => ({ document, name: newestOf(w, document).name, came: null });
  },
  knocked: async (w, text) => {
    w.clock.advance(HOUR);
    const { receipt } = await w.done(STRANGER, knock, {
      material: { text },
      note: null,
      contact: null,
      secret: null,
    });
    return async () => {
      const pulls = { item: receipt, stated: { ...STATED, ...kept }, reason: "It answers the case." };
      const { filed } = await w.done("ann", pullItem, pulls as never);
      const { document } = filed as { document: string };
      return { document, ...newestOf(w, document, true) };
    };
  },
  sent: async (w, text, of) => {
    w.clock.advance(HOUR);
    const sent = { case: of, edition: 1, as: "other", name: "A sender", handed: { text }, contact: null };
    const { receipt: item } = await w.done(STRANGER, sendToDocket, sent as never);
    return async () => {
      const rests = { item, stated: STATED };
      const states = response(of, { ...from("A sender"), received: teamsDay(w) });
      const { filing } = await w.done("ann", fileToDocket, { states, rests });
      const { seen, document } = await w.done("ann", readFiling, { filing });
      await w.done("ann", takeBackFiling, { filing, seen, reason: "It is no response." });
      const its = document ?? assert.fail("it rests on one");
      return { document: its, ...newestOf(w, its, true) };
    };
  },
} as const satisfies Record<string, (w: World, text: string, of: string) => Promise<() => Promise<Letter>>>;
type Way = keyof typeof WAYS;
const enter = async (w: World, of: string, way: Way, text: string): Promise<Letter> => (await WAYS[way](w, text, of))();

type Fits = typeof ARRIVAL_TABLE.fits;
/** One arrival whose row of `fits` is known, and the text it brought. */
type Arrived = {
  readonly text: string;
  readonly reached: keyof Fits;
  readonly taken: keyof Fits["since"];
  readonly letter: Letter;
};
/** Has a letter arrive in a way for each of what another filing may have done with it: what is answered enters them in the
 *  record. */
const arrive = async (w: World, of: string, way: Way, reached: keyof Fits, more = "") => {
  const waiting: (() => Promise<Arrived>)[] = [];
  for (const taken of ["no", "perhaps", "yes"] as const) {
    const text = `Our letter, ${way}, ${reached}, ${taken}${more}`;
    // By which of several that nobody gave a filing came is never kept; by the only one, it is known.
    if (way === "fetched" && taken === "perhaps") {
      await capture(w, "https://port.example.org/before", text);
      w.clock.advance(MINUTE);
    }
    const enters = await WAYS[way](w, text, of);
    waiting.push(async () => ({ text, reached, taken, letter: await enters() }));
  }
  return async () => {
    const all: Arrived[] = [];
    for (const enters of waiting) all.push(await enters());
    return all;
  };
};
const walkFits = async (w: World, of: string, received: string, all: readonly Arrived[]) => {
  for (const { text, reached, taken, letter } of all) {
    const { document, name, came } = letter;
    w.clock.advance(MINUTE);
    const files = (who: string, its: CameNamed | null) => filedBy(w, of, document, its, { ...from(who), received });
    if (taken === "perhaps" && text.includes("given_by_someone")) {
      // By which arrival what is no response came isn't kept.
      const { inPlaceOf: _, homeDetails: __, ...outside } = response(of, { ...from("Somebody else"), received });
      const states = { ...outside, kind: "reaction", summary: null } as never;
      await w.done("ann", fileToDocket, { states, rests: { document, came: null } });
    } else if (taken !== "no") {
      const other = await files("Somebody else", taken === "yes" || came === null ? name : "not_told");
      assert.ok("filing" in other, `${text}: ${other.kept}`);
    }
    const fit = ARRIVAL_TABLE.fits[reached][taken];
    assert.deepEqual((await files("The sender", null)).kept, fit === "fits" ? came : "arrival_unclear", text);
    if (fit === "fits") continue;
    // Beside another that fits, one that may is asked about, and one that is out is not.
    await brings(w, text);
    const beside = fit === "out" ? newestOf(w, document).came : "arrival_unclear";
    assert.deepEqual((await files("The sender", null)).kept, beside, text);
  }
};

/** What a response is filed on, whether another arrival is named, and what `it` is then. */
type Asking = { readonly document: string; readonly came: CameNamed | null; readonly it?: unknown };
/** For each row of `chosen`, a document whose arrivals are so. */
const CHOICES: Record<keyof typeof ARRIVAL_TABLE.chosen, (w: World, of: string, text: string) => Promise<Asking>> = {
  none_told: async (w, _of, text) => {
    const { archive, document } = await archived(w, text);
    await expunges(w, archive);
    return { document, came: null };
  },
  some_untold: async (w, _of, text) => {
    const { archive, document } = await archived(w, text);
    await expunges(w, archive);
    await brings(w, text);
    return { document, came: null };
  },
  none_fits: async (w, of, text) => {
    const document = await brings(w, text);
    const others = await filedBy(w, of, document, newestOf(w, document).name, from("Somebody else"));
    assert.ok("filing" in others);
    return { document, came: null };
  },
  in_doubt: async (w, of, text) => {
    const document = await brings(w, text);
    assert.ok("filing" in (await filedBy(w, of, document, "not_told", from("Somebody else"))));
    w.clock.advance(MINUTE);
    await capture(w, "https://port.example.org/doubt", text);
    return { document, came: null };
  },
  nobodys: async (w, _of, text) => {
    await capture(w, "https://port.example.org/one", text);
    w.clock.advance(MINUTE);
    return { document: (await capture(w, "https://port.example.org/another", text)).document, came: null };
  },
  one: async (w, _of, text) => {
    const document = await brings(w, text);
    return { document, came: null, it: newestOf(w, document).came };
  },
  several: async (w, _of, text) => {
    await capture(w, "https://port.example.org/several", text);
    return { document: await brings(w, text), came: null };
  },
  named: async (w, _of, text) => {
    const document = await brings(w, text);
    const { name, came } = newestOf(w, document);
    await brings(w, text);
    return { document, came: name, it: came };
  },
  named_nobodys: async (w, _of, text) => {
    const { document } = await capture(w, "https://port.example.org/named", text);
    const { name } = newestOf(w, document);
    await brings(w, text);
    return { document, came: name };
  },
  named_unknown: async (w, _of, text) => {
    const document = await brings(w, text);
    return { document, came: { of: document, at: "2026-12-01T00:00:00.000Z" } };
  },
  cannot_tell: async (w, _of, text) => ({ document: await brings(w, text), came: "not_told" }),
};

/** For each row of `rests`, the arrival a response to a copy's bytes is named to have come by, `copy` being a document the
 *  team made by covering something in `original`. */
const RESTS: Record<
  keyof typeof ARRIVAL_TABLE.rests,
  (w: World, copy: string, original: string, text: string) => Promise<readonly CameNamed[]>
> = {
  own: async (w, copy, _original, text) => {
    await brings(w, text);
    return [newestOf(w, copy).name];
  },
  cut_from: async (w, copy, _original, text) => {
    const { archive, document } = await archived(w, text);
    assert.equal(document, copy);
    const { name } = newestOf(w, archive);
    // Its name still tells of the archive once that is expunged, where somebody was stated to have given it.
    await gives(w, archive, "someone_new");
    await expunges(w, archive);
    return [name];
  },
  original: async (w, _copy, original) => [newestOf(w, original).name],
  none: async (w, copy, _original, text) => {
    await capture(w, "https://port.example.org/covered", text);
    return [newestOf(w, copy).name];
  },
  not_told: async () => ["not_told"],
};

/** An archive, a document whose bytes it held, and who asks. */
type Standing = { readonly document: string; readonly archive: string; readonly who?: string };
/** A limited archive that a member says no one gave. */
const limitedArchive = async (w: World, text: string) => {
  const { document } = await bring(w, await zipped(bytesOf(text)), { name: "letter.txt.gz", limitedTo: [TIPS] });
  await w.settle();
  await gives(w, document, "no_one");
  w.clock.advance(MINUTE);
  return document;
};
/** The same archive under another name, which somebody sends. */
const sentToo = async (w: World, text: string) => {
  const { document: archive } = await bring(w, await renamed(text), { name: "letter.txt.gz" });
  await w.settle();
  await gives(w, archive, "someone_new");
  w.clock.advance(MINUTE);
  return { archive, document: await fileOf(w, archive) };
};
/** A letter that came by itself, and the team's limited copy of a limited archive that held it, which brought it untold. */
const untoldCopy = async (w: World, text: string) => {
  const archive = await limitedArchive(w, text);
  const document = await brings(w, text);
  const copy = await redacted(w, archive as never, await renamed(text), "home_address", "as_original");
  return { archive, document, copy };
};
/** For each row of `stood`, archives that are so to a document. */
const STOOD: Record<keyof typeof ARRIVAL_TABLE.stood, (w: World, text: string) => Promise<readonly Standing[]>> = {
  followed: async (w, text) => {
    const archive = await limitedArchive(w, text);
    const { document } = await sentToo(w, text);
    await redacted(w, archive as never, await renamed(text));
    return [{ document, archive }];
  },
  past_unseen: async (w, text) => {
    const { archive, document } = await untoldCopy(w, text);
    await w.done("ann", openToTeam, { documents: [archive], reason: "It may be seen." } as never);
    return [{ document, archive, who: "dee" }];
  },
  perhaps: async (w, text) => {
    const archive = await limitedArchive(w, text);
    const sent = await sentToo(w, text);
    assert.equal(await redacted(w, archive as never, await renamed(text)), sent.archive);
    await expunges(w, sent.archive);
    const untold = await untoldCopy(w, `${text}, untold`);
    await expunges(w, untold.copy);
    return [{ document: sent.document, archive }, untold];
  },
  apart: async (w, text) => {
    const archive = await limitedArchive(w, text);
    return [{ document: (await sentToo(w, text)).document, archive }];
  },
};

/** For each row of `sender`, an arrival of a document of these words for which it is so, and what makes it so once
 *  something is filed by it. */
const SENDERS: Record<
  keyof typeof ARRIVAL_TABLE.sender,
  (w: World, text: string) => Promise<{ readonly came: CameNamed; readonly after?: () => Promise<unknown> }>
> = {
  stands: async (w, text) => {
    const document = await brings(w, text);
    const { source } = await gives(w, document, "someone_new");
    return { came: newestOf(w, document).name, after: () => takesBack(w, source) };
  },
  waits: async (w, text) => {
    const secret = "a secret of their own, long enough";
    const { receipt } = await w.done(STRANGER, knock, {
      material: { text },
      note: null,
      contact: null,
      secret: { own: secret },
    });
    const pulls = { item: receipt, stated: { ...STATED, ...kept }, reason: "It answers the case." };
    const { filed } = await w.done("ann", pullItem, pulls as never);
    const { name } = newestOf(w, (filed as { document: string }).document);
    return { came: name, after: () => w.done(STRANGER, answerAsSource, { secret, ask: null, answer: "withdraw" }) };
  },
  ended: async (w, text) => {
    const document = await brings(w, text);
    const { source } = await gives(w, document, "someone_new");
    const after = async () => {
      await takesBack(w, source);
      const evidence = { words: "They wrote to us.", cites: null };
      const revealed = { kind: "name", value: "The sender" };
      const open = { publicAt: null, readers: ["ann"], supersedes: null, confirms: null };
      const says = { source, revealed, revealing: { how: "source" }, knownTo: "member", evidence, ...open };
      const { entry } = await w.done("ann", recordDisclosure, says as never);
      const to = { detail: { entry }, audience: "public" };
      await w.done("ann", recordConsent, { source, to, given: iso(w.clock.now()), evidence } as never);
    };
    return { came: newestOf(w, document).name, after };
  },
  none: async (w, text) => {
    const { document } = await capture(w, "https://port.example.org/nobodys", text);
    return { came: newestOf(w, document).name };
  },
  unstated: async (w, text) => ({ came: newestOf(w, await brings(w, text)).name }),
  not_told: async () => ({ came: "not_told" }),
  refused: async (w, text) => {
    const { archive } = await archived(w, text);
    return { came: newestOf(w, archive).name, after: () => w.purge(archive as never) };
  },
};
const walkSenders = async (w: World, of: string, received: string) => {
  for (const row of Object.keys(SENDERS) as (keyof typeof SENDERS)[]) {
    const text = `Our letter, whose sender is ${row}`;
    const { bar, closes, untold, isAnew } = ARRIVAL_TABLE.sender[row];
    // One of the sender's that waits to be closed as withdrawn, and one of somebody else's by the arrival of this row.
    const document = await brings(w, text);
    const first = newestOf(w, document).name;
    assert.ok("filing" in (await filedBy(w, of, document, first, { ...from("The sender"), received })), row);
    const { source } = await gives(w, document, "someone_new");
    await takesBack(w, source);
    const { came, after } = await SENDERS[row](w, text);
    w.clock.advance(MINUTE);
    const its = await filedBy(w, of, document, came, { ...from("Somebody else"), received });
    assert.ok("filing" in its, `${row}: ${its.kept}`);
    const filing = String(its.filing);
    await after?.();
    const read = () => w.done("ann", readFiling, { filing });
    const { bars, senderUntold, seen } = await read();
    const told = bars.filter((one) => one === "sender_withdrew" || one === "source_protected");
    assert.deepEqual([told, senderUntold], [bar === null ? [] : [bar], untold], row);
    // Stated to be from the same sender, it is one of theirs sent again, or the same one.
    const states = response(of, { ...from("The sender"), received });
    const again = await w.ask("ann", restateFiling, {
      filing,
      seen,
      states,
      why: "It is theirs.",
      copy: null,
    } as never);
    assert.equal(again.ok ? "restated" : again.code, isAnew ? "restated" : "filed_already", row);
    const closing = { filing, seen: (await read()).seen, because: "withdrawn", reason: "They took it back." };
    assert.equal((await w.ask("ann", declineFiling, closing as never)).ok, closes, row);
  }
};

/** For each row of `counts`, on which day beside the one it is said to have come a letter is brought in. */
const COUNTS: Record<keyof typeof ARRIVAL_TABLE.counts, -1 | 0 | 1> = {
  earlier: -1,
  that_day: 0,
  through_inbox: 0,
  later: 1,
};
/** Has each letter filed as having come on one day, and its giver take it back, first before the instant from which that
 *  counts and then after. It has the team's copy put back. */
const walkCounts = async (w: World, of: string, putsBack: () => void) => {
  const rows = Object.entries(COUNTS) as [keyof typeof COUNTS, number][];
  const letters = new Map<string, Letter>();
  const bringsOf = async (which: number) => {
    for (const [row, day] of rows)
      if (day === which)
        letters.set(row, await enter(w, of, row === "through_inbox" ? "knocked" : "given", `Counted, ${row}`));
  };
  await bringsOf(-1);
  await w.pass(DAY);
  await bringsOf(0);
  const received = teamsDay(w);
  await w.pass(DAY);
  await bringsOf(1);
  putsBack();
  for (const [row] of rows) {
    const { document, name } = letters.get(row) ?? assert.fail(row);
    const done = await filedBy(w, of, document, name, { ...from("The sender"), received });
    assert.ok("filing" in done, `${row}: ${done.kept}`);
    const filing = String(done.filing);
    const { source } = await gives(w, document, "someone_new");
    // The team's zone is four hours behind in winter.
    const since = ARRIVAL_TABLE.counts[row] === "the_day" ? `${received}T04:00:00.000Z` : (name as { at: string }).at;
    for (const [counts, given] of [
      [false, Date.parse(since) - 1000],
      [true, Date.parse(since) + 1000],
    ] as const) {
      await takesBack(w, source, iso(given));
      const { bars } = await w.done("ann", readFiling, { filing });
      assert.equal(bars.includes("sender_withdrew"), counts, `${row}, ${counts}`);
    }
  }
};

export const Cases = casesObject({
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:yq4kcs — Only the submitter redacts its own material
  "by which arrival a response came, and what its sender's withdrawal does, is in every case as the table of arrivals has it":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const ways = Object.keys(WAYS) as Way[];
      const inbox = ["knocked", "sent"] as const;

      const before: Arrived[] = [];
      for (const way of ways) before.push(...(await (await arrive(w, of, way, "before"))()));
      const early: Arrived[] = [];
      for (const way of inbox) early.push(...(await (await arrive(w, of, way, "before", ", put back"))()));
      // These reached the team before that day, and enter the record on it.
      const slow: (() => Promise<readonly Arrived[]>)[] = [];
      for (const way of inbox) slow.push(await arrive(w, of, way, "before", ", long ago"));
      await w.pass(2 * DAY);
      const received = teamsDay(w);
      for (const enters of slow) before.push(...(await enters()));
      await walkFits(w, of, received, before);
      for (const way of ways) await walkFits(w, of, received, await (await arrive(w, of, way, "since"))());
      // When an item came that is said to be no one's isn't known.
      const nobodys = await (await arrive(w, of, "sent", "unknown"))();
      for (const { letter } of nobodys) await gives(w, letter.document, "no_one");
      await walkFits(w, of, received, nobodys);

      for (const row of Object.keys(CHOICES) as (keyof typeof CHOICES)[]) {
        const { document, came, it } = await CHOICES[row](w, of, `Our letter, ${row}`);
        const { kept } = await filedBy(w, of, document, came, from("The sender"));
        const chosen = ARRIVAL_TABLE.chosen[row];
        assert.deepEqual(kept, chosen === "it" ? it : chosen === "none" ? null : chosen, row);
      }

      for (const row of Object.keys(RESTS) as (keyof typeof RESTS)[]) {
        const original = await brings(w, `We live at 4 Shore Road, ${row}.`);
        const text = `We live at [covered], ${row}.`;
        const copy = await redacted(w, original as never, text);
        // By some way or other the bytes came from outside too, or nobody would be asked.
        if (row === "original" || row === "not_told") await brings(w, text);
        for (const came of await RESTS[row](w, copy, original, text)) {
          const { kept } = await filedBy(w, of, copy, came, from("The sender"));
          assert.equal(kept === "copy_not_fitting", !ARRIVAL_TABLE.rests[row], `${row}: ${JSON.stringify(kept)}`);
        }
      }

      for (const row of Object.keys(STOOD) as (keyof typeof STOOD)[]) {
        const counts = ARRIVAL_TABLE.stood[row] !== "never";
        for (const { document, archive, who = "ann" } of await STOOD[row](w, `Our letter, ${row}`)) {
          const { name, came } = newestOf(w, archive);
          const { arrivals: told } = await w.done(who, arrivalsToName, { document });
          assert.equal(
            told.some((one) => one.of === archive),
            counts,
            row,
          );
          const { kept: keeps } = await filedBy(w, of, document, name, from("The sender"), who);
          if (counts) assert.deepEqual(keeps, came, row);
          else assert.equal(keeps, "arrival_unknown", row);
        }
      }

      await walkSenders(w, of, received);

      // What came through the inbox before the team's copy was put back.
      for (const way of inbox) early.push(...(await (await arrive(w, of, way, "unknown", ", put back"))()));
      await walkCounts(w, of, () => forgetsItems(s));
      await walkFits(w, of, received, early);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:yq4kcs — Only the submitter redacts its own material
  "what the original of a redacted copy came by is never taken for how the same bytes came from outside, nor asked about":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const text = "We live at [covered].";
      const letter = await brings(w, text);
      const own = newestOf(w, letter);
      const original = await brings(w, "We live at 4 Shore Road.");
      assert.equal(await redacted(w, original as never, text), letter);
      w.clock.advance(MINUTE);
      const told = await w.done("ann", arrivalsToName, { document: letter });
      assert.deepEqual([told.whole, told.arrivals.map(({ of: its, at }) => ({ of: its, at }))], [true, [own.name]]);
      assert.deepEqual((await filedBy(w, of, letter, null, from("The sender"))).kept, own.came);
      assert.equal((await filedBy(w, of, letter, null, from("A second signer"))).kept, "arrival_unclear");
      assert.deepEqual((await filedBy(w, of, letter, own.name, from("A second signer"))).kept, own.came);
      // Nor is it once the original is gone, and nothing more is known of how that came.
      await brings(w, text);
      const again = newestOf(w, letter);
      await expunges(w, original);
      assert.deepEqual((await filedBy(w, of, letter, null, from("A third signer"))).kept, again.came);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:yq4kcs — Only the submitter redacts its own material
  "a letter from an archive within another is what somebody sent, though the team covered the same and the inner one is expunged":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const nests = async (text: string) => {
        const twice = await zipped(await zipped(bytesOf(text)));
        const { document: outer } = await bring(w, twice, { name: "letter.txt.gz.gz" });
        await w.settle();
        const inner = await fileOf(w, outer);
        const document = await fileOf(w, inner);
        await gives(w, outer, "someone_new");
        w.clock.advance(MINUTE);
        return { inner, document, ...newestOf(w, outer) };
      };
      const text = "We live at [covered].";
      const { inner, document, name, came } = await nests(text);
      // The original came in archives of its own, whose inner one is gone too.
      const covered = await nests("We live at 4 Shore Road.");
      assert.equal(await redacted(w, covered.document as never, text), document);
      await expunges(w, inner);
      assert.deepEqual((await filedBy(w, of, document, name, from("The sender"))).kept, came);
      await expunges(w, covered.inner);
      assert.deepEqual((await filedBy(w, of, document, name, from("A second signer"))).kept, came);
      const theirs = await filedBy(w, of, document, covered.name, from("A third signer"));
      assert.equal(theirs.kept, "copy_not_fitting");
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:yq4kcs — Only the submitter redacts its own material
  "a file cut from an archive that the team covered is the team's copy, unless the original held it too or it came itself":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const { archive } = await archived(w, "We live at 4 Shore Road.");
      const text = "We live at [covered].";
      const document = await fileOf(w, await redacted(w, archive as never, await zipped(bytesOf(text))));
      const { name } = newestOf(w, archive);
      assert.deepEqual(await w.done("ann", arrivalsToName, { document }), { arrivals: [], whole: true });
      for (const came of [null, name, "not_told"] as const)
        assert.equal((await filedBy(w, of, document, came, from("The sender"))).kept, "copy_not_fitting");
      const { inPlaceOf: _, homeDetails: __, ...outside } = response(of, NEIGHBOR);
      const states = { ...outside, kind: "reaction", summary: null } as never;
      assert.equal(
        await w.refused("ann", fileToDocket, { states, rests: { document, came: null } }),
        "copy_not_fitting",
      );
      await brings(w, text);
      assert.deepEqual((await filedBy(w, of, document, null, from("The sender"))).kept, newestOf(w, document).came);
      assert.equal((await filedBy(w, of, document, name, from("A second signer"))).kept, "copy_not_fitting");

      // Something else was taken out of this archive: its name alone, so that the same file stands in both.
      const letter = await archived(w, "We disagree.");
      const { came } = newestOf(w, letter.archive);
      const covers = await redacted(w, letter.archive as never, await renamed("We disagree."));
      assert.equal(await fileOf(w, covers), letter.document);
      assert.deepEqual((await filedBy(w, of, letter.document, null, from("The sender"))).kept, came);
      await w.done("ann", fileToDocket, { states, rests: { document: letter.document, came: null } });
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:yq4kcs — Only the submitter redacts its own material
  "a file cut from the team's redacted archive stays the team's copy once that is expunged, unless its bytes came in another way":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const { inPlaceOf: _, homeDetails: __, ...outside } = response(of, NEIGHBOR);
      const states = { ...outside, kind: "reaction", summary: null } as never;
      const reacts = async (document: string) => {
        const done = await w.ask("ann", fileToDocket, { states, rests: { document, came: null } });
        return done.ok ? "filed" : done.code;
      };
      /** An archive whose giver is stated, so that its arrival is told of still once what lies between is gone. */
      const sends = async (packed: Uint8Array, over: object = {}) => {
        const { document } = await bring(w, packed, { name: "letter.txt.gz", ...over });
        await w.settle();
        await gives(w, document, "someone_new");
        w.clock.advance(MINUTE);
        return document;
      };

      const text = "We live at [covered].";
      const archive = await sends(await zipped(bytesOf("We live at 4 Shore Road.")));
      const { name } = newestOf(w, archive);
      const covers = await redacted(w, archive as never, await zipped(bytesOf(text)));
      const document = await fileOf(w, covers);
      await expunges(w, covers);
      assert.deepEqual(await w.done("ann", arrivalsToName, { document }), { arrivals: [], whole: false });
      for (const came of [null, name, "not_told"] as const)
        assert.equal((await filedBy(w, of, document, came, from("The sender"))).kept, "copy_not_fitting");
      assert.equal(await reacts(document), "copy_not_fitting");

      // The same bytes come from outside, in an archive within another whose inner one is expunged as well.
      const outer = await sends(await zipped(await zipped(bytesOf(text))), { name: "letter.txt.gz.gz" });
      const inner = await fileOf(w, outer);
      assert.equal(await fileOf(w, inner), document);
      await expunges(w, inner);
      const theirs = newestOf(w, outer);
      assert.deepEqual((await filedBy(w, of, document, theirs.name, from("The sender"))).kept, theirs.came);
      assert.equal((await filedBy(w, of, document, name, from("A second signer"))).kept, "copy_not_fitting");
      assert.equal(await reacts(document), "filed");

      // The original of this one, limited to a project, held the same file.
      const holds = await sends(await zipped(bytesOf("We wrote it in confidence.")), { limitedTo: [TIPS] });
      const opened = await redacted(w, holds as never, await renamed("We wrote it in confidence."));
      const file = await fileOf(w, opened);
      await expunges(w, opened);
      const { name: sent, came } = newestOf(w, holds);
      assert.deepEqual((await filedBy(w, of, file, sent, from("The sender"))).kept, came);
      assert.equal(await reacts(file), "filed");

      // A redacted archive redacted again: that the first held the same file, itself since expunged, makes it no letter.
      const first = await redacted(
        w,
        (await sends(await zipped(bytesOf("We answer from 4 Shore Road.")))) as never,
        await zipped(bytesOf("We answer from [covered].")),
      );
      const second = await redacted(w, first as never, await renamed("We answer from [covered]."));
      const twice = await fileOf(w, second);
      assert.equal(await fileOf(w, first), twice);
      await expunges(w, first);
      assert.equal(await reacts(twice), "copy_not_fitting");
    },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:yq4kcs — Only the submitter redacts its own material
  "what the original of an expunged copy came by is never a response's, though somebody sent that copy too, or it was limited":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const sends = async (packed: Uint8Array, over: object = {}) => {
        w.clock.advance(MINUTE);
        const { document } = await bring(w, packed, { name: "letter.txt.gz", ...over });
        await w.settle();
        await gives(w, document, "someone_new");
        w.clock.advance(MINUTE);
        return document;
      };
      /** Only what the sender's archive came by is told of, and only that is kept, before the copy is expunged and since. */
      const isTheirsAlone = async (
        document: string,
        theirs: ReturnType<typeof newestOf>,
        copy: string,
        not: string,
      ) => {
        const { name: original } = newestOf(w, not);
        for (const round of ["held", "expunged"]) {
          if (round === "expunged") await expunges(w, copy);
          const { arrivals: told } = await w.done("ann", arrivalsToName, { document });
          assert.deepEqual([round, told.map((one) => one.of)], [round, [theirs.name.of]]);
          assert.deepEqual((await filedBy(w, of, document, theirs.name, from(`One, ${round}`))).kept, theirs.came);
          const other = await filedBy(w, of, document, original, from(`Two, ${round}`));
          assert.equal(other.kept, "copy_not_fitting", round);
        }
      };

      // Somebody sent the archive, and the team made the same as its copy of another's.
      const packed = await zipped(bytesOf("We live at [covered]."));
      const sent = await sends(packed);
      const theirs = newestOf(w, sent);
      const covered = await sends(await zipped(bytesOf("We live at 4 Shore Road.")));
      assert.equal(await redacted(w, covered as never, packed), sent);
      await isTheirsAlone(await fileOf(w, sent), theirs, sent, covered);

      // The copy is limited as its original is, and holds a file that somebody else sent.
      const text = "We answer from [covered].";
      const open = await sends(await zipped(bytesOf(text)));
      const secret = await sends(await zipped(bytesOf("We answer from 9 Shore Road.")), { limitedTo: [TIPS] });
      const copy = await redacted(w, secret as never, await renamed(text), "home_address", "as_original");
      await isTheirsAlone(await fileOf(w, open), newestOf(w, open), copy, secret);

      // This original held the same file, so what it came by is one of them still.
      const whole = "We wrote it in confidence.";
      const holds = await sends(await zipped(bytesOf(whole)), { limitedTo: [TIPS] });
      const same = await sends(await renamed(whole));
      const file = await fileOf(w, same);
      assert.equal(await redacted(w, holds as never, await renamed(whole)), same);
      await expunges(w, same);
      const { name, came } = newestOf(w, holds);
      assert.deepEqual((await filedBy(w, of, file, name, from("The sender"))).kept, came);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a file that a limited archive held whole is what was sent, though no person gave that archive and the team's copy is expunged":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      /** A limited archive that a member says no one gave. */
      const sends = async (packed: Uint8Array) => {
        w.clock.advance(MINUTE);
        const { document } = await bring(w, packed, { name: "letter.txt.gz", limitedTo: [TIPS] });
        await w.settle();
        await gives(w, document, "no_one");
        w.clock.advance(MINUTE);
        return document;
      };
      const isFiled = async (document: string, archive: string, name: string) => {
        const { name: named, came } = newestOf(w, archive);
        assert.deepEqual((await filedBy(w, of, document, named, from(name))).kept, came);
      };

      // The original of the team's copy held the same file.
      const text = "We wrote it in confidence.";
      const original = await sends(await zipped(bytesOf(text)));
      const copy = await redacted(w, original as never, await renamed(text));
      const same = await fileOf(w, copy);
      await isFiled(same, original, "The sender");
      await expunges(w, copy);
      await isFiled(same, original, "A second signer");

      // Another archive brought the file that the team already held as its own copy.
      const covers = await redacted(
        w,
        (await sends(await zipped(bytesOf("We live at 4 Shore Road.")))) as never,
        await zipped(bytesOf("We live at [covered].")),
      );
      const document = await fileOf(w, covers);
      const theirs = await sends(await renamed("We live at [covered]."));
      await isFiled(document, theirs, "The sender");
      await expunges(w, covers);
      await isFiled(document, theirs, "A second signer");
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what stood whole in an archive, or came itself, is filed as what it is, though that archive was limited, or its copy is another's too":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const { inPlaceOf: _, ...said } = response(of);
      const { homeDetails: __, ...outside } = { ...said, ...NEIGHBOR };
      const files = (document: string, kind: "statement" | "reaction") => {
        const states = kind === "statement" ? { ...said, kind } : { ...outside, kind, summary: null };
        return w.done("ann", fileToDocket, { states, rests: { document, came: null } } as never);
      };
      const limited = async (text: string) => {
        const packed = await zipped(bytesOf(text));
        const { document } = await bring(w, packed, { name: "letter.txt.gz", limitedTo: [TIPS] as never });
        await w.settle();
        w.clock.advance(MINUTE);
        return document;
      };

      // The team held it already, so nothing says of it that the limited archive brought it too.
      const { document: speech } = await capture(w, "https://port.example.org/said", "We said it in public.");
      w.clock.advance(MINUTE);
      const holds = await limited("We said it in public.");
      const opened = await redacted(w, holds, await renamed("We said it in public."));
      assert.equal(await fileOf(w, opened), speech);
      await files(speech, "statement");
      await files(speech, "reaction");
      const brought = newestOf(w, holds);
      const told = await w.done("ann", arrivalsToName, { document: speech });
      assert.deepEqual([told.whole, told.arrivals.map((one) => one.of)], [true, [speech, holds]]);
      // Whoever may not see that archive is told that there may be others.
      const others = await w.done("dee", arrivalsToName, { document: speech });
      assert.deepEqual([others.whole, others.arrivals.map((one) => one.of)], [false, [speech]]);
      assert.equal((await filedBy(w, of, speech, null, from("The sender"))).kept, "arrival_unclear");
      assert.deepEqual((await filedBy(w, of, speech, brought.name, from("The sender"))).kept, brought.came);

      // Of the limited archive and of its open copy the same file is two documents.
      const archive = await limited("We wrote it in confidence.");
      const file = await fileOf(w, await redacted(w, archive, await renamed("We wrote it in confidence.")));
      assert.notEqual(file, await fileOf(w, archive));
      const { name, came } = newestOf(w, archive);
      const { arrivals, whole } = await w.done("ann", arrivalsToName, { document: file });
      assert.deepEqual([whole, arrivals.map(({ of: its, at }) => ({ of: its, at }))], [true, [name]]);
      assert.equal((await w.done("dee", arrivalsToName, { document: file })).whole, false);
      assert.deepEqual((await filedBy(w, of, file, null, from("The sender"))).kept, came);
      await files(file, "statement");

      // The same copy is made of another archive, whose letter gave an address besides.
      const letter = await archived(w, "We answer.");
      const other = await archived(w, "We answer from 4 Shore Road.");
      const copy = await renamed("We answer.");
      const [first, second] = [
        await redacted(w, letter.archive as never, copy),
        await redacted(w, other.archive as never, copy),
      ];
      assert.equal(first, second);
      assert.deepEqual(
        (await filedBy(w, of, letter.document, null, from("The sender"))).kept,
        newestOf(w, letter.archive).came,
      );
      await files(letter.document, "statement");
      // That the first archive held it is known of one that is gone.
      await expunges(w, letter.archive);
      await files(letter.document, "reaction");
    },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "a member is asked which arrival a response came by only where more than one fits, and may say that they can't tell":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const letter = await brings(w, "We disagree.");
      // The only one there is, and then the only one that nobody else's filing came by.
      const first = await w.done("bo", fileToDocket, asked(of, letter));
      assert.deepEqual(cameOf(w, first.filing), nthOf(w, letter, 0));
      await brings(w, "We disagree.", "bo");
      const second = await w.done("bo", fileToDocket, asked(of, letter, null, NEIGHBOR));
      assert.deepEqual(cameOf(w, second.filing), nthOf(w, letter, 1));

      // One letter of two people: both are taken, so neither is taken for the one.
      const third = { from: { who: "other", name: "Another neighbor" } };
      assert.equal(await w.refused("bo", fileToDocket, asked(of, letter, null, third)), "arrival_unclear");
      const { arrivals: told, whole } = await w.done("bo", arrivalsToName, { document: letter });
      assert.deepEqual(
        [whole, told.map(({ of: its, own }) => [its, own])],
        [
          true,
          [
            [letter, false],
            [letter, true],
          ],
        ],
      );
      const [one] = told;
      assert.ok(one !== undefined);
      const none = { of: one.of, at: "2026-12-01T00:00:00.000Z" };
      assert.equal(await w.refused("bo", fileToDocket, asked(of, letter, none, third)), "arrival_unknown");
      const named = await w.done("bo", fileToDocket, asked(of, letter, { of: one.of, at: one.at }, third));
      assert.deepEqual(cameOf(w, named.filing), nthOf(w, letter, 0));
      const fourth = { from: { who: "other", name: "A third neighbor" } };
      const untold = await w.done("bo", fileToDocket, asked(of, letter, "not_told", fourth));
      assert.equal(cameOf(w, untold.filing), "not_told");

      // One that reached the team before the day the response came isn't it; of what nobody gave, none is.
      const again = await brings(w, "Our answer.");
      await w.pass(2 * DAY);
      await brings(w, "Our answer.");
      const late = await w.done("bo", fileToDocket, asked(of, again, null, { received: today(w) }));
      assert.deepEqual(cameOf(w, late.filing), nthOf(w, again, 1));
      const { document: page } = await capture(w, "https://port.example.org/answer", "Our public answer.");
      const fetched = await w.done("bo", fileToDocket, asked(of, page));
      assert.equal(cameOf(w, fetched.filing), null);
      // Fetched before the day a response came, it isn't what that one came by; and that the member can't tell is kept.
      await w.pass(2 * DAY);
      const since = { ...NEIGHBOR, received: today(w) };
      assert.equal(await w.refused("bo", fileToDocket, asked(of, page, null, since)), "arrival_unclear");
      const unsaid = await w.done("bo", fileToDocket, asked(of, page, "not_told", since));
      assert.equal((await w.done("bo", readFiling, { filing: unsaid.filing })).senderUntold, true);
      // The one fetch is the first's: once somebody brings the same, that is the only one no other filing came by.
      await brings(w, "Our public answer.");
      const other = { from: { who: "other", name: "Another neighbor" } };
      const brought = await w.done("bo", fileToDocket, asked(of, page, null, other));
      assert.deepEqual(cameOf(w, brought.filing), nthOf(w, page, 1));
      const { arrivals: ways } = await w.done("bo", arrivalsToName, { document: page });
      assert.deepEqual(
        ways.map(({ gave }) => gave),
        ["no_one", "unstated"],
      );
    },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "the only arrival of a document is not taken for a response's where it was another's, or of before the day it came":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const letter = await brings(w, "We disagree.");
      const theirs = await w.done("bo", fileToDocket, asked(of, letter, null, NEIGHBOR));
      assert.equal(await w.refused("bo", fileToDocket, asked(of, letter)), "arrival_unclear");
      // The same person's is filed already, by whichever it came: nobody is asked.
      assert.equal(await w.refused("bo", fileToDocket, asked(of, letter, null, NEIGHBOR)), "filed_already");
      const { seen } = await w.done("bo", readFiling, { filing: theirs.filing });
      await w.done("bo", takeBackFiling, { filing: theirs.filing, seen, reason: "It is no response." });
      await withdraws(w, letter, 0);
      await w.pass(3 * DAY);
      const late = { received: today(w) };
      assert.equal(await w.refused("bo", fileToDocket, asked(of, letter, null, late)), "arrival_unclear");
      const { filing } = await w.done("bo", fileToDocket, asked(of, letter, "not_told", late));
      const { bars, senderUntold } = await w.done("ann", readFiling, { filing });
      assert.deepEqual([bars.includes("sender_withdrew"), senderUntold], [false, true]);
    },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "that no one gave a letter is asked anew each time, so that once its giver is stated their withdrawal holds it":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const letter = await brings(w, "We disagree.");
      const { at: arrived } = arrivals(w, letter)[0] ?? assert.fail("it arrived");
      const none = { document: letter, arrived, giver: "no_one", reason: "It lay on the counter." } as const;
      await w.done("ann", recordGiver, none);
      const { filing } = await w.done("bo", fileToDocket, asked(of, letter));
      assert.deepEqual(cameOf(w, filing), nthOf(w, letter, 0));
      const read = () => w.done("ann", readFiling, { filing });
      assert.equal((await read()).senderUntold, false);
      w.clock.advance(MINUTE);
      await withdraws(w, letter, 0);
      const { bars, seen } = await read();
      assert.ok(bars.includes("sender_withdrew"));
      const back = { filing, seen, because: "withdrawn", reason: "They took it back." } as const;
      assert.equal((await w.done("ann", declineFiling, back)).stands.is, "declined");
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "what its sender took back doesn't stand in the way of the same sent again, and a neighbor's withdrawal changes nothing of it":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const letter = await brings(w, "We disagree.");
      const theirs = await w.done("bo", fileToDocket, asked(of, letter, null, NEIGHBOR));
      await brings(w, "We disagree.");
      const subjects = await w.done("bo", fileToDocket, asked(of, letter));
      await withdraws(w, letter, 0);
      const states = async (over: object = {}, came: CameNamed | null = null) =>
        w.refused("bo", fileToDocket, asked(of, letter, came, over));
      await brings(w, "We disagree.");
      // The subject's stands, whoever else took the same words back; the neighbor's may be sent again.
      assert.equal(await states(), "filed_already");
      const [old] = (await w.done("bo", arrivalsToName, { document: letter })).arrivals;
      assert.ok(old !== undefined);
      // It is not sent again by the arrival that was taken back, nor by one that can't be told from it.
      assert.equal(await states(NEIGHBOR, { of: old.of, at: old.at }), "filed_already");
      assert.equal(await states(NEIGHBOR, "not_told"), "filed_already");
      const anew = await w.done("bo", fileToDocket, asked(of, letter, null, NEIGHBOR));
      assert.notEqual(anew.filing, theirs.filing);
      assert.deepEqual(cameOf(w, anew.filing), nthOf(w, letter, 2));
      assert.notEqual(anew.filing, subjects.filing);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "what came through the inbox is known by its own arrival, its item's or the doorbell's": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const words = { text: "We disagree." };
    const sends = async () => {
      const letter = { case: of, edition: 1, as: "other", name: "A neighbor", handed: words, contact: null };
      const { receipt: item } = await w.done(STRANGER, sendToDocket, letter as never);
      w.clock.advance(MINUTE);
      return { states: response(of, NEIGHBOR), rests: { item, stated: STATED } };
    };
    const first = await w.done("dee", fileToDocket, await sends());
    await w.settle();
    const letter = filingHeld(State.of(docketOf(w)), first.filing)?.document ?? assert.fail("it rests on one");

    const { receipt } = await w.done(STRANGER, knock, { material: words, note: null, contact: null, secret: null });
    const stated = { ...STATED, purpose: { question: null, project: null }, limitedTo: null };
    await w.done("dee", pullItem, { item: receipt, stated, reason: "It answers the case." } as never);
    w.clock.advance(MINUTE);
    const subjects = await w.done("bo", fileToDocket, asked(of, letter));
    const [items, knocks] = [cameOf(w, first.filing), cameOf(w, subjects.filing)];
    assert.deepEqual(
      [items, knocks],
      [0, 1].map((nth) => ({ ...nthOf(w, letter, nth), broughtAt: null })),
    );

    // Whoever knocked takes it back: the neighbor's stands, and the subject's may be sent again.
    const { source } = await w.done("dee", inboxItem, { item: receipt });
    const given = new Date(w.clock.now()).toISOString();
    const evidence = { words: "They wrote to us.", cites: null };
    await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
    assert.equal(await w.refused("dee", fileToDocket, await sends()), "filed_already");
    await brings(w, "We disagree.");
    const came = arrivals(w, letter).at(-1) ?? assert.fail("it came again");
    const again = await w.done("bo", fileToDocket, asked(of, letter, { of: letter, at: came.at }));
    assert.notEqual(again.filing, subjects.filing);
  },

  // canon:m99y27 — A source's disclosures, details, read log and marks are never exported
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "in a team's copy put back, an arrival whose day isn't known is never taken for the one, and is none where it entered the record before that day":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const { receipt } = await w.done(STRANGER, knock, {
        material: { text: "We disagree." },
        note: null,
        contact: null,
        secret: null,
      });
      const stated = { ...STATED, purpose: { question: null, project: null }, limitedTo: null };
      await w.pass(2 * DAY);
      const { filed } = await w.done("dee", pullItem, {
        item: receipt,
        stated,
        reason: "It answers the case.",
      } as never);
      const files = asked(of, filed.document, null, { received: today(w) });
      forgetsItems(s);
      assert.equal(await w.refused("bo", fileToDocket, files), "arrival_unclear");
      const letter = await brings(w, "We disagree.");
      const told = (await w.done("bo", arrivalsToName, { document: letter })).arrivals;
      assert.deepEqual(
        told.map(({ reached, throughInbox }) => [reached === null, throughInbox]),
        [
          [true, true],
          [false, false],
        ],
      );
      assert.equal(await w.refused("bo", fileToDocket, files), "arrival_unclear");
      await w.pass(2 * DAY);
      await brings(w, "We disagree.");
      const late = await w.done("bo", fileToDocket, asked(of, letter, null, { received: today(w) }));
      assert.deepEqual(cameOf(w, late.filing), nthOf(w, letter, 2));
    },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "an item that a member says no one gave is not taken for a response's that came after it": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const handed = { text: "We disagree." };
    const sent = { case: of, edition: 1, as: "other", name: "A neighbor", handed, contact: null };
    const { receipt: item } = await w.done(STRANGER, sendToDocket, sent as never);
    await w.pass(2 * DAY);
    const rests = { item, stated: STATED };
    const { filing } = await w.done("bo", fileToDocket, { states: response(of, NEIGHBOR), rests });
    const { seen, document } = await w.done("bo", readFiling, { filing });
    await w.done("bo", takeBackFiling, { filing, seen, reason: "It is no response." });
    const letter = document ?? assert.fail("it rests on one");
    const { at: arrived } = arrivals(w, letter)[0] ?? assert.fail("it arrived");
    const none = { document: letter, arrived, giver: "no_one", reason: "It lay on the counter." } as const;
    await w.done("bo", recordGiver, none);
    const subjects = asked(of, letter, null, { received: today(w) });
    assert.equal(await w.refused("bo", fileToDocket, subjects), "arrival_unclear");
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "in a team's copy put back, a withdrawal of before the day a response was sent isn't of it, and one of since is":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const before = new Date(w.clock.now()).toISOString();
      await w.pass(2 * DAY);
      const handed = { text: "We disagree." };
      const letter = { case: of, edition: 1, as: "subject", name: "The Port Board", handed, contact: null };
      const { receipt: item } = await w.done(STRANGER, sendToDocket, letter as never);
      w.clock.advance(MINUTE);
      const states = response(of, { received: today(w) });
      const { filing } = await w.done("bo", fileToDocket, { states, rests: { item, stated: STATED } });
      forgetsItems(s);
      const { document } = await w.done("bo", readFiling, { filing });
      const [came] = arrivals(w, document ?? assert.fail("it rests on one"));
      const giver = { document, arrived: came?.at, giver: "someone_new", reason: "I asked them." };
      const { source } = await w.done("bo", recordGiver, giver as never);
      const isWithdrawn = async (given: string) => {
        const evidence = { words: "They wrote to us.", cites: null };
        await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
        return (await w.done("ann", readFiling, { filing })).bars.includes("sender_withdrew");
      };
      assert.equal(await isWithdrawn(before), false);
      w.clock.advance(MINUTE);
      assert.equal(await isWithdrawn(new Date(w.clock.now()).toISOString()), true);
    },
});
