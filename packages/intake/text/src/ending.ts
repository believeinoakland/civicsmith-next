// How a landing ends: which text is then read, whichever way it came to its end, and what is written and told of it. One
// judgment says it, for whoever asks beforehand (`bodyText`) and for the transaction that does it.
import type { Extent } from "@civicsmith/found-passages";
import { compareProvenance, type FinishedReading, type PageUnread, type StatedWhy } from "@civicsmith/found-reading";
import type { Chain } from "@civicsmith/found-text-chain";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Carried, carriedOver, halvesOf, inOrder, joined, keepPages, NOTHING_CARRIED } from "./carrying.ts";
import { clearLeftOver, dropFromIndex, dropText, leavePast, nextOf, tellEnded, textAt } from "./clearing.ts";
import { type Landing, landingOf, mayLandNow, needsBoth } from "./gate.ts";
import {
  accountOf,
  countUnits,
  holdsUnits,
  indexed,
  type Missed,
  missedOf,
  pageAt,
  pagesIn,
  pagesWithWords,
  say,
  sayProvenance,
  says,
  spotOf,
  toCompare,
  triedOf,
  type UnitKept,
  unitsOf,
  wordsRead,
  writeMissed,
  writeUnits,
} from "./held.ts";
import { endInPlace, gaveWords, recounted, stands } from "./in-place.ts";
import { hasPages, pageWithWordsLeft } from "./landing.ts";
import { completeOf, missingOf, tierOf, whyUnread } from "./missing.ts";
import { settlePictures } from "./pictures.ts";
import { meets } from "./places.ts";
import { type Body, LandingHold, type State, Writing } from "./state.ts";
import { BODY, LANDING, LINES, OF_BODY, PAGE, READING, SAYS } from "./tables.ts";
import { accept, packed, promised, refuse } from "./values.ts";

type Cut = NonNullable<FinishedReading["cut"]>;
/** How a landing comes to its end: with what the ladder says of it, or given up, with why where that is known. */
export type Ending =
  | { readonly finished: FinishedReading; readonly cut: Cut | null }
  | { readonly finished: null; readonly cut: Cut | null };

/** What is then read. `first`: this text, the document's first. `earlier`: what had landed of an earlier landing of the
 *  first reading, which this one never came as far as. `takes`: this text, in place of the one held. `stays`: the one
 *  held. `refused`: none. An attempt that changes nothing has why. */
type Judged =
  | { readonly ends: "first" }
  | { readonly ends: "earlier"; readonly told: Body; readonly why: StatedWhy }
  | { readonly ends: "takes"; readonly told: Body }
  | { readonly ends: "stays"; readonly told: Body; readonly why: StatedWhy }
  | { readonly ends: "refused"; readonly why: StatedWhy };

const ENDED_EARLY: StatedWhy = { why: "reader-ended" };

function judgeEnd(state: State, { body }: Landing, ending: Ending): Judged {
  const { finished, cut } = ending;
  const told = state.told(body.document);
  const stated = finished?.stated ?? null;
  if (told === null) {
    const why = stated ?? cut ?? (finished === null ? ENDED_EARLY : null);
    promised(why !== null, "a reading ended of which nothing landed, and nothing says why");
    return { ends: "refused", why };
  }
  if (told.body === body.body) return stated === null ? { ends: "first" } : { ends: "refused", why: stated };
  const failed = stated ?? cut;
  if (told.side === "waiting") {
    const page = pageWithWordsLeft(state, told, body);
    return { ends: "earlier", told, why: failed ?? whyOnPage(state, body, page) };
  }
  if (finished === null || stated !== null) return { ends: "stays", told, why: failed ?? ENDED_EARLY };
  const why = costsWords(state, told, body, cut);
  return why === null ? { ends: "takes", told } : { ends: "stays", told, why };
}
/** Why a page has no words, or fewer, as the reason of an attempt that came to nothing for it. */
function whyOnPage(state: State, body: Body, page: number | null): StatedWhy {
  const record = page === null ? undefined : pageAt(state, body, page)?.record;
  const code = (record === undefined ? null : whyUnread(record)) ?? "reader-ended";
  return code === "reader-ended" ? ENDED_EARLY : { why: "reader-failed", code };
}

