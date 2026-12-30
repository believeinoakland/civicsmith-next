// The searches of a run: the system's, which `searchWeb` makes; an AI's own, which it is told of; what is kept of each;
// and the look that each owes the log.

import type { OwnSearch } from "@civicsmith/fleet-agent";
import { type PublicAddress, readPublicAddress } from "@civicsmith/intake-addresses";
import { type Id, type Instant, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems, RefusalFact, RunId } from "@civicsmith/kernel-ops";
import { parseActor, sql, type Transaction } from "@civicsmith/kernel-store";
import { addressesIn } from "@civicsmith/slice-answer-check";
import { carryLook, type LookGiven, type LookId } from "@civicsmith/slice-looks";
import {
  type EngineId,
  enginesReady,
  ownBrowserSearch,
  SEARCH_WORDS,
  type SearchCode,
  searchFor,
  searchServing,
  searchWords,
  type WebResult,
} from "@civicsmith/slice-web-search";
import type * as C from "../contract.ts";
import { RUN_WEB_LIMITS, RUN_WEB_PACKAGE } from "./declare.ts";
import { send, show } from "./shown.ts";
import { type OpenAnswer, openAnswer, runIn, State, stillOpen, textOrNull } from "./state.ts";
import { ANSWER, CALL, OWED, SEARCH, WORDS } from "./tables.ts";
import { accept, firstOf, limitOf, must, refuse } from "./values.ts";

/** The most searches one answer is shown to have. */
const SEARCHES_SHOWN = 100;
/** The assistant, as the log has a caller of its class. */
const ASSISTANT = must(parseActor("assistant"), "the assistant's name as an actor");

// ---- how a search came out ----

/** What each refusal of an engine's is, as how a search came out. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const CAME = {
  search_refused: "refused",
  search_no_credit: "no_credit",
  search_unreached: "unreached",
  engine_unready: "unready",
} as const satisfies Record<SearchCode, C.SearchCame>;
/** What each search is in the log: `condition` says why where nothing could be told, by the code a search is refused
 *  with, or that its results were kept from us. */
// canon:arfq6z — What each level's looks record
export const LOOK_OF = {
  found: { state: "partial", condition: null },
  results_untold: { state: "looked_indeterminate", condition: "results_untold" },
  nothing_found: { state: "looked_absent", condition: null },
  refused: { state: "looked_indeterminate", condition: "search_refused" },
  no_credit: { state: "looked_indeterminate", condition: "search_no_credit" },
  unreached: { state: "looked_indeterminate", condition: "search_unreached" },
  unready: { state: "looked_indeterminate", condition: "engine_unready" },
} as const satisfies Record<
  C.SearchCame,
  { readonly state: LookGiven["state"]; readonly condition: SearchCode | C.ResultsUntold | null }
>;

/** How a search came out that no engine could make, so that its member may make it themself. */
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
const UNMADE: ReadonlySet<string> = new Set<C.SearchCame>(Object.values(CAME));

type Made = {
  readonly at: Instant;
  readonly by: C.SearchedBy;
  readonly words: string | null;
  readonly came: C.SearchCame;
  readonly askAgain: Instant | null;
  readonly captures: boolean;
  readonly others: readonly EngineId[];
};
/** Keeps one search, with its look owed, and answers its number; and its words, unless those of its answer's searches
 *  were removed since it was made. */
