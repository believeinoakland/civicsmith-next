// Handing over a rendering, a part at a time: each part reads its format's lists on from where the part before it
// stopped, up to a bound of records.
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { append, sql } from "@civicsmith/kernel-store";
import type {
  ExportEnded,
  ExportUnknown,
  FormatUnknown,
  PositionUnknown,
  RenderingFormat,
  RenderingPart,
} from "../contract.ts";
import { RENDERING_RECORDS } from "./constants.ts";
import { accept, must, refuse } from "./outcome.ts";
import { FTM_EVENTS, FTM_MONEY, FTM_PEOPLE } from "./render-ftm.ts";
import { FISCAL_DATA_PACKAGE, OCDS, OCEL, POPOLO } from "./render-others.ts";
import { type Format, type Listed, type ListName, Source } from "./render-source.ts";
import { markRemoved, openRun } from "./run.ts";
import { readCanonical, SCOPES } from "./shapes.ts";
import { type ExportState, positionOf, positionText } from "./state.ts";
import { RENDERED, RENDERINGS } from "./tables.ts";
import { tally } from "./take.ts";
import { isObject } from "./values.ts";

const FTM = { standard: "FollowTheMoney", version: "3.8" };

// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:7bexns — Structure and people are exported in Popolo and in FollowTheMoney
export const RENDERING_FORMATS: Readonly<
  Record<
    RenderingFormat,
    { readonly renders: "events" | "people" | "money"; readonly standard: string; readonly version: string }
  >
> = Object.freeze({
  ftm_events: Object.freeze({ renders: "events", ...FTM }),
  ocel: Object.freeze({ renders: "events", standard: "OCEL", version: "2.0" }),
  popolo: Object.freeze({ renders: "people", standard: "Popolo", version: "1.0" }),
  ftm_people: Object.freeze({ renders: "people", ...FTM }),
  ftm_money: Object.freeze({ renders: "money", ...FTM }),
  ocds: Object.freeze({ renders: "money", standard: "Open Contracting Data Standard", version: "1.1" }),
  fiscal_data_package: Object.freeze({ renders: "money", standard: "Fiscal Data Package", version: "1.0" }),
});

const FORMATS: Readonly<Record<RenderingFormat, Format>> = {
  ftm_events: FTM_EVENTS,
  ocel: OCEL,
  popolo: POPOLO,
  ftm_people: FTM_PEOPLE,
  ftm_money: FTM_MONEY,
  ocds: OCDS,
  fiscal_data_package: FISCAL_DATA_PACKAGE,
};

/** What no rendering holds of any record, whether or not the record holds it: where people live and how they are reached, and
 *  what was bought in the document's own words. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
const NEVER_RENDERED = ["person_contact", "person_locality", "purchase_in_words"];

/** Where a part begins: its number, which of its format's lists it reads first, and the record it reads after. */
type Place = { readonly part: number; readonly list: number; readonly after: string | null };
const FIRST: Place = { part: 0, list: 0, after: null };

const isCount = (value: unknown): boolean => Number.isSafeInteger(value) && (value as number) >= 0;

// The place a position holds, or `null` where it holds none of a format of that many lists.
function placeOf(position: string | null, lists: number): Place | null {
  const read = position === null ? undefined : readCanonical(position);
  if (!isObject(read) || Object.keys(read).length !== 3) return null;
  const { part, list, after } = read;
  const isPlace = isCount(part) && isCount(list) && (list as number) < lists;
  return isPlace && (after === null || typeof after === "string") ? (read as Place) : null;
}

type Batch = { readonly [L in ListName]: Listed[L][] };

// Reads the records of one part, and where the next begins, or `null` for none; or answers `null` where the place given
// is after no record its list could hold.
function readPart(source: Source, { lists, takes }: Format, place: Place) {
  const records: Batch = { entities: [], events: [], lines: [], facts: [] };
  let left = RENDERING_RECORDS;
  let { list, after } = place;
  for (let name = lists[list]; name !== undefined; name = lists[list]) {
    if (left === 0) return { records, next: { part: place.part + 1, list, after } };
    const page = source.page(name, after, left);
    if (page === null) return null;
    const taken = page.items.filter((record) => takes(record, name));
    (records[name] as Listed[ListName][]).push(...taken);
    left -= taken.length;
    after = page.next;
    if (page.next === null) list += 1;
  }
  return { records, next: null };
}

export function takeRenderingRun(
  state: ExportState,
  ctx: CallContext,
  args: { readonly export: string; readonly format: string; readonly after: string | null },
): Outcome<RenderingPart, ExportUnknown | ExportEnded | FormatUnknown | PositionUnknown> {
  const opened = openRun(state, state.query, args.export);
  if (!opened.ok) return opened;
  if (!Object.hasOwn(FORMATS, args.format)) return refuse("format_unknown");
  const format = args.format as RenderingFormat;
  const list = ["export_rendering", args.export, format];
  const place = args.after === null ? FIRST : placeOf(positionOf(list, args.after), FORMATS[format].lists.length);
  if (place === null) return refuse("position_unknown");
  const run = opened.value;
  const { export: id } = run;
  const { start } = state;
  const source = new Source(start, ctx, id);
  const read = readPart(source, FORMATS[format], place);
  if (read === null) return refuse("position_unknown");
  const { records, next } = read;
  const { part } = place;
  const made = FORMATS[format].body(source, records, { now: state.now(), team: start.team(), part });
  const withheld = source.withheld;
  const civicsmith = {
    export: id,
    part,
    more: next !== null,
    withheld,
    neverRendered: NEVER_RENDERED,
    // Records of the format's subject that the standard has no form for, so that none is left out in silence.
    notInStandard: source.unplaced,
  };
  const body = canonicalJson({ ...made.body, civicsmith } as JsonValue);
  return state.write(ctx, (tx, query) => {
    const known = query(sql`SELECT 1 FROM ${RENDERINGS} WHERE export = ${id} AND format = ${format}`);
    if (known.length === 0)
      must(append(tx, RENDERINGS, { export: id, format, at: state.now() }), "a rendering's row in the log");
    // The first part begins the rendering again, of the record as it stands; a later one leaves it marked.
    markRemoved(state, query, run, SCOPES);
    if (args.after === null)
      query(sql`INSERT OR REPLACE INTO ${RENDERED} (export, format, stale) VALUES (${id}, ${format}, 0)`);
    tally(state, query, id, {});
    return accept({
      format,
      part,
      items: made.items,
      withheld,
      body,
      fingerprint: sha256(body),
      after: next === null ? null : positionText(list, canonicalJson(next)),
    });
  });
}
