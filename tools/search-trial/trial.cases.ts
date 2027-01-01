// One trial, inside workerd: brings papers into a record in their order, through intake as a member does, so that
// `slice/find`'s own index takes them in; and then looks for the pages of each question once, as a run of an AI would.
import { browse, search } from "@civicsmith/slice-find";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readText } from "@civicsmith/intake-text";
import { sentencesIn } from "../../packages/found/ai-jobs/src/sentences.ts";
import { type Looks, type Room, searchedFor } from "../../packages/slice/assistant/src/searching.ts";
import type { Within } from "../../packages/slice/find/contract.ts";
import { tableOf, world } from "../../packages/slice/find/test/workers/support.ts";

export type Brought = { readonly id: string; readonly title: string; readonly pages: number };
export type Trial = {
  /** In the order in which they come in; the bytes of each are in the bucket under its id. */
  readonly documents: readonly Brought[];
  readonly questions: readonly {
    readonly id: string;
    readonly asks: string;
    readonly within: "whole" | readonly string[];
  }[];
};

const MOST = { documents: 28, text: 64_000 } as const;
/** What a job counts of a text: its sentences on one line each, and the numbers before them. */
const sizeOf: Room["sizeOf"] = (title, text) =>
  sentencesIn(text).reduce((all, { line }, n) => all + line.length + `P28.${n + 1}`.length, title.length);

export const Cases = casesObject({
  trial: async (state, env) => {
    const read = async <T>(key: string): Promise<T> => (await (await env.FILES.get(`trial/${key}`))?.json()) as T;
    const { documents, questions } = await read<Trial>("trial.json");
    const w = await world(state, env);
    const ids = new Map<string, string>();
    const names = new Map<string, string>();
    const started = Date.now();
    for (const [n, { id, title }] of documents.entries()) {
      const bytes = new Uint8Array((await (await env.FILES.get(`trial/${id}`))?.arrayBuffer()) ?? new ArrayBuffer(0));
      const document = String(await w.bring("ann", bytes, { name: title }));
      await w.settle();
      ids.set(id, document);
      names.set(document, id);
      await new Promise((go) => setTimeout(go, 0));
      if (n % 50 === 49)
        console.log(`${n + 1} of ${documents.length} in, ${Math.round((Date.now() - started) / 1000)} s`);
    }
    const units = state.storage.sql
      .exec(`SELECT document, count(*) AS n FROM "${tableOf(w, "unit")}" GROUP BY document`)
      .toArray()
      .map((row) => [names.get(String(row.document)), Number(row.n)]);
    await env.FILES.put("trial/indexed.json", JSON.stringify({ units, seconds: (Date.now() - started) / 1000 }));

    const as = "run";
    let searches = 0;
    let slowest = 0;
    const looks: Looks<Within> = {
      search: async (args) => {
        // Searches are requests of their own, and the platform ends one that lasts 30 seconds.
        await new Promise((go) => setTimeout(go, 0));
        const begun = Date.now();
        const answer = await w.ask(as, search, args);
        searches += 1;
        slowest = Math.max(slowest, Date.now() - begun);
        return answer;
      },
      browse: (args) => w.ask(as, browse, args),
      readText: (args) => w.ask(as, readText, args),
    };
    const results: unknown[] = [];
    for (const { id, asks, within } of questions) {
      const begun = Date.now();
      [searches, slowest] = [0, 0];
      const where: Within =
        within === "whole"
          ? { in: "whole", from: null }
          : { in: "documents", documents: within.map((one) => ids.get(one) ?? "") };
      const got = await searchedFor(asks, where, looks, { ...MOST, sizeOf });
      const named = (document: string) => names.get(document) ?? document;
      results.push({
        ...{ id, asks, searches, slowest, milliseconds: Date.now() - begun },
        ...(got.ok
          ? {
              ...got,
              papers: got.papers.map(({ document, pages }) => ({
                document: named(document),
                pages: pages.map(({ place, text }) => ({ page: place.page ?? null, length: text.length })),
              })),
              found: got.found.map(({ document, place, by, isRead }) => ({
                ...{ document: named(document), page: place.page ?? null, by, isRead },
              })),
            }
          : got),
      });
      await new Promise((go) => setTimeout(go, 0));
      if (results.length % 20 === 0) console.log(`${results.length} asked`);
    }
    await env.FILES.put("trial/results.json", JSON.stringify(results));
  },
});
