// What a web archive lists in the folder a document came from (`state.ts`, table 5). `intake/fetch` reads the archives'
// index, under the act that captured the document, and answers from what it read before where that does.

import { normalizeAddress } from "@civicsmith/found-html-capture";
import { type AddressServed, addressServings } from "@civicsmith/intake-capture";
import { archiveFolder, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { CLAIM, later } from "./making.ts";
import { factsOf, runIn, type State } from "./state.ts";
import { BESIDE, FOLDER } from "./tables.ts";
import { accept } from "./values.ts";

const HOUR = 60 * 60_000;
/** The longest a folder that gives no whole answer is left before it is asked for again. */
const MONTH = 30 * 24 * HOUR;

type Fetched = AddressServed & { readonly directedBy: NonNullable<AddressServed["directedBy"]> };
/** The servings that a document's folder may be read by: those the system fetched unsigned, the last first, and one that
 *  a member named in their own call after those that an act directed. */
const fetchedBy = (state: State, document: Id<string>): readonly Fetched[] => {
  const fetched = addressServings(state.given.captureHold, { document }).filter(
    (one): one is Fetched => !one.cut && one.by !== "stated" && one.signedIn === false && one.directedBy !== null,
  );
  const isDirected = (one: Fetched) => one.directedBy.directed !== "none";
  return [...fetched.filter(isDirected), ...fetched.filter((one) => !isDirected(one))];
};

/** Sees that a document's folder is read, where it has one, once. One that no act in force let be read is tried again,
 *  since another act may have met the document. */
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export function oweFolder(state: State, tx: Transaction, document: Id<string>): void {
  if (fetchedBy(state, document).length === 0) return;
  runIn(
    tx,
    sql`INSERT INTO ${FOLDER} (document, state, since, tries) VALUES (${document}, 'to_read', ${state.instant()}, 0) ON CONFLICT (document) DO UPDATE SET state = 'to_read', since = excluded.since, until = NULL, tries = 0 WHERE state = 'refused'`,
  );
}
/** From when a folder may be read, `""` for at once, `null` for none. */
export function foldersWait(state: State): string | null {
  const [row] = state.rows(
    sql`SELECT min(coalesce(until, '')) AS until FROM ${FOLDER} WHERE state IN ('to_read', 'partly', 'claimed')`,
  );
  return row?.until == null ? null : String(row.until);
}

/** Reads the folder that has waited longest; answers whether there was one. */
export async function readFolder(state: State, ctx: CallContext): Promise<boolean> {
  const now = state.instant();
  const until = later(now, CLAIM);
  const { value: claimed } = state.transact(null, (tx) => {
    const [row] = runIn(
      tx,
      sql`UPDATE ${FOLDER} SET state = 'claimed', until = ${until}, tries = tries + 1 WHERE document = (SELECT document FROM ${FOLDER} WHERE state IN ('to_read', 'partly', 'claimed') AND (until IS NULL OR until <= ${now}) ORDER BY since, document LIMIT 1) RETURNING document, tries`,
    );
    return accept(row ?? null);
  });
  if (claimed === null) return false;
  const document = String(claimed.document) as Id<string>;
  const found = await asked(state, ctx, document, now);
  state.transact(null, (tx) => {
    // Gone since, or its address was cut back: nothing of it is kept.
    const [mine] = runIn(
      tx,
      sql`SELECT 1 FROM ${FOLDER} WHERE document = ${document} AND state = 'claimed' AND until = ${until}`,
    );
    const entered = factsOf(state, [document])[0]?.entered;
    if (mine === undefined || entered === undefined) return accept(false);
    for (const address of found.addresses)
      runIn(
        tx,
        sql`INSERT INTO ${BESIDE} (document, compared, entered) VALUES (${document}, ${address}, ${entered}) ON CONFLICT (document, compared) DO NOTHING`,
      );
    const again = later(state.instant(), Math.min(HOUR * 2 ** Math.min(Number(claimed.tries) - 1, 20), MONTH));
    runIn(
      tx,
      sql`UPDATE ${FOLDER} SET state = ${found.state}, until = ${found.state === "partly" ? again : null} WHERE document = ${document}`,
    );
    return accept(true);
  });
  return true;
}

type Found = { readonly state: "read" | "partly" | "refused"; readonly addresses: readonly string[] };
/** Asks by each act that captured the document until one that is in force lets the folder be read. */
async function asked(state: State, ctx: CallContext, document: Id<string>, upTo: Instant): Promise<Found> {
  const tried = new Set<string>();
  for (const { address: served, directedBy } of fetchedBy(state, document)) {
    const address = readPublicAddress(served);
    const key = JSON.stringify([served, directedBy]);
    if (!address.ok || tried.has(key)) continue;
    tried.add(key);
    const order = { address: address.value, directedBy, signIn: null, purpose: "read" } as const;
    const listed = await archiveFolder(state.given.fetching, ctx, order, upTo);
    if (listed.ok) {
      const addresses = new Set(listed.value.rows.map((row) => normalizeAddress(row.original)));
      addresses.delete(normalizeAddress(served));
      return { state: listed.value.whole ? "read" : "partly", addresses: [...addresses] };
    }
    if (listed.code === "unattended_paused" || listed.code === "browser_unread" || listed.code === "own_host")
      return { state: "partly", addresses: [] };
  }
  return { state: "refused", addresses: [] };
}