/** Of a page an engine was asked for: it found nothing there that it could give. */
const FOUND_NOTHING: readonly (PageUnread | "no-pdf-worker")[] = ["not-legible", "nothing-read", "below-floor"];

/** Why a text may not take the place of the one held, whose words it would cost the document, `null` where it may: a
 *  page, a part or the rest is unread in it where the one held has words, because the file, a reader or a worker failed or
 *  found nothing. A page with the very same words costs none, whatever is newly told of what it lacks. What is as unread
 *  in the one held costs none where no word is lost: a page with as much text, for the same reason or one an engine finds
 *  nothing more on; and a part with words in both. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
function costsWords(state: State, held: Body, beside: Body, cut: Cut | null): StatedWhy | null {
  if (!holdsUnits(state, held)) return null;
  const heldPages = new Map([...pagesIn(state, held)].map((one) => [one.record.page, one]));
  // A page half landed keeps its words, whatever became of it beside.
  const halves = halvesOf(state, held, beside);
  const heldWords = new Set(pagesWithWords(state, held).filter((page) => !halves.includes(page)));
  for (const { record } of pagesIn(state, beside)) {
    const why = whyUnread(record);
    if (why === null || !heldWords.has(record.page)) continue;
    const was = heldPages.get(record.page)?.record;
    if (was !== undefined && was.textSha256 !== null && was.textSha256 === record.textSha256) continue;
    const wasWhy = was === undefined ? null : whyUnread(was);
    const isAsUnread = wasWhy !== null && (wasWhy === why || FOUND_NOTHING.includes(why));
    if (isAsUnread && was !== undefined && record.glyphs >= was.glyphs) continue;
    return { why: "reader-failed", code: why };
  }
  const comeTo = new Set([...pagesIn(state, beside)].map(({ record }) => record.page));
  if ([...heldWords].some((page) => !comeTo.has(page))) return cut ?? ENDED_EARLY;
  if (cut !== null && !hasPages(state, held) && beside.read < held.reach) return cut;
  const refused = says(state, beside, "structureRefused") as { readonly code: string } | null;
  if (refused !== null && says(state, held, "structureRefused") === null)
    return { why: "reader-failed", code: refused.code };

  const same = ({ said }: Missed) => packed("part" in said ? [said.code, said.part, said.at] : [said]);
  const lacked = new Set(missedOf(state, held).map(same));
  const parts: { readonly at: Extent; readonly code: string; readonly isLacked: boolean }[] = [];
  for (const missed of missedOf(state, beside)) {
    // A picture's words are in neither text.
    if (missed.of === "rest" || !missed.said.textLost || missed.said.code === "picture-unread") continue;
    const { code } = missed.said;
    const isLacked = lacked.has(same(missed));
    const at = missed.of === "part" ? missed.said.at : null;
    // What names no place may have held any of the words.
    if (at !== null) parts.push({ at, code, isLacked });
    else if (!isLacked) return { why: "reader-failed", code };
  }
  if (parts.length === 0) return null;
  const were = placesWithWords(state, held, parts);
  const lackedAlike = were.filter(({ isLacked }) => isLacked);
  const are = new Set(lackedAlike.length === 0 ? [] : placesWithWords(state, beside, lackedAlike));
  const lost = were.find((part) => !are.has(part));
  return lost === undefined ? null : { why: "reader-failed", code: lost.code };
}
/** Those of some parts, each at its place, where a text has words of its own: at the place, in it or around it. */
function placesWithWords<P extends { readonly at: Extent }>(
  state: State,
  body: Body,
  parts: readonly P[],
): readonly P[] {
  const left = new Set(parts);
  for (const { place, cell, tried } of unitsOf(state, body)) {
    if (left.size === 0) break;
    if (tried !== null) continue;
    for (const part of left) if (meets(part.at, place) || (cell !== null && meets(part.at, cell))) left.delete(part);
  }
  return parts.filter((part) => !left.has(part));
}

