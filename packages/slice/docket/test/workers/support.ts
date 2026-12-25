// What the cases share: what is filed and signed on the dockets of published cases, and what the docket puts before
// members and keeps. The rest, ops called by a caller named, documents, questions, cases published and time let pass, is
// the starter's.
import assert from "node:assert/strict";
import { NS_DOCKET } from "@civicsmith/found-signatures";
import { itemReader, type ReadItem, readItems, readItemsAfter } from "@civicsmith/kernel-notice";
import type { Op } from "@civicsmith/kernel-ops";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { bytesOf, type CallerName, value, type Who } from "@civicsmith/world-docket";
import { OFFICE } from "@civicsmith/world-docket/cases";
import { sign } from "@civicsmith/world-published/publishers";
import * as C from "../../contract.ts";
import { type Options, world as wire } from "./world.ts";

export * from "@civicsmith/clock";
export { actor, at, bytesOf, type CallerName, DUES, id, MINE, TIPS, value } from "@civicsmith/world-docket";
export { MINUTES, OFFICE, published } from "@civicsmith/world-docket/cases";
export { ABOVE } from "./world.ts";
export type { CasesEnv };

export type World = Awaited<ReturnType<typeof world>>;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await wire(state, env, options);
  const { as, done, keyOf } = w;

  const filed = async (states: C.FilingStated, rests: C.FilingRests, who: Who = "dee"): Promise<string> =>
    (await done(who, C.fileToDocket, { states: states as never, rests })).filing;
  const shown = async (filing: string, who: Who = "dee") =>
    (await done(who, C.readFiling, { filing })) as C.FilingShown & { readonly history: readonly C.FilingAct[] };
  const seen = async (filing: string, who: Who = "dee"): Promise<string> => (await shown(filing, who)).seen;

  /** What an owner signs for what they ask. */
  async function signed<Asked extends C.EntryAsked>(asked: Asked, who: CallerName = "bo"): Promise<C.Signed<Asked>> {
    const { text, statement } = await done(who, C.prepareEntry, asked);
    return { asked, text, signature: await sign(keyOf(String(who)), NS_DOCKET, bytesOf(statement)) };
  }
  /** Prepares, signs and places a listing. */
  const place = async (asked: C.ListingAsked, who: CallerName = "bo"): Promise<C.Placed> =>
    (await done(who, C.placeEntry, await signed(asked, who))) as C.Placed;
  const owed = async (of: string | null = null, who: Who = "bo") =>
    (await done(who, C.docketOwes, { case: of, after: null, limit: 50 })) as {
      readonly items: readonly C.Owed[];
      readonly next: string | null;
      readonly untold: readonly string[];
    };

  /** What the docket puts before a member now. */
  async function items(who: CallerName = "bo", limit = 100): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), limit, new Promise(() => {})));
    const read = producers.find((one) => one.producer.owner === C.DOCKET_PACKAGE.name);
    if (read?.answered !== true) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read.items;
  }
  /** Each item put before a member: its kind and what it says. */
  const told = async (who: CallerName = "bo") => (await items(who)).map((one) => [one.kind.name, one.summary.code]);
  async function itemsAfter(who: CallerName, after: string | null, limit: number) {
    const read = value(
      await readItemsAfter(itemReader(w.catalog), await as(who), "docket", after, limit, new Promise(() => {})),
    );
    if (!read.answered) assert.fail(`not answered: ${JSON.stringify(read)}`);
    return read;
  }

  /** The tables of the docket's that a text stands in. */
  const keeps = (text: string): readonly string[] => {
    const { sql } = state.storage;
    const tables = sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_docket%'")
      .toArray();
    assert.ok(tables.length > 10);
    return tables.flatMap(({ name }) =>
      sql
        .exec(`SELECT * FROM "${name}"`)
        .toArray()
        .some((row) => JSON.stringify(row).includes(text))
        ? [String(name).replace(/^.*slice_docket_+/, "")]
        : [],
    );
  };

  return { ...w, filed, shown, seen, signed, place, owed, items, itemsAfter, told, keeps };
}

/** Enters an order that a case's first edition be deleted whole, and answers the ground it is. */
export async function deletionOrdered(w: World, of: EditionRef["case"]): Promise<C.DeletionAsked["ground"]> {
  const asked: C.OrderAsked = {
    place: "court_order",
    case: of,
    editions: 1,
    document: await w.read(`It is ordered that ${of} be deleted.\n`),
    origin: "served on the team",
    carries: false,
    order: { effect: "delete", parts: [{ part: "edition" }] },
    says: "A judge ordered it deleted.",
    drafted: null,
    filing: null,
  };
  const { entry } = await w.done("bo", C.enterCourtOrder, await w.signed(asked));
  return { courtOrder: { case: of, entry } };
}
// ---- arguments ----

export const PAGE = { after: null, limit: 50 } as const;
export const WEIGHED = {
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
} as const;

type Response = Extract<C.FilingStated, { readonly kind: "response" }>;
/** A response of the subject's to an edition, as a member states it. */
export const response = ({ case: of, edition }: EditionRef, over: Partial<Response> = {}): Response => ({
  kind: "response",
  case: of,
  edition,
  reason: "It answers the case.",
  from: { who: "subject", name: OFFICE },
  received: "2026-12-22",
  origin: "a letter to the team",
  contests: false,
  namesPrivatePerson: false,
  homeDetails: "none",
  where: { on: "public" },
  inPlaceOf: null,
  ...over,
});
type Reaction = Extract<C.FilingStated, { readonly kind: "reaction" }>;
export const reaction = ({ case: of, edition }: EditionRef, over: Partial<Reaction> = {}): Reaction => ({
  kind: "reaction",
  case: of,
  edition,
  reason: "A paper wrote about the case.",
  from: { who: "other", name: "The Gazette" },
  received: "2026-12-22",
  origin: null,
  contests: false,
  namesPrivatePerson: false,
  where: { on: "public" },
  summary: { words: "It reported what the case says.", drafted: null },
  ...over,
});
type Outcomes = Extract<C.FilingStated, { readonly kind: "outcome" }>;
export const outcome = ({ case: of, edition }: EditionRef, over: Partial<Outcomes> = {}): Outcomes => ({
  kind: "outcome",
  case: of,
  edition,
  reason: "The Board acted.",
  outcome: "success",
  on: "2026-12-21",
  says: "The Board put the lease to a vote.",
  drafted: null,
  origin: null,
  ...over,
});
export const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
export const CONFIDENTIAL = { ground: "confidential" } as const;
