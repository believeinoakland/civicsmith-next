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
import { openRun } from "./run.ts";
import { type ExportState, positionOf, positionText } from "./state.ts";
import { RENDERINGS } from "./tables.ts";
import { tally } from "./take.ts";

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

/** What no rendering holds of any record, whether or not the record holds it: where people live and are reached, and
 *  what was bought in the document's own words. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and they are never published
const NEVER_RENDERED = ["person_address", "person_contact", "person_locality", "purchase_in_words"];

/** Where a part begins: its number, which of its format's lists it reads first, and the record it reads after. */
type Place = { readonly part: number; readonly list: number; readonly after: string | null };
const FIRST: Place = { part: 0, list: 0, after: null };

type Batch = { readonly [L in ListName]: Listed[L][] };

// Reads the records of one part, and where the next begins, or `null` for none.
function readPart(source: Source, { lists, takes }: Format, place: Place) {
  const records: Batch = { entities: [], events: [], lines: [], facts: [] };
  let left = RENDERING_RECORDS;
  let { list, after } = place;
  for (let name = lists[list]; name !== undefined; name = lists[list]) {
    if (left === 0) return { records, next: { part: place.part + 1, list, after } };
    const page = source.page(name, after, left);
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
  const given = args.after === null ? null : positionOf(list, args.after);
  if (args.after !== null && given === null) return refuse("position_unknown");
  const place = given === null ? FIRST : (JSON.parse(given) as Place);
  const { export: id } = opened.value;
  const { start } = state;
  const source = new Source(start, ctx, id);
  const { records, next } = readPart(source, FORMATS[format], place);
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
