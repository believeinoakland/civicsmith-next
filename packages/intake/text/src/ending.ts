// How a landing ends: which text is then read, whichever way it came to its end, and what is written and told of it. One
// judgment says it, for whoever asks beforehand (`bodyText`) and for the transaction that does it.
import type { Unread } from "@civicsmith/found-formats";
import { compareProvenance, type FinishedReading, type PageUnread, type StatedWhy } from "@civicsmith/found-reading";
import { tiersEvidenced } from "@civicsmith/found-text-chain";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { clearLeftOver, dropText, leavePast, tellEnded, textAt } from "./clearing.ts";
import {
  accountOf,
  holdsUnits,
  indexed,
  type Missed,
  missedOf,
  type PageKept,
  pagesIn,
  provenanceOf,
  say,
  sayProvenance,
  says,
  spotOf,
  unitsOf,
  writeMissed,
} from "./held.ts";
import { hasPages, type Landing, landingOf, mayLandNow, needsBoth, pageWithWordsLeft } from "./landing.ts";
import { completeOf, isMissing, isPictureAlone, missingOf, whyUnread } from "./missing.ts";
import { type Body, LandingHold, type State, Writing } from "./state.ts";
import { BODY, LANDING, OF_BODY, PAGE, READING, UNIT } from "./tables.ts";
import { accept, packed, promised, refuse } from "./values.ts";

type Cut = NonNullable<FinishedReading["cut"]>;
/** How a landing comes to its end: with what the ladder says of it, or given up, with why where that is known. */
type Ending =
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
/** Why a page has no words, as the reason of an attempt that came to nothing for it. */
function whyOnPage(state: State, body: Body, page: number | null): StatedWhy {
  if (page === null) return ENDED_EARLY;
  const [row] = state.rows(
    sql`SELECT record ->> '$.unread' AS unread FROM ${PAGE[body.side]} WHERE body = ${body.body} AND page = ${page}`,
  );
  const code = row?.unread ?? "reader-ended";
  return code === "reader-ended" ? ENDED_EARLY : { why: "reader-failed", code: String(code) };
}

/** A page of which an engine was asked and answered: that it finds nothing there is what the page is found to hold. */
const FOUND_NOTHING: readonly (PageUnread | "no-pdf-worker")[] = ["not-legible", "nothing-read", "below-floor"];

/** Why a text may not take the place of the one held, whose words it would cost the document, `null` where it may: a
 *  page, a part or the rest is unread in it, by a failure, where the one held has words. What is as unread in the one
 *  held, for the same reason and with words in both, costs none. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
function costsWords(state: State, held: Body, beside: Body, cut: Cut | null): StatedWhy | null {
  if (!holdsUnits(state, held)) return null;
  const words = (body: Body) =>
    new Set(
      state
        .rows(
          sql`SELECT DISTINCT page FROM ${UNIT[body.side]} WHERE body = ${body.body} AND page IS NOT NULL AND at_seq = 0`,
        )
        .map(({ page }) => Number(page)),
    );
  const here = words(beside);
  const heldPages = new Map([...pagesIn(state, held)].map((one) => [one.record.page, one]));
  const heldWords = words(held);
  const stands = (one: PageKept | undefined) => (one === undefined ? null : whyUnread(one.record));
  for (const { record } of pagesIn(state, beside)) {
    const why = whyUnread(record);
    if (why === null || FOUND_NOTHING.includes(why) || !heldWords.has(record.page)) continue;
    if (here.has(record.page) && stands(heldPages.get(record.page)) === why) continue;
    return { why: "reader-failed", code: why };
  }
  const notComeTo = state.rows(
    sql`SELECT 1 FROM ${UNIT[held.side]} a WHERE a.body = ${held.body} AND a.page IS NOT NULL AND a.at_seq = 0 AND NOT EXISTS (SELECT 1 FROM ${PAGE[beside.side]} b WHERE b.body = ${beside.body} AND b.page = a.page) LIMIT 1`,
  );
  if (notComeTo.length > 0) return cut ?? ENDED_EARLY;
  if (cut !== null && !hasPages(state, held) && beside.read < held.reach) return cut;

  const same = ({ said }: Missed) => packed("part" in said ? [said.code, said.part, said.at] : [said]);
  const lacked = new Set(missedOf(state, held).map(same));
  for (const missed of missedOf(state, beside)) {
    if (missed.of === "rest" || !missed.said.textLost || lacked.has(same(missed))) continue;
    if (missed.of === "part" && !costsPart(state, held, missed.said)) continue;
    return { why: "reader-failed", code: missed.said.code };
  }
  return null;
}
/** Whether the text held has words where a part of the other is unread. A part that names no place may have held any of
 *  them. A picture's words are in neither text. */