// ---- what would then be read ----

export const bodyText: typeof C.bodyText = (landing, document, reading, finished) => {
  const state = LandingHold.of(landing);
  const at = landingOf(state, document);
  if (at === null || at.reading !== reading) return refuse("landing_over");
  if (at.reads === "pages") return accept(textOf(state, at.body, { takes: gaveWords(at) }));
  const judged = judgeEnd(state, at, { finished, cut: finished?.cut ?? null });
  if (judged.ends === "refused") return accept(null);
  if (judged.ends === "stays") return accept(textOf(state, judged.told, { takes: false }));
  if (judged.ends === "earlier") return accept(textOf(state, judged.told, { takes: true, rest: judged.why }));
  const now = textAt(state, at.body);
  const body = { ...now, pages: now.pages ?? finished?.facts?.pages ?? null };
  const rest = finished === null ? ENDED_EARLY : finished.cut;
  const chain = finished === null ? accountOf(state, body).chain : finished.chain;
  if (judged.ends === "first") return accept(textOf(state, body, { takes: true, rest, chain }));
  const carried = carriedOver(state, judged.told, body);
  return accept(
    textOf(state, body, { takes: true, rest, carried, chain: chainOver(state, judged.told, body, chain, carried) }),
  );
};
/** A text as `bodyText` gives it, with what it would be given of another. */
function textOf(
  state: State,
  body: Body,
  given: {
    readonly takes: boolean;
    readonly rest?: StatedWhy | null;
    readonly chain?: Chain | null;
    readonly carried?: Carried;
  },
): C.BodyText {
  const { rest = null, carried = NOTHING_CARRIED } = given;
  const chain = given.chain === undefined ? accountOf(state, body).chain : given.chain;
  const profile = says(state, body, "profile");
  if (profile === null) throw new Error("text: a text has no profile");
  let whole = carried.halves.length === 0;
  for (const { text } of missingOf(state, body, { ending: rest === null ? null : restOf(rest) }))
    if (text) {
      whole = false;
      break;
    }
  return {
    profile,
    title: body.title,
    pages: body.pages,
    units: {
      *[Symbol.iterator]() {
        const waiting = [...carried.units];
        for (const unit of unitsOf(state, body)) {
          while (waiting[0] !== undefined && inOrder(waiting[0], unit) < 0)
            yield indexed(waiting.shift() as UnitKept, chain);
          yield indexed(unit, chain);
        }
        for (const unit of waiting) yield indexed(unit, chain);
      },
    },
    whole,
    takes: given.takes,
  };
}
/** The chain of a text that takes the place of another, once it has that one's pages half landed. */
const chainOver = (state: State, held: Body, body: Body, chain: Chain | null, { halves }: Carried): Chain | null =>
  halves.length === 0
    ? chain
    : joined([
        { chain, pages: pagesWithWords(state, body) },
        { chain: accountOf(state, held).chain, pages: halves },
      ]);
/** Why a reading ended before the document did, as the text says it of its rest. */
const restOf = (why: StatedWhy): Missed => {
  const code = why.why === "reader-failed" ? why.code : "reader-ended";
  return { of: "rest", said: { of: "rest", code } as Extract<Missed, { of: "rest" }>["said"] };
};

// ---- the end ----

export const endBody: typeof C.endBody = (landing, tx, ctx, document, reading, finished, profile) => {
  const state = LandingHold.of(landing);
  const may = mayLandNow(state, ctx, document, reading);
  if (!may.ok) return may;
  promised(may.value.given === 0, "a reading ended while a piece of it had not landed whole");
  return ended(state, tx, may.value, { finished, cut: finished.cut }, profile);
};
export const giveUpBody: typeof C.giveUpBody = (landing, tx, document, reading, why, profile) => {
  const state = LandingHold.of(landing);
  const at = landingOf(state, document);
  if (at === null || at.reading !== reading) return refuse("landing_over");
  return ended(state, tx, at, { finished: null, cut: why }, profile);
};