function keepSearch(state: State, tx: Transaction, of: C.RunAnswer, made: Made): number {
  const { run, answer } = of;
  const { by } = made;
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${SEARCH} (run, answer, at, kept, made_by, engine, ai, came, ask_again, captures, others) VALUES (${run}, ${answer}, ${made.at}, ${state.instant()}, ${by.by}, ${by.engine}, ${by.by === "ai" ? by.ai : null}, ${made.came}, ${made.askAgain}, ${made.captures ? 1 : 0}, ${JSON.stringify(made.others)}) RETURNING search`,
  );
  const search = Number(row?.search);
  runIn(tx, sql`INSERT INTO ${OWED} (search, message) VALUES (${search}, ${state.mark()})`);
  const [held] = runIn(
    tx,
    sql`SELECT is_open, over, words_gone FROM ${ANSWER} WHERE run = ${run} AND answer = ${answer}`,
  );
  const gone = textOrNull(held?.words_gone);
  const areGone = gone !== null && (held?.is_open !== 1 || Date.parse(made.at) <= Date.parse(gone));
  const { words } = made;
  if (words === null || words.trim() === "" || areGone) return search;
  const first = firstOf(words, RUN_WEB_LIMITS.search);
  runIn(
    tx,
    sql`INSERT INTO ${WORDS} (search, run, answer, words, is_cut, over) VALUES (${search}, ${run}, ${answer}, ${first}, ${first === words ? 0 : 1}, ${textOrNull(held?.over)})`,
  );
  return search;
}

export const searchesOf: typeof C.searchesOf = (web, { run, answer }) =>
  State.of(web)
    .rows(
      sql`SELECT s.*, w.words, w.is_cut FROM ${SEARCH} s LEFT JOIN ${WORDS} w ON w.search = s.search AND w.is_withheld = 0 WHERE s.run = ${run} AND s.answer = ${answer} ORDER BY s.search DESC LIMIT ${SEARCHES_SHOWN}`,
    )
    .map((row) => {
      const engine = textOrNull(row.engine);
      const words = textOrNull(row.words);
      return {
        at: String(row.at),
        by: row.made_by === "ai" ? { by: "ai", ai: String(row.ai), engine } : { by: "engine", engine },
        words,
        cut: row.is_cut === 1,
        look: textOrNull(row.look),
        came: String(row.came),
        askAgain: textOrNull(row.ask_again),
        captures: row.captures === 1,
        others: JSON.parse(String(row.others)),
        ownBrowser: words !== null && UNMADE.has(String(row.came)) ? ownBrowserSearch(words) : null,
      } as C.WebSearched;
    });

// ---- the looks ----

/** Hands these searches' looks to the log. The log lives in another scope, so each is given once its search is kept, and
 *  again until it is answered: by its message id the log writes it once. A look the log refuses is a defect here. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function carry(state: State, searches: readonly number[]): void {
  for (const search of searches) {
    const [row] = state.rows(
      sql`SELECT o.message, s.run, s.at, s.engine, s.came FROM ${OWED} o JOIN ${SEARCH} s ON s.search = o.search WHERE o.search = ${search}`,
    );
    if (row === undefined) continue;
    const { state: found, condition } = LOOK_OF[String(row.came) as C.SearchCame];
    const run = String(row.run) as RunId;
    const logged = must(
      carryLook(
        state.given.looks,
        RUN_WEB_PACKAGE,
        String(row.message),
        { by: ASSISTANT, class: "assistant", run: run as string as Id<string> },
        {
          at: String(row.at) as Instant,
          level: "internet",
          authority: { kind: "run", act: run as string as Id<string> },
          subject: { kind: "web_search", engine: textOrNull(row.engine) as ForeignCode | null },
          state: found,
          governed: false,
          condition: condition as ForeignCode | null,
          bound: null,
          result: null,
          change: null,
          detail: null,
        },
      ),
      "the look of a search",
    );
    if (logged.logged !== "row") throw new TypeError("run-web: no search is a revisit of another");
    const look: LookId = logged.look;
    state.transact(null, (tx) => {
      runIn(tx, sql`UPDATE ${SEARCH} SET look = ${look} WHERE search = ${search}`);
      runIn(tx, sql`DELETE FROM ${OWED} WHERE search = ${search}`);
      return accept(true);
    });
  }
}
export const carryOwedLooks: typeof C.carryOwedLooks = (web, limit) => {
  const state = State.of(web);
  const owed = state.rows(sql`SELECT search FROM ${OWED} ORDER BY search LIMIT ${limitOf(limit, 1_000)}`);
  carry(
    state,
    owed.map((row) => Number(row.search)),
  );
  return Number(state.rows(sql`SELECT count(*) AS left FROM ${OWED}`)[0]?.left);
};

// ---- the system's search ----

const fact = (name: string, value: string | number): RefusalFact => ({ name, value });
/** The addresses that stand in a search's results: each result's own, and those in its title and its words. */
const addressesOf = (results: readonly WebResult[]): readonly PublicAddress[] =>
  results.flatMap(({ address, title, says }) => {
    const own = readPublicAddress(address);
    return [...(own.ok ? [own.value] : []), ...addressesIn(title), ...addressesIn(says)];
  });
/** Keeps what a search sent and showed the answer it was made toward, unless the run has ended since, or works toward
 *  another. What a search asked for is sent before what it brings is shown. */
function showSearch(
  state: State,
  tx: Transaction,
  of: C.RunAnswer,
  { words, results }: { readonly words: string | null; readonly results: readonly WebResult[] },
): void {
  const to = stillOpen(state, of);
  if (to === null) return;
  if (words !== null) send(tx, to.run, addressesIn(words));
  show(tx, to, addressesOf(results), { by: "found" });
}

export async function searchRun(state: State, ctx: CallContext, args: { readonly words: string }) {
  const to: OpenAnswer | null = ctx.run === null ? null : openAnswer(state, ctx.run.id);
  // The run may end between the assistant's gate and here.
  if (to === null) return refuse("run_closed");
  const words = searchWords(args.words);
  if (!words.ok) {
    if (words.code !== "words_too_long") return refuse(words.code);
    const parts = args.words.trim().split(/\s+/);
    const isLong = parts.join(" ").length > SEARCH_WORDS.characters;
    const [size, bound, of] = isLong
      ? [parts.join(" ").length, SEARCH_WORDS.characters, "characters"]
      : [parts.length, SEARCH_WORDS.words, "words"];
    return refuse(words.code, {
      facts: [fact("size", size), fact("bound", bound), { name: "counted_in", code: of }],
    } satisfies OffendingItems);
  }
  const at = state.instant();
  const asked = await searchFor(state.given.search, { member: to.member, words: words.value });
  const search = state.transact(ctx, (tx) => {
    const engine = asked.ok ? asked.value.engine : asked.engine;
    const results = asked.ok ? asked.value.results : [];
    const kept = keepSearch(state, tx, to, {
      at,
      by: { by: "engine", engine },
      words: words.value,
      came: asked.ok ? (results.length > 0 ? "found" : "nothing_found") : CAME[asked.code],
      askAgain: asked.ok ? null : asked.askAgain,
      captures: true,
      others: asked.ok ? [] : asked.others,
    });
    showSearch(state, tx, to, { words: args.words, results });
    return accept(kept);
  });
  carry(state, [must(search, "keeping a search")]);
  if (asked.ok) return accept(asked.value);
  const { code, engine, askAgain, others } = asked;
  return refuse(code, {
    ...(askAgain === null ? {} : { askAgain }),
    facts: [fact("engine", engine), ...others.map((one) => fact("other_engine", one))],
  } satisfies OffendingItems);
}

// ---- an AI's own search ----

export const searchBy: typeof C.searchBy = (web, run, own) => {
  const state = State.of(web);
  const to = openAnswer(state, run);
  if (to === null) return "none";
  if (own === "none") return "system";
  const failed = state.rows(
    sql`SELECT kept, came FROM ${SEARCH} WHERE run = ${run} AND made_by = 'ai' AND came IN ('refused', 'unreached') ORDER BY search`,
  );
  const first = failed[0];
  if (first === undefined) return "own";
  const { chosenAt } = searchServing(state.given.search, to.member);
  if (to.member !== null && chosenAt !== null && Date.parse(chosenAt) > Date.parse(String(first.kept))) return "system";
  return failed.some((row) => row.came === "refused") ? "none" : "own";
};

/** An engine's code as its adapter has it, or `null` for what is none. */
const engineOf = (given: string | null): string | null =>
  given !== null && given.length <= 100 && /^[a-z0-9]+(_[a-z0-9]+)*$/.test(given) ? given : null;

export const ownSearches: typeof C.ownSearches = async (web, of, made) => {
  const state = State.of(web);
  if (made.searched.length === 0) return;
  // The log takes no look of an instant to come.
  const now = state.instant();
  const told = parseInstant(made.at);
  const at = told.ok && Date.parse(told.value) <= Date.parse(now) ? told.value : now;
  const isOwed = (one: OwnSearch) => one.came !== "answered";
  // canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
  const others = made.searched.some(isOwed) ? await enginesReady(state.given.search) : [];
  const kept = state.transact(null, (tx) => {
    const { run, answer } = of;
    const isKnown = runIn(tx, sql`SELECT 1 FROM ${ANSWER} WHERE run = ${run} AND answer = ${answer}`).length > 0;
    if (!isKnown) return accept([]);
    const isNew =
      runIn(tx, sql`INSERT OR IGNORE INTO ${CALL} (run, call) VALUES (${run}, ${made.call}) RETURNING call`).length > 0;
    if (!isNew) return accept([]);
    return accept(
      made.searched.map((one) => {
        const search = keepSearch(state, tx, of, {
          at,
          by: { by: "ai", ai: made.ai, engine: engineOf(one.engine) },
          words: one.words,
          came: ownCame(one),
          askAgain: null,
          captures: one.results !== null,
          others: isOwed(one) ? others : [],
        });
        showSearch(state, tx, of, { words: one.words, results: one.results ?? [] });
        return search;
      }),
    );
  });
  carry(state, must(kept, "keeping an AI's own searches"));
};
/** How an AI's own search came out. */
const ownCame = ({ came, results }: OwnSearch): C.SearchCame => {
  if (came === "answered")
    return results === null ? "results_untold" : results.length === 0 ? "nothing_found" : "found";
  return came === "refused" ? "refused" : "unreached";
};
