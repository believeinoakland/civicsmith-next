// What capture knows of addresses nobody has looked at: those that held pages link to, and those an archive's index
// lists in the folder a document came from.
import { archiveFolder, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, type Statement, sql } from "@civicsmith/kernel-store";
import type { FrontierSource, KnownHow, KnownSubject, LookSubject } from "@civicsmith/slice-looks";
import type { Capturing } from "../contract.ts";
import { arrivalsAt, keyOf } from "./address.ts";
import { accept } from "./outcome.ts";
import { orderFor } from "./requests.ts";
import { sees, useOf } from "./sight.ts";
import { CaptureState, runIn } from "./state.ts";
import { ARRIVAL, BESIDE, DOCUMENT, LINK, REQUEST } from "./tables.ts";
import { pageOf } from "./values.ts";

/** One channel: the addresses it knows of after one, in the order of their one form, and the documents each is known
 *  from. */
type Channel = {
  readonly after: (key: string) => Statement;
  readonly from: (key: string) => Statement;
};

/** The first document an address is known from that the call may see, in use. */
function knownFrom(state: CaptureState, ctx: CallContext, channel: Channel, key: string): Row | null {
  for (const row of state.rows(channel.from(key))) {
    const document = String(row.document);
    if (sees(state, ctx, document) && useOf(state, ctx, document)?.inUse === true) return row;
  }
  return null;
}

function* keysOf(state: CaptureState, channel: Channel, after: string): Generator<string> {
  for (let at = after; ; ) {
    const rows = state.rows(channel.after(at));
    for (const row of rows) yield String(row.address_key);
    const last = rows.at(-1);
    if (last === undefined) return;
    at = String(last.address_key);
  }
}

// canon:0jk819 — The frontier has two sources: derived and authored
// canon:m3nb22 — A count is a disclosure
const sourceOf = (state: CaptureState, channel: Channel): FrontierSource => ({
  page: (ctx, after, limit) =>
    accept(
      pageOf(
        keysOf(state, channel, after ?? ""),
        limit,
        (key): KnownSubject | null => {
          const row = knownFrom(state, ctx, channel, key);
          if (row === null) return null;
          // A capture leaves its document, and one that brought nothing in leaves no trace beside the log.
          const held = arrivalsAt(state, key).some((one) => sees(state, ctx, String(one.document)));
          return {
            subject: { kind: "address", address: key },
            entered: String(row.entered) as Instant,
            trace: held ? "held" : "positive_only",
            foundIn: String(row.document) as Id<string>,
            throughHunch: false,
          };
        },
        (key) => key,
      ),
    ),
  known: (ctx, subjects: readonly LookSubject[]): Outcome<readonly (KnownHow | null)[], never> =>
    accept(
      subjects.map((subject) => {
        if (subject.kind !== "address") return null;
        const row = knownFrom(state, ctx, channel, keyOf(subject.address));
        return row === null ? null : { foundIn: String(row.document) as Id<string>, throughHunch: false };
      }),
    ),
});

// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
export const linkFrontier = (capturing: Capturing): FrontierSource =>
  sourceOf(CaptureState.of(capturing), {
    after: (key) =>
      sql`SELECT DISTINCT address_key FROM ${LINK} WHERE sort = 'deferred' AND address_key > ${key} ORDER BY address_key LIMIT 200`,
    from: (key) =>
      sql`SELECT DISTINCT l.document, d.entered, d.seq FROM ${LINK} l JOIN ${DOCUMENT} d ON d.document = l.document WHERE l.sort = 'deferred' AND l.address_key = ${key} ORDER BY d.seq LIMIT 200`,
  });

export const adjacentFrontier = (capturing: Capturing): FrontierSource =>
  sourceOf(CaptureState.of(capturing), {
    after: (key) =>
      sql`SELECT DISTINCT address_key FROM ${BESIDE} WHERE address IS NOT NULL AND address_key > ${key} ORDER BY address_key LIMIT 200`,
    from: (key) =>
      sql`SELECT b.document, d.entered, d.seq FROM ${BESIDE} b JOIN ${DOCUMENT} d ON d.document = b.document WHERE b.address IS NOT NULL AND b.address_key = ${key} ORDER BY d.seq LIMIT 200`,
  });

/** How often a folder read only in part is read on. */
const FOLDER_TRIES = 5;

/** Reads what an archive's index lists in the folder a document came from, under the act that captured it. Only of
 *  what the system fetched with no login, so that nothing is asked about what was given or read behind one. Answers
 *  whether it is to be read on. */
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export async function readFolder(state: CaptureState, ctx: CallContext, document: string): Promise<boolean> {
  const done = state.row(sql`SELECT whole, tries FROM ${BESIDE} WHERE document = ${document} AND address_key = ''`);
  if (done !== null && (Number(done.whole) === 1 || Number(done.tries) >= FOLDER_TRIES)) return false;
  const arrival = state.row(
    sql`SELECT address FROM ${ARRIVAL} WHERE document = ${document} AND came = 'fetched' AND signed_in = 0 AND receipt = 1 AND address_cut = 0 ORDER BY turn LIMIT 1`,
  );
  if (arrival === null) return false;
  const address = readPublicAddress(arrival.address);
  const request = state.row(sql`SELECT * FROM ${REQUEST} WHERE document = ${document} ORDER BY seq LIMIT 1`);
  if (!address.ok || request === null) return false;
  const order = { ...orderFor(request, null, false), address: address.value };
  const listed = await archiveFolder(state.given.fetching, ctx, order, state.instant());
  // One that may not be asked about now is asked about again another day, as one read only in part is.
  const { rows, whole } = listed.ok ? listed.value : { rows: [], whole: false };
  state.write(null, (tx) => {
    const [alive] = runIn(tx, sql`SELECT address_cut FROM ${DOCUMENT} WHERE document = ${document}`);
    if (alive === undefined || Number(alive.address_cut) === 1) return;
    for (const { original } of rows)
      runIn(
        tx,
        sql`INSERT INTO ${BESIDE} (document, address_key, address) VALUES (${document}, ${keyOf(original)}, ${original}) ON CONFLICT DO NOTHING`,
      );
    runIn(
      tx,
      sql`INSERT INTO ${BESIDE} (document, address_key, whole, tries) VALUES (${document}, '', ${whole ? 1 : 0}, 1) ON CONFLICT (document, address_key) DO UPDATE SET whole = excluded.whole, tries = tries + 1`,
    );
  });
  return !whole && Number(done?.tries ?? 0) + 1 < FOLDER_TRIES;
}