function costsPart(state: State, held: Body, { code, at }: Unread): boolean {
  if (code === "picture-unread") return false;
  if (at === null) return true;
  return (
    state.rows(sql`SELECT 1 FROM ${UNIT[held.side]} WHERE body = ${held.body} AND spot = ${spotOf(at)} LIMIT 1`)
      .length > 0
  );
}

// ---- what would then be read ----

export const bodyText: typeof C.bodyText = (landing, document, reading, finished) => {
  const state = LandingHold.of(landing);
  const at = landingOf(state, document);
  if (at === null || at.reading !== reading) return refuse("landing_over");
  const judged = judgeEnd(state, at, { finished, cut: finished?.cut ?? null });
  if (judged.ends === "refused") return accept(null);
  const own = judged.ends === "first" || judged.ends === "takes";
  const body = own ? textAt(state, at.body) : judged.told;
  const rest = own ? (finished === null ? ENDED_EARLY : finished.cut) : judged.ends === "earlier" ? judged.why : null;
  const profile = says(state, body, "profile");
  if (profile === null) throw new Error("text: a text has no profile");
  let whole = true;
  for (const item of missingOf(state, body, rest === null ? null : restOf(rest)))
    if (isMissing(item) && !isPictureAlone(item)) {
      whole = false;
      break;
    }
  const { chain } = accountOf(state, body);
  return accept({
    profile,
    title: body.title,
    pages: body.pages,
    units: {
      *[Symbol.iterator]() {
        for (const unit of unitsOf(state, body)) yield indexed(unit, own ? (finished?.chain ?? chain) : chain);
      },
    },
    whole,
    takes: judged.ends !== "stays",
  });
};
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
  if (landing.reads === "pages") throw new Error("text: reading pages again in place isn't written yet");
  const { body } = landing;
  const w = new Writing(state, tx, body.document);
  clearLeftOver(w, body);
  const judged = judgeEnd(state, landing, ending);
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  const over = () => void w.run(sql`DELETE FROM ${LANDING} WHERE document = ${body.document}`);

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
    const pages = pagesDiffer(state, told, body);
    const before = { reading: told.reading, chain: accountOf(state, told).chain };
    leavePast(w, told, told.reading, body);
    dropText(w, told, body);
    hold(w, body);
    const now = { reading: body.reading, chain: accountOf(state, textAt(state, body)).chain };
    w.index.current(tx, body.document, body.reading);
    w.listener(tx, { document: body.document, capture: body.capture, before, now, pages, pictures: [] });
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

