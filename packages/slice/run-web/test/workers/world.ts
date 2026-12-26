// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. An engine of
// the hosting platform's and the pages of the web are stood in for: nothing is asked of either.
import type { PublicAddress } from "@civicsmith/intake-addresses";
import { keepBrowser, type Mandate } from "@civicsmith/intake-fetch";
import { recordGiver } from "@civicsmith/intake-sources";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { askHold, type ExpungeGround, type HoldFound, type Transaction, transact } from "@civicsmith/kernel-store";
import type { AiId } from "@civicsmith/slice-ai-catalog";
import { looksUnder } from "@civicsmith/slice-looks";
import { type HostingSearch, startWebSearch, WEB_SEARCH_PACKAGE } from "@civicsmith/slice-web-search";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { actor, at, world as begin, bytesOf, id, MINE, packageName, starter, value, type Who } from "@civicsmith/world";
import { arrivedAt, bring, capturingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf, mandatesOf, pagesOf } from "@civicsmith/world/intake-fetch";
import { givenBySomeone, sourcesOf } from "@civicsmith/world/intake-sources";
import { looksOf } from "@civicsmith/world/slice-looks";
import { stancesOf } from "@civicsmith/world-stances";
import {
  addressStands,
  beginRunWeb,
  type ExpungingWith,
  endRunWeb,
  type forgetWebOf,
  ownSearches,
  RUN_WEB_PACKAGE,
  type RunAnswer,
  startRunWeb,
} from "../../contract.ts";

export const RUN = "RUN-1" as RunId;
/** Ann's run, over the project of hers that nobody else is in. */
export const AI: Who = { ai: "ann", over: { kind: "project", item: MINE }, run: RUN };
export const MODEL = "a-model" as AiId;
export const address = (words: string) => words as PublicAddress;

type Json = { readonly status: number; readonly body: unknown; readonly headers?: Readonly<Record<string, string>> };

const started = starter("slice-run-web", (w) => {
  const engine = w.holds(WEB_SEARCH_PACKAGE);
  /** What the engine answers now, and the words it was asked. */
  const searched = { answer: { status: 200, body: { items: [] } } as Json, asked: [] as string[], meanwhile: () => {} };
  const search: HostingSearch = {
    websearch: async ({ query }) => {
      searched.asked.push(query);
      searched.meanwhile();
      const { status, body, headers = {} } = searched.answer;
      return new Response(JSON.stringify(body), { status, headers });
    },
  };
  const engines = value(
    startWebSearch({
      store: engine.store,
      ops: engine.ops,
      reach: { hosting: { search, gateway: "searches" }, keyholder: null },
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const own = w.holds(RUN_WEB_PACKAGE);
  const web = value(
    startRunWeb({
      store: own.store,
      ops: own.ops,
      search: engines,
      fetching: fetchingOf(w),
      looks: looksOf(w),
      capturing: capturingOf(w),
      sources: sourcesOf(w),
      stances: stancesOf(w),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  // What a run directs, judged as the package above is to: by this one's own answer.
  mandatesOf(w).set("run", (ctx, act): Mandate => {
    const stands = (one: PublicAddress) => addressStands(web, ctx, act as string as RunId, one);
    return {
      member: actor("ann"),
      covers: (one, _reached, purpose) => {
        const is = stands(one)?.is;
        return is === "found" || (is === "member" && purpose === "read");
      },
      variedFrom: (one) => {
        const how = stands(one);
        return how?.is === "varied" ? how.from : null;
      },
      finishes: true,
      directsLogin: () => false,
    };
  });
  return { web, searched, store: own.store };
});

/** The package above, which tells this one of its runs: it opens the transaction that this one joins. */
export function world(state: DurableObjectState, env: CasesEnv) {
  const w = begin(state, env);
  const { web, searched, store } = started(w);
  const above = w.holds({ name: packageName("above"), scope: "head", tables: [], idKinds: [], dependsOn: [] });
  const attribution = { producedBy: { component: packageName("above"), version: "1" }, actor: actor("ann") };
  const within = (work: (tx: Transaction) => void): void =>
    void value(
      transact(above.store, attribution, (tx) => {
        work(tx);
        return { ok: true, value: true };
      }),
    );
  const of = (answer: number): RunAnswer => ({ run: RUN, answer });
  let calls = 0;
  return {
    ...w,
    web,
    searched,
    ownStore: store,
    within,
    begin: (answer = 1, member: string | null = "ann") =>
      within((tx) =>
        beginRunWeb(web, tx, {
          ...of(answer),
          member: member === null ? null : actor(member),
          over: id(MINE),
        }),
      ),
    end: () => within((tx) => endRunWeb(web, tx, RUN)),
    /** Expunges as the package above does, having asked the hold of the whole store, or of what is given; answers what
     *  is left, or why nothing went, which undoes the act. */
    expunging: (
      work: (tx: Transaction, given: ExpungingWith) => ReturnType<typeof forgetWebOf>,
      over: HoldFound["over"] = { form: "whole" },
      ground: ExpungeGround = { ground: "confidential" },
    ) =>
      askHold(above.store, over, (hold) => {
        const gone = transact(above.store, attribution, (tx) => work(tx, { ground, by: actor("ann"), hold }));
        return gone.ok
          ? gone.value.left.map((one) => (one.form === "whole" ? "whole" : String(one.bundle)))
          : gone.code;
      }),
    /** Tells of a search that the run's AI made by itself, and that brought these addresses. */
    brings: async (
      addresses: readonly string[] | null,
      more: Partial<Parameters<typeof ownSearches>[2]["searched"][number]> = {},
      answer = 1,
    ) => {
      calls += 1;
      const results = addresses?.map((one) => ({ address: one, title: "", says: "" })) ?? null;
      const one = { words: "towing", engine: "brave", came: "answered" as const, results, ...more };
      await ownSearches(web, of(answer), { ai: MODEL, call: `call-${calls}`, at: at(w.clock.now()), searched: [one] });
    },
    /** A document that anybody at all may be told of: a member took it from a public counter. */
    open: async (words: string): Promise<string> => {
      const { document } = await bring(w, words);
      const arrived = arrivedAt(w, document);
      await w.done("ann", recordGiver, { document, arrived, giver: "no_one", reason: "It lay on the counter." });
      return document;
    },
    /** What the log holds of the run's looks. */
    looked: (ctx: CallContext) => value(looksUnder(looksOf(w), ctx, { kind: "run", act: id(RUN) }, null, 100)).items,
    /** Ann has called from her browser, so that a page can be asked for as her. */
    calls: async () => keepBrowser(fetchingOf(w), await w.as("ann")),
    /** Has an address serve this; `meanwhile` is done as it is asked for. */
    serves: (one: string, type: string, body: string, meanwhile = () => {}) => {
      const pages = pagesOf(w);
      pages.set(one, { type, body: bytesOf(body) });
      const get = pages.get.bind(pages);
      pages.get = (asked) => {
        if (asked === one) meanwhile();
        return get(asked);
      };
    },
    /** Says that somebody gave a document, whom nothing yet lets anyone name. */
    givenBySomeone: (document: string) => givenBySomeone(w, document),
  };
}
