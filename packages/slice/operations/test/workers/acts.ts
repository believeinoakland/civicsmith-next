// What the cases do and read by the same few ops: watching a document, planting a request, drafting a sweep, and
// listing the watches and the looks.
import {
  draftSweep,
  type Look,
  looksFor,
  type NamedRequest,
  plantRequest,
  type RequestFields,
  type Sweep,
  type SweepFields,
  type Watch,
  watchDocument,
  watches,
} from "../../contract.ts";
import { type CallerName, request, sweep, TIPS, type World } from "./support.ts";

export const watchOf = async (
  w: World,
  who: CallerName,
  document: string,
  project: string | null = null,
): Promise<Watch> =>
  (await w.done(who, watchDocument, { document, project, page: "as_served", archiveSave: "declined", until: null }))
    .watch;

export const looks = async (w: World, who: CallerName, act: string): Promise<readonly Look[]> =>
  (await w.done(who, looksFor, { act, after: null, limit: 50 })).items;

export const plant = (
  w: World,
  who: CallerName,
  fields: Partial<RequestFields> = {},
  project: string | null = null,
): Promise<NamedRequest> => w.done(who, plantRequest, { fields: request(fields), project });

export const draft = (w: World, who: CallerName, given: Partial<SweepFields> = {}, project = TIPS): Promise<Sweep> =>
  w.done(who, draftSweep, { fields: sweep(given), project });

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