function ended(
  state: State,
  tx: Transaction,
  landing: Landing,
  ending: Ending,
  profile: C.DocumentProfile | null,
): Outcome<C.BodyEnded, never> {
  needsBoth(state);
  const { body } = landing;
  const w = new Writing(state, tx, body.document);
  clearLeftOver(w, body);
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  const over = () => void w.run(sql`DELETE FROM ${LANDING} WHERE document = ${body.document}`);
  if (landing.reads === "pages") {
    const answer = endInPlace(w, landing, ending);
    over();
    return accept(answer);
  }
  const judged = judgeEnd(state, landing, ending);

  if (judged.ends === "refused") {
    refuseWhole(w, body, judged.why, profile);
    over();
    return accept({ took: false, pages: null, reading: null });
  }
  sayAccount(w, body, ending, judged);
  if (judged.ends === "first") {
    sayEnd(w, body, ending);
    hold(w, body);
    tellFirst(w, body);
    over();
    return accept({ took: true, pages: null, reading: body.reading });
  }
  const { told } = judged;
  if (judged.ends === "takes") {
    sayEnd(w, body, ending);
    carry(w, told, body);
    const pages = pagesDiffer(state, told, body);
    const before = { reading: told.reading, chain: accountOf(state, told).chain };
    leavePast(w, told, told.reading, body);
    const pictures = settlePictures(w, body, told);
    dropText(w, told, body);
    hold(w, body);
    const now = { reading: body.reading, chain: accountOf(state, textAt(state, body)).chain };
    w.index.current(tx, body.document, body.reading);
    w.listener(tx, { document: body.document, capture: body.capture, before, now, pages, pictures });
    tellEnded(w, body.reading, told.reading);
    over();
    return accept({ took: true, pages, reading: body.reading });
  }
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  if (judged.ends === "earlier") {
    writeMissed(w, told, [restOf(judged.why)]);
    sayGivenUp(w, told);
    hold(w, told);
  }
  const stays = judged.ends === "earlier" ? textAt(state, told) : told;
  attempted(w, body, stays, judged.why, ending);
  if (judged.ends === "earlier") tellFirst(w, stays);
  over();
  return accept({
    took: judged.ends === "earlier",
    pages: judged.ends === "earlier" ? null : [],
    reading: told.reading,
  });
}

/** Gives a text what it keeps of the one whose place it takes. */
function carry(w: Writing, told: Body, body: Body): void {
  const { state } = w;
  const carried = carriedOver(state, told, body);
  const { halves } = carried;
  if (halves.length > 0) {
    const { chain, counts, words } = accountOf(state, body);
    const over = chainOver(state, told, body, chain, carried);
    const was = halves.map((page) => stands(state, body, page));
    keepPages(w, told, body, halves);
    const now = recounted(
      counts,
      was.map((before, i) => [before, stands(state, body, halves[i] as number)]),
    );
    const more = halves.reduce((sum, page) => sum + countUnits(state, body, page).words, words?.read ?? 0);
    w.run(
      sql`UPDATE ${READING.waiting} SET chain = ${packed(over)}, counts = ${packed(now)}, words_read = ${more}, words_total = NULL, tier = ${tierOf(state, body)} WHERE reading = ${body.reading}`,
    );
  }
  const pictures = carried.units.filter(({ tried }) => tried !== null);
  if (pictures.length === 0) return;
  writeUnits(w, body, pictures);
  // The index has them already, but as they stood: one that what shows it now hides, or shows, is given it anew.
  const were = wordsRead(state, told);
  const others = pictures.filter((unit) => {
    const was = were.get(spotOf(unit.place))?.unit;
    return was === undefined || packed(indexed(was, null)) !== packed(indexed(unit, null));
  });
  if (others.length > 0) {
    const { chain } = accountOf(state, body);
    dropFromIndex(
      w,
      others.map(({ n }) => ({ n })),
    );
    w.index.take(
      w.theirs,
      w.document,
      body.reading,
      others.map((unit) => indexed(unit, chain)),
    );
  }
  const spots = JSON.stringify(pictures.map(({ place }) => spotOf(place)));
  w.run(
    sql`INSERT INTO ${LINES[body.side]} SELECT ${body.body}, spot, first, document, lines FROM ${LINES[told.side]} WHERE body = ${told.body} AND spot IN (SELECT value FROM json_each(${spots}))`,
  );
}