/** Refuses a document whole: what had landed goes, and what its bytes were told to be stays, with why. */
function refuseWhole(w: Writing, body: Body, why: StatedWhy, profile: C.DocumentProfile | null): void {
  const said = says(w.state, body, "profile") ?? profile;
  promised(said !== null, "a document is refused whole, and nothing says what its bytes were told to be");
  const { build, asked, counts } = accountOf(w.state, body);
  const was = textAt(w.state, body);
  dropText(w, body);
  if (was.told) w.index.current(w.theirs, w.document, null);
  w.run(
    sql`INSERT INTO ${BODY.held} (body, document, told, reading, capture, begun, title, pages, read, reach) VALUES (${body.body}, ${w.document}, 1, ${body.reading}, ${body.capture}, ${body.begun}, ${was.title}, ${was.pages}, 0, 0)`,
  );
  say(w, { ...body, side: "held" }, "profile", said);
  w.run(
    sql`INSERT INTO ${READING.held} (reading, document, n, at, build, asked, counts, why, complete, producers) VALUES (${body.reading}, ${w.document}, ${nextOf(w)}, ${w.at}, ${build}, ${asked === null ? null : packed(asked)}, ${packed({ ...counts, written: 0 })}, ${packed(why)}, 'stated', '[]')`,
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
/** Works out for a text that nobody finished what the ladder would have said of its counts. */
function sayGivenUp(w: Writing, body: Body): void {
  const { counts, chain } = accountOf(w.state, body);
  const [row] = w.run(
    sql`SELECT count(*) AS units, coalesce(sum(words), 0) AS words FROM ${UNIT[body.side]} WHERE body = ${body.body}`,
  );
  let tier: number | null = null;
  for (const { record } of pagesIn(w.state, body))
    if (record.glyphs > 0) for (const one of record.producers) tier = Math.max(tier ?? 0, one.tier ?? 0) || null;
  if (tier === null && chain !== null && Number(row?.units) > 0)
    for (const one of tiersEvidenced(chain)) tier = Math.max(tier ?? 0, one.tier ?? 0) || null;
  const now = { ...counts, written: Number(row?.units), failed: Math.max(1, counts.failed) };
  w.run(
    sql`UPDATE ${READING[body.side]} SET counts = ${packed(now)}, words_read = ${Number(row?.words)}, words_total = NULL, tier = ${tier} WHERE reading = ${body.reading}`,
  );
}
/** Writes what the ladder says of a reading into its account, and how it compares with the one held. */
function sayAccount(w: Writing, body: Body, { finished }: Ending, judged: Judged): void {
  w.run(sql`UPDATE ${READING.waiting} SET at = ${w.at} WHERE reading = ${body.reading}`);
  if (finished === null) return;
  const { chain, counters, words, tier, provenance } = finished;
  // canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
  const against = judged.ends === "takes" || judged.ends === "stays" ? judged.told : null;
  const compared = against === null ? null : compareProvenance(provenanceOf(w.state, against), provenance);
  w.run(
    sql`UPDATE ${READING.waiting} SET chain = ${chain === null ? null : packed(chain)}, counts = ${packed(counters)}, words_read = ${words.read}, words_total = ${words.total}, tier = ${tier}, digest = ${provenance.textSha256}, compared = ${compared === null ? null : packed(compared)} WHERE reading = ${body.reading}`,
  );
}

/** The place of a reading that ends after those a document has had. */
function nextOf(w: Writing): number {
  const [row] = w.run(sql`SELECT coalesce(max(n), 0) + 1 AS n FROM ${READING.held} WHERE document = ${w.document}`);
  return Number(row?.n);
}
/** Puts a reading's account among those the document has had. */
function moveAccount(w: Writing, reading: C.ReadingId): void {
  w.run(sql`INSERT INTO ${READING.held} SELECT * FROM ${READING.waiting} WHERE reading = ${reading}`);
  w.run(sql`UPDATE ${READING.held} SET n = ${nextOf(w)} WHERE reading = ${reading}`);
  w.run(sql`DELETE FROM ${READING.waiting} WHERE reading = ${reading}`);
}
/** Moves a text that landed to where the document's own is held. */
function hold(w: Writing, body: Body): void {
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
  moveAccount(w, body.reading);
  w.run(sql`UPDATE ${READING.held} SET why = ${packed(why)} WHERE reading = ${body.reading}`);
  leavePast(w, body, body.reading, stays, finished?.stated ? "stated" : completeOf(w.state, textAt(w.state, body)));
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
