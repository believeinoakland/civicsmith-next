// What the cases do and read by the same few ops: watching a document, planting a request, and listing the watches and
// the looks.
import assert from "node:assert/strict";
import {
  type Look,
  looksFor,
  type NamedRequest,
  plantRequest,
  type RequestFields,
  type Watch,
  type WatchOrRequest,
  watchDocument,
  watches,
} from "../../contract.ts";
import { type CallerName, request, type World } from "./support.ts";

/** Asks for a watch as a member who may see whatever stood at the address. */
export async function askWatch(
  w: World,
  who: CallerName,
  asked: Omit<Extract<WatchOrRequest, { readonly of: "watch" }>, "of">,
): Promise<{ readonly watch: Watch; readonly stood: boolean }> {
  const { watch, stood } = await w.done(who, watchDocument, asked);
  return watch.watch === null ? assert.fail("the watch is not seen") : { watch, stood };
}

export const watchOf = async (
  w: World,
  who: CallerName,
  document: string,
  project: string | null = null,
): Promise<Watch> =>
  (await askWatch(w, who, { document, project, page: "as_served", archiveSave: "declined", until: null })).watch;

export const looks = async (w: World, who: CallerName, act: string): Promise<readonly Look[]> =>
  (await w.done(who, looksFor, { act, after: null, limit: 50 })).items;

export const plant = (
  w: World,
  who: CallerName,
  fields: Partial<RequestFields> = {},
  project: string | null = null,
): Promise<NamedRequest> => w.done(who, plantRequest, { fields: request(fields), project });

export const wanted = (given: {
  readonly which?: "all" | "running" | "due" | "not_running" | "flagged";
  readonly project?: string | null;
  readonly address?: string | null;
  readonly document?: string | null;
  readonly after?: string | null;
  readonly limit?: number;
}) => ({ which: "all" as const, project: null, address: null, document: null, after: null, limit: 50, ...given });
export const list = async (w: World, who: CallerName, given: Partial<Parameters<typeof wanted>[0]> = {}) =>
  await w.done(who, watches, wanted(given));

/** The tables, of any package, that hold a word anywhere in a row. */
export const holding = (w: World, word: string): readonly string[] =>
  w.state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word));