/** Refuses a document whole: what had landed goes, and what its bytes were told to be stays, with why. */
function refuseWhole(w: Writing, body: Body, why: StatedWhy, profile: C.DocumentProfile | null): void {
  const said = says(w.state, body, "profile") ?? profile;
  promised(said !== null, "a document is refused whole, and nothing says what its bytes were told to be");
  const { build, asked, counts } = accountOf(w.state, body);
  const was = textAt(w.state, body);
  const producers = triedOf(w.state, body);
  dropText(w, body);
  if (was.told) w.index.current(w.theirs, w.document, null);
  w.run(
    sql`INSERT INTO ${BODY.held} (body, document, told, reading, begun, title, pages, read, reach) VALUES (${body.body}, ${w.document}, 1, ${body.reading}, ${body.begun}, ${was.title}, ${was.pages}, 0, 0)`,
  );
  say(w, { ...body, side: "held" }, "profile", said);
  w.run(
    sql`INSERT INTO ${READING.held} (reading, document, capture, n, at, build, asked, counts, why, complete, producers) VALUES (${body.reading}, ${w.document}, ${body.capture}, ${nextOf(w)}, ${w.at}, ${build}, ${asked === null ? null : packed(asked)}, ${packed({ ...counts, written: 0 })}, ${packed(why)}, 'stated', ${packed(producers)})`,
  );
  tellEnded(w, null, null);
}

/** Writes what the end tells of a text: how its rest was lost, and what only the whole of it says. */
function sayEnd(w: Writing, body: Body, { finished, cut }: Ending): void {
  if (cut !== null) writeMissed(w, body, [restOf(cut)]);
  if (finished === null) return sayGivenUp(w, body);
  say(w, body, "encoding", finished.totals?.encoding);
  say(w, body, "dialect", finished.totals?.dialect);
  if (finished.totals !== null) {
    const { paragraphs, rows, setAside } = finished.totals;
    say(w, body, "totals", { paragraphs, rows, setAside });
  }
  say(w, body, "facts", finished.facts === null ? null : { ...finished.facts, pageImages: null });
  sayProvenance(w, body, finished.provenance);
  const pages = finished.facts?.pages ?? null;
  if (pages !== null)
    w.run(sql`UPDATE ${BODY[body.side]} SET pages = ${pages} WHERE body = ${body.body} AND pages IS NULL`);
}
/** Works out for a text that nobody finished what the ladder would have said of its counts, and dates its end. */
function sayGivenUp(w: Writing, body: Body): void {
  const { counts } = accountOf(w.state, body);
  const { units, words } = countUnits(w.state, body, null);
  const now = { ...counts, written: units, failed: Math.max(1, counts.failed) };
  w.run(
    sql`UPDATE ${READING[body.side]} SET at = ${w.at}, counts = ${packed(now)}, words_read = ${words}, words_total = NULL, tier = ${tierOf(w.state, body)} WHERE reading = ${body.reading}`,
  );
}
/** Writes what the ladder says of a reading into its account, and how it compares with the one held. */
function sayAccount(w: Writing, body: Body, { finished }: Ending, judged: Judged): void {
  // canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
  const against = judged.ends === "takes" || judged.ends === "stays" ? judged.told : null;
  const now = () => finished?.provenance ?? toCompare(w.state, body);
  const compared = against === null ? null : packed(compareProvenance(toCompare(w.state, against), now()));
  w.run(sql`UPDATE ${READING.waiting} SET at = ${w.at}, compared = ${compared} WHERE reading = ${body.reading}`);
  if (finished === null) return;
  const { chain, counters, words, tier, provenance } = finished;
  w.run(
    sql`UPDATE ${READING.waiting} SET chain = ${chain === null ? null : packed(chain)}, counts = ${packed(counters)}, words_read = ${words.read}, words_total = ${words.total}, tier = ${tier}, digest = ${provenance.textSha256} WHERE reading = ${body.reading}`,
  );
}

