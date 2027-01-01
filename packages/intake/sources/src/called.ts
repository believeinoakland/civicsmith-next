// What a case may call a document, and where it may say the document is from: by the arrivals it tells of alone, since a
// file's name and its address are the words of whoever sent it so.
import { type Arrived, arrivalsOf, documentFacts } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { Attribution } from "../contract.ts";
import { type Behind, madeOf } from "./origin.ts";
import type { View } from "./view.ts";

export type Called = Attribution["called"];
/** An arrival that leads to one of those told, with what the document it was made from is called by them. */
type Way = { readonly one: Arrived; readonly behind: Called | null };
const NOTHING: Called = { name: null, address: null, addressCut: false, cutFromServed: false };

/** What a document is called by the arrivals told, and the address they give: the first name and the first address that
 *  stands whole, as capture has them, a copy with no name having its original's. Of its ways in those count that the call
 *  may see, where there are any. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
export const calledBy = (view: View, document: string, told: readonly Behind[]): Called =>
  calledIn(view, document, told, new Set()) ?? NOTHING;

/** The same, `null` for a document that leads to none of them. */
function calledIn(view: View, document: string, told: readonly Behind[], within: ReadonlySet<string>): Called | null {
  const { capturing } = view.state.given;
  const inside = new Set([...within, document]);
  const behindIt = (from: string) => (inside.has(from) ? null : calledIn(view, from, told, inside));
  const held = arrivalsOf(capturing, document as Id<string>);
  if (held.length === 0) {
    // Of one that is gone only whether it leads there is known.
    const isTold = told.some((one) => one.document === document);
    return isTold || madeOf(view.state, document).some(({ origin }) => behindIt(origin) !== null) ? NOTHING : null;
  }
  const ways = held.flatMap((one): readonly Way[] => {
    if (one.from === null) return told.some(({ arrival }) => arrival === one.arrival) ? [{ one, behind: null }] : [];
    const behind = behindIt(one.from);
    return behind === null ? [] : [{ one, behind }];
  });
  if (ways.length === 0) return null;
  const seen = ways.filter(({ one }) => one.from === null || view.document(one.from));
  const read = seen.length > 0 ? seen : ways;
  // Capture gives the address of a register's file with the document kept from it, and not with its arrival.
  const ofFile = (): string | null => {
    const address = documentFacts(capturing, [document as Id<string>])[0]?.address ?? null;
    return held.some((one) => one.address === address) ? null : address;
  };
  const addressed = read.flatMap(({ one: { came, address: own, addressCut } }) => {
    const address = came === "register_part" ? ofFile() : own;
    return address === null ? [] : [{ address, addressCut }];
  });
  const at = addressed.find(({ addressCut }) => !addressCut) ?? addressed[0];
  const named =
    read.find(({ one }) => one.name !== null)?.one ?? read.find(({ one }) => one.came === "redacted")?.behind;
  const isServed = ({ one, behind }: Way): boolean =>
    one.came === "unpacked" && behind !== null && (behind.address !== null || behind.cutFromServed);
  return {
    name: named?.name ?? null,
    address: at?.address ?? null,
    addressCut: at?.addressCut ?? false,
    cutFromServed: at === undefined && read.some(isServed),
  };
}
