// The archive's copy each arrival of a capture asks for or doesn't, kept for that arrival alone, so that none is asked
// for another's sake. An archive is asked for one copy a document, and one held spares every arrival at it.
//
// What an arrival's row goes through, by `state`:
//
// | state     | what it says                                             | what moves it on                                |
// | --------- | -------------------------------------------------------- | ----------------------------------------------- |
// | `unasked` | the act declined, or left it to the setting, then off    | a member asks: `left`, as asked                 |
// | `owed`    | the consumer is to ask                                   | a copy comes: `held`; the last try fails:       |
// |           |                                                          | `left`; the setting that alone asked is turned  |
// |           |                                                          | off: `left`, with `ended`; its address is cut   |
// |           |                                                          | back: `left`                                    |
// | `held`    | the document has a copy, of this address or another      | the copy goes with an address cut back: `owed`; |
// |           |                                                          | the setting is turned off: `left`, with `ended` |
// | `left`    | nobody is to ask by itself: the last try failed, the     | a copy comes: `held`, unless `ended`; a         |
// |           | setting ended it, its address was cut back, or only a    | member's asking finds the archive paced: `owed` |
// |           | member's own act asked                                   |                                                 |
import { type ArchiveSaveChoice, type PublicAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Receipt } from "@civicsmith/kernel-provenance";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Asked, NoArchiveSave } from "../contract.ts";
import { archiveSavingNow } from "./saving.ts";
import { type AttestationsState, runIn } from "./state.ts";
import { ATTESTATION, WANTED } from "./tables.ts";

/** What the act that brought an arrival in answered, or a member since: `asked`, or `setting` where it left it to the
 *  team's setting, then on; `declined`, or `setting_off` where it left it to the setting, then off. */
type Answered = "asked" | "setting" | "declined" | "setting_off";

/** One arrival's save. `address` is what an archive may be asked to copy for it now, or `null`. */
export type Save = {
  readonly document: string;
  readonly arrival: string;
  readonly address: PublicAddress | null;
  readonly because: Answered;
  readonly state: "unasked" | "owed" | "held" | "left";
  readonly asked: Asked;
  readonly since: number;
  readonly due: number;
  readonly tries: number;
  readonly ended: Instant | null;
  /** When an act last asked for it, or `null`. */
  readonly askedAt: number | null;
};

/** The address a public archive may be asked to save for an arrival: one fetched openly from the source itself, and
 *  not cut back since, for what is left of a cut address is another page's. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function savable({ route, fetch, hops, addressCut }: Receipt): PublicAddress | null {
  if (addressCut) return null;
  if ((route !== "direct" && route !== "imported") || fetch === null || fetch.signedInAs !== null) return null;
  const locator = hops[0]?.asserts.locator;
  const read = locator?.locator === "address" ? readPublicAddress(locator.address) : null;
  return read?.ok === true ? read.value : null;
}

/** Why a capture can have no archive save, by its latest arrival. */
function unsavable(receipts: readonly Receipt[]): NoArchiveSave {
  const latest = receipts.at(-1);
  switch (latest?.route) {
    case "archive":
      return "from_archive";
    case "unpacked":
      return "unpacked";
    case "in_person":
      return "in_person";
    case "with_page":
      return "with_page";
    case "redacted":
      return "redacted";
    case "register_part":
      return "register_part";
    case "direct":
    case "imported":
      // A case given as files was asked of no source.
      if (latest.fetch === null) return "received";
      return latest.addressCut && latest.fetch?.signedInAs === null ? "address_cut" : "signed_in";
    default:
      return "received";
  }
}

/** Each receipt with what tells its arrival from the others at its document: its instant, and which of those of that
 *  instant it is. */
function arrivalsOf(receipts: readonly Receipt[]): readonly { readonly receipt: Receipt; readonly arrival: string }[] {
  const counted = new Map<string, number>();
  return receipts.map((receipt) => {
    const instant = `${receipt.document} ${receipt.at}`;
    const nth = (counted.get(instant) ?? 0) + 1;
    counted.set(instant, nth);
    return { receipt, arrival: `${receipt.at} ${nth}` };
  });
}