/** Puts a reading's account among those the document has had. */
function moveAccount(w: Writing, reading: C.ReadingId): void {
  w.run(sql`INSERT INTO ${READING.held} SELECT * FROM ${READING.waiting} WHERE reading = ${reading}`);
  w.run(sql`UPDATE ${READING.held} SET n = ${nextOf(w)} WHERE reading = ${reading}`);
  w.run(sql`DELETE FROM ${READING.waiting} WHERE reading = ${reading}`);
}
/** Moves a text that landed to where the document's own is held. */
function hold(w: Writing, body: Body): void {
  w.run(sql`DELETE FROM ${SAYS.waiting} WHERE body = ${body.body} AND what = 'tried'`);
  for (const table of OF_BODY) {
    w.run(sql`INSERT INTO ${table.held} SELECT * FROM ${table.waiting} WHERE body = ${body.body}`);
    w.run(sql`DELETE FROM ${table.waiting} WHERE body = ${body.body}`);
  }
  w.run(sql`INSERT INTO ${BODY.held} SELECT * FROM ${BODY.waiting} WHERE body = ${body.body}`);
  w.run(sql`UPDATE ${BODY.held} SET told = 1 WHERE body = ${body.body}`);
  w.run(sql`DELETE FROM ${BODY.waiting} WHERE body = ${body.body}`);
  moveAccount(w, body.reading);
}
/** Keeps the account of a reading that took no place, and nothing else of it. */
function attempted(w: Writing, body: Body, stays: Body, why: StatedWhy, { finished, cut }: Ending): void {
  if (cut !== null) writeMissed(w, body, [restOf(cut)]);
  if (finished === null) sayGivenUp(w, body);
  else sayProvenance(w, body, finished.provenance);
  const complete = finished?.stated ? "stated" : completeOf(w.state, textAt(w.state, body));
  leavePast(w, body, body.reading, stays, complete);
  const tried = packed(triedOf(w.state, body));
  moveAccount(w, body.reading);
  w.run(sql`UPDATE ${READING.held} SET why = ${packed(why)}, producers = ${tried} WHERE reading = ${body.reading}`);
  dropText(w, body, stays);
}
function tellFirst(w: Writing, body: Body): void {
  const now = { reading: body.reading, chain: accountOf(w.state, textAt(w.state, body)).chain };
  const { document, capture } = body;
  w.listener(w.theirs, { document, capture, before: null, now, pages: null, pictures: [] });
  tellEnded(w, body.reading, null);
}

/** The pages whose words, or whose reader, are others in one text than in another, `null` where neither has pages. */
export function pagesDiffer(state: State, one: Body, other: Body): readonly number[] | null {
  if (!hasPages(state, one) && !hasPages(state, other)) return null;
  const from = (a: Body, b: Body) =>
    state
      .rows(
        sql`SELECT a.page FROM ${PAGE[a.side]} a LEFT JOIN ${PAGE[b.side]} b ON b.body = ${b.body} AND b.page = a.page
          WHERE a.body = ${a.body} AND (b.page IS NULL OR a.record ->> '$.textSha256' IS NOT b.record ->> '$.textSha256' OR a.record ->> '$.producers' <> b.record ->> '$.producers')`,
      )
      .map(({ page }) => Number(page));
  return [...new Set([...from(one, other), ...from(other, one)])].sort((a, b) => a - b);
}
