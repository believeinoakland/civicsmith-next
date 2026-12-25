// Whether a link is the site's furniture: a member's word, else what its place on the page says, else on how many pages
// of the site it stands.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import { type Row, type Statement, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { factsOf, type State } from "./state.ts";
import { DIGEST, FURNITURE, LINK, MAKING } from "./tables.ts";

/** On how many pages of a site a link stands before it counts as the site's furniture. */
const PAGES = 3;
/** How many pages are looked at a time. */
const READ = 20;

const laterOf = (one: Instant, other: Instant): Instant => (compareInstants(one, other) < 0 ? other : one);

/** What is said of the links of one page. How many pages carry a link is counted at each reading, of the pages that are
 *  open alone, so that the count tells nobody of another; it stands since the last of the pages it rests on came. */
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
// canon:m3nb22 — A count is a disclosure
export class PageFurniture {
  private readonly state: State;
  private readonly document: string;
  private readonly site: string | null;
  private readonly open = new Map<string, boolean>();
  private severalSince: Instant | null | undefined;
  constructor(state: State, document: string) {
    this.state = state;
    this.document = document;
    const [own] = state.rows(sql`SELECT site FROM ${MAKING} WHERE document = ${document}`);
    this.site = own?.site == null ? null : String(own.site);
  }

  of(row: Row): C.Furniture {
    const [said] = this.state.rows(
      sql`SELECT * FROM ${FURNITURE} WHERE document = ${this.document} AND written = ${row.written ?? null} ORDER BY n DESC LIMIT 1`,
    );
    if (said !== undefined)
      return {
        furniture: said.furniture === 1,
        basis: "member",
        by: String(said.by_actor) as NonNullable<C.Furniture["by"]>,
        at: String(said.at) as Instant,
      };
    const at = String(row.judged) as Instant;
    if (row.placed !== null) return { furniture: row.placed === 1, basis: "place", by: null, at };
    const [isOnSeveral, since] = this.counted(row);
    if (since === null) return { furniture: null, basis: null, by: null, at };
    return { furniture: isOnSeveral, basis: "pages", by: null, at: laterOf(at, since) };
  }

  /** Whether several pages of the site carry the link, and since when that can be told; `null` where too few pages of
   *  the site are held to tell. */
  private counted(row: Row): readonly [boolean, Instant | null] {
    const { site } = this;
    if (site === null || row.compared === null) return [false, null];
    if (this.severalSince === undefined)
      this.severalSince = this.reached(
        (at) =>
          sql`SELECT d.entered, d.document, m.page FROM ${MAKING} m JOIN ${DIGEST} d ON d.document = m.document WHERE m.site = ${site} ORDER BY d.entered, d.document LIMIT ${READ} OFFSET ${at}`,
      );
    if (this.severalSince === null) return [false, null];
    const carried = this.reached(
      (at) =>
        sql`SELECT DISTINCT l.entered, l.document, m.page FROM ${LINK} l JOIN ${MAKING} m ON m.document = l.document WHERE l.compared = ${row.compared ?? null} AND m.site = ${site} ORDER BY l.entered, l.document LIMIT ${READ} OFFSET ${at}`,
    );
    return carried === null ? [false, this.severalSince] : [true, carried];
  }
  /** When the page came that made them several, of the open ones that are read, the first to come first. */
  private reached(rowsFrom: (at: number) => Statement): Instant | null {
    const pages = new Set<unknown>();
    for (let at = 0; ; at += READ) {
      const rows = this.state.rows(rowsFrom(at));
      const unknown = rows.map((one) => String(one.document)).filter((one) => !this.open.has(one));
      factsOf(this.state, unknown).forEach((facts, n) => {
        this.open.set(unknown[n] ?? "", facts?.limitedTo === null);
      });
      for (const one of rows) {
        if (this.open.get(String(one.document)) === true) pages.add(one.page);
        if (pages.size === PAGES) return String(one.entered) as Instant;
      }
      if (rows.length < READ) return null;
    }
  }
}