/** The saves of the arrivals whose receipts are given, oldest first; they are all that the caller may see at each
 *  document they are at, so that nothing tells of another home of the same bytes. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
export function savesOf(state: AttestationsState, capture: Sha256Hex, receipts: readonly Receipt[]): readonly Save[] {
  const rows = new Map<string, Row>();
  for (const row of state.rows(sql`SELECT * FROM ${WANTED} WHERE capture = ${capture} AND kind = 'archive_save'`))
    rows.set(`${row.document} ${row.arrival}`, row);
  return arrivalsOf(receipts).flatMap(({ receipt, arrival }) => {
    const row = rows.get(`${receipt.document} ${arrival}`);
    if (row === undefined) return [];
    return [
      {
        document: receipt.document,
        arrival,
        address: savable(receipt),
        because: String(row.because) as Answered,
        state: String(row.state) as Save["state"],
        asked: String(row.asked) as Asked,
        since: Number(row.since),
        due: Number(row.due),
        tries: Number(row.tries),
        ended: row.ended === null || row.ended === undefined ? null : (String(row.ended) as Instant),
        askedAt: row.asked_at === null || row.asked_at === undefined ? null : Number(row.asked_at),
      },
    ];
  });
}

/** Whether a save is owed that can still be asked for: one whose address was cut back waits only to be left. */
export const isOwed = ({ state, address }: Save): boolean => state === "owed" && address !== null;

/** Whether a member, or the team's setting as it is now, asks for an arrival's save. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export const isChosen = (state: AttestationsState, { because }: Save): boolean =>
  because === "asked" || (because === "setting" && archiveSavingNow(state).on);

/** Why no archive save is asked, by every arrival the caller may see, or `null`, as while one is owed or held, or where
 *  one asked for was left after its last try or had its address cut back; and, where the team's setting ended one and
 *  none asked for since was left so, when. */
export function whyNoSave(
  receipts: readonly Receipt[],
  saves: readonly Save[],
  isHeld: boolean,
): { readonly noArchiveSave: NoArchiveSave | null; readonly archiveSaveEnded: Instant | null } {
  const why = (noArchiveSave: NoArchiveSave | null) => ({ noArchiveSave, archiveSaveEnded: null });
  if (isHeld || saves.some(isOwed)) return why(null);
  if (!receipts.some((receipt) => savable(receipt) !== null)) return why(unsavable(receipts));
  const ended = saves.flatMap((save) => save.ended ?? []).sort();
  const last = ended.at(-1);
  const isSince = ({ address, state, ended: its, askedAt }: Save, instant: Instant): boolean =>
    address !== null && state === "left" && its === null && askedAt !== null && askedAt >= Date.parse(instant);
  if (last !== undefined && !saves.some((save) => isSince(save, last)))
    return { noArchiveSave: "team_turned_off", archiveSaveEnded: last };
  const answered = (because: Answered) => saves.some((save) => save.because === because);
  if (saves.some(({ state }) => state !== "unasked")) return why(null);
  if (answered("setting_off")) return why("team_off");
  return why(answered("declined") ? "declined" : null);
}

/** Keeps what the act that brought in the last of a document's receipts answered of an archive save, and owes it where
 *  it asks and the document has no copy. An address already waiting to be asked for again waits as it did. */
export function answerSave(
  state: AttestationsState,
  tx: Transaction,
  capture: Sha256Hex,
  receipts: readonly Receipt[],
  choice: ArchiveSaveChoice,
): void {
  const last = arrivalsOf(receipts).at(-1);
  const address = last === undefined ? null : savable(last.receipt);
  if (last === undefined || address === null) return;
  const { document } = last.receipt;
  const bySetting: Answered = archiveSavingNow(state).on ? "setting" : "setting_off";
  const because: Answered = choice === "ask" ? "asked" : choice === "declined" ? "declined" : bySetting;
  const asks = because === "asked" || because === "setting";
  const now = state.now();
  const waiting = asks
    ? savesOf(state, capture, receipts).find((save) => isOwed(save) && save.address === address)
    : undefined;
  runIn(
    tx,
    sql`INSERT INTO ${WANTED} (capture, kind, document, arrival, because, asked, state, since, due, tries, ended, asked_at) VALUES (${capture}, 'archive_save', ${document}, ${last.arrival}, ${because}, 'at_capture', CASE WHEN ${asks ? 1 : 0} = 0 THEN 'unasked' WHEN EXISTS (SELECT 1 FROM ${ATTESTATION} WHERE capture = ${capture} AND document = ${document} AND copy IS NOT NULL) THEN 'held' ELSE 'owed' END, ${waiting?.since ?? now}, ${waiting?.due ?? now}, ${waiting?.tries ?? 0}, NULL, ${asks ? now : null}) ON CONFLICT (capture, kind, document, arrival) DO UPDATE SET because = excluded.because, asked = excluded.asked, state = excluded.state, since = excluded.since, due = excluded.due, tries = excluded.tries, ended = NULL, asked_at = excluded.asked_at`,
  );
}

