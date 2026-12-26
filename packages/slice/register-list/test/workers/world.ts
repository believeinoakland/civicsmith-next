// The world of this package's tests: what it rests on, started by the shared starters, itself over it, and profiles a
// test writes, since those that ship list no register yet.
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value, type World } from "@civicsmith/world";
import { capturingOf, reviewingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf, pagesOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { timeOf } from "@civicsmith/world/substrate-time";
import {
  type ListedLimit,
  type ListedRegister,
  REGISTER_LIST_PACKAGE,
  REGISTERS_BUNDLES,
  type RegisterStated,
  type RegisterWord,
  startRegisterList,
} from "../../contract.ts";

/** The words the profiles give of registers' files, as those of a place that writes English would. */
const WORDS: readonly RegisterWord[] = [
  ...["contributions", "filings", "results", "report", "list", "export", "amount", "pledged"].map(
    (word) => ({ word, is: "plain" }) as const,
  ),
  { word: "q", is: "quarter" },
  { word: "year", is: "year" },
  { word: "preliminary", is: "preliminary" },
  { word: "final", is: "final" },
  { word: "amended", is: "amended" },
];
const started = starter("slice-register-list", (w) => {
  const own = w.holds(REGISTER_LIST_PACKAGE);
  const profiles = {
    registers: [] as readonly ListedRegister[],
    limits: [] as readonly ListedLimit[],
    words: WORDS,
    /** The spaces of numbers the view has in place of its own, `null` for those. */
    spaces: null as object | null,
  };
  const list = value(
    startRegisterList({
      store: own.store,
      ops: own.ops,
      record: own.record(REGISTERS_BUNDLES),
      fetching: fetchingOf(w),
      capturing: capturingOf(w),
      reviewing: reviewingOf(w),
      safety: safetyOf(w),
      time: timeOf(w),
      view: () => {
        const { view } = w.jurisdiction();
        return profiles.spaces === null ? view : { ...view, spaces: profiles.spaces as never };
      },
      listed: () => profiles,
      contribute: w.authority.contribute,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  return { list, profiles };
});
export const listOf = (w: World) => started(w).list;
/** What the active profiles say of registers, which a test changes at any moment. */
export const profilesOf = (w: World) => started(w).profiles;

export function world(state: DurableObjectState, env: CasesEnv) {
  const w = begin(state, env);
  started(w);
  return w;
}

export const RECORDS = "https://records.example.gov";
/** Has an address serve a text. */
export const serve = (w: World, address: string, text: string): void =>
  void pagesOf(w).set(address, { type: "text/csv", body: new TextEncoder().encode(text) });

export const CSV = { as: "delimited", encoding: null, delimiter: "comma", headings: { stand: "first_row" } } as const;
type Read = NonNullable<RegisterStated["read"]>;
/** Three columns of a register of contributions: who gave, how much, and the number of the filing. */
export const COLUMNS: Read["columns"] = [
  { heading: "Contributor", role: { holds: "name", part: null } },
  { heading: "Amount", role: { holds: "amount", currency: "CAD" } },
  { heading: "Filing ID", role: { holds: "identifier", is: "other", space: null } },
];
export const readOf = (over: Partial<Read> = {}): Read => ({
  files: [{ name: "contributions_2024", address: `${RECORDS}/contributions_2024.csv`, inside: null }],
  form: CSV,
  columns: COLUMNS,
  key: ["Filing ID"],
  ...over,
});
export const statedOf = (over: Partial<RegisterStated> = {}): RegisterStated => ({
  kind: "campaign_finance",
  name: "Port Ellery campaign contributions",
  source: "City Clerk",
  address: `${RECORDS}/campaign`,
  access: "open",
  useLimit: null,
  read: readOf(),
  ...over,
});
export const listedOf = (over: Partial<ListedRegister> = {}): ListedRegister => ({
  key: "ellery_lobbyists",
  kind: "lobbyists",
  name: "Lobbyist directory",
  source: "Ethics Commission",
  address: `${RECORDS}/lobbyists`,
  access: "open",
  basis: "Lobbying bylaw, section 4",
  read: "2026-01-05T00:00:00Z" as ListedRegister["read"],
  files: [{ name: "directory", address: `${RECORDS}/lobbyists.csv`, inside: null, bytes: 900, rows: 12 }],
  form: CSV,
  columns: [{ heading: "Lobbyist", keeps: true, role: { holds: "name", part: null } }],
  keyed: ["Lobbyist"],
  limit: null,
  answers: [],
  rowsFor: [],
  ...over,
});