/** Keeps that a member asks for the save of an address, for each arrival that came from it at the document, by which
 *  it may be tried again whatever the team's setting and whatever the acts that brought it in said. */
export function askedByMember(
  state: AttestationsState,
  capture: Sha256Hex,
  receipts: readonly Receipt[],
  address: PublicAddress,
  by: Actor,
): void {
  state.write(by, (tx) => {
    for (const { receipt, arrival } of arrivalsOf(receipts))
      if (savable(receipt) === address)
        runIn(
          tx,
          sql`INSERT INTO ${WANTED} (capture, kind, document, arrival, because, asked, state, since, due, tries, ended, asked_at) VALUES (${capture}, 'archive_save', ${receipt.document}, ${arrival}, 'asked', 'later', 'left', ${state.now()}, 0, 0, NULL, ${state.now()}) ON CONFLICT (capture, kind, document, arrival) DO UPDATE SET because = 'asked', asked = CASE WHEN state = 'unasked' OR ended IS NOT NULL THEN 'later' ELSE asked END, state = CASE WHEN state = 'unasked' THEN 'left' ELSE state END, ended = NULL, asked_at = excluded.asked_at`,
        );
  });
}

/** Owes, from the instant given, the saves a member's asking found the archive paced for, as they were read before it.
 *  One that the team's setting ended while the archive was asked stays ended. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function oweSavesPaced(
  state: AttestationsState,
  capture: Sha256Hex,
  saves: readonly Save[],
  due: number,
  by: Actor,
): void {
  state.write(by, (tx) => {
    for (const { document, arrival, ended } of saves)
      runIn(
        tx,
        sql`UPDATE ${WANTED} SET asked = CASE WHEN state = 'owed' THEN asked ELSE 'later' END, since = CASE WHEN state = 'owed' THEN since ELSE ${state.now()} END, tries = CASE WHEN state = 'owed' THEN tries ELSE 0 END, due = ${due}, state = 'owed', ended = NULL, asked_at = ${state.now()} WHERE capture = ${capture} AND kind = 'archive_save' AND document = ${document} AND arrival = ${arrival} AND state <> 'held' AND ended IS ${ended} AND (because <> 'setting' OR ${archiveSavingNow(state).on ? 1 : 0} = 1)`,
      );
  });
}

/** Keeps that a document has its copy, which spares every arrival at it that asked. */
export function savesHeld(tx: Transaction, capture: Sha256Hex, document: string): void {
  runIn(
    tx,
    sql`UPDATE ${WANTED} SET state = 'held' WHERE capture = ${capture} AND kind = 'archive_save' AND document = ${document} AND state IN ('owed', 'left') AND ended IS NULL`,
  );
}

/** Leaves the save of an arrival whose address was cut back: it can't be made, and that its act asked is still told. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const leaveCut = (state: AttestationsState, capture: Sha256Hex, { document, arrival }: Save): void =>
  state.put(
    sql`UPDATE ${WANTED} SET state = 'left' WHERE capture = ${capture} AND kind = 'archive_save' AND document = ${document} AND arrival = ${arrival} AND state = 'owed'`,
  );

/** Owes again each save that a document's copy had spared, where the last copy went with an address cut back; the
 *  consumer leaves that of the address itself. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function savesUnheld(state: AttestationsState, tx: Transaction, capture: string, document: string): void {
  runIn(
    tx,
    sql`UPDATE ${WANTED} SET state = 'owed', since = ${state.now()}, due = ${state.now()}, tries = 0 WHERE capture = ${capture} AND document = ${document} AND kind = 'archive_save' AND state = 'held' AND NOT EXISTS (SELECT 1 FROM ${ATTESTATION} WHERE capture = ${capture} AND document = ${document} AND copy IS NOT NULL)`,
  );
}
