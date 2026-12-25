// Which things a call still sees, many at a time, and by what each is told to have changed.

import type { Extent } from "@civicsmith/found-passages";
import { passageText } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBundle } from "@civicsmith/kernel-record";
import type { Finding, Held } from "../contract.ts";
import { Call } from "./call.ts";
import { markOf } from "./positions.ts";
import { isDocumentId } from "./reading.ts";
import { FindState } from "./state.ts";

/** The id of what a thing held is, or is a passage of. */
export const thingOf = (held: Held): Id<string> => ("id" in held ? held.id : held.document);

/** Of each id the call sees, what tells whether it changed: the instant or the version it stands at; `null` for what
 *  keeps no version it can be told by. One the call does not see is not in it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function seenNow(call: Call, ids: readonly Id<string>[]): ReadonlyMap<string, string | null> {
  const found = new Map<string, string | null>();
  const documents = ids.filter(isDocumentId);
  call.facts.rows.ready(documents);
  for (const id of documents) {
    const row = call.facts.rows.of(id);
    if (row !== null) found.set(id, `at ${row.changed}`);
  }
  const others = [...new Set(ids.filter((id) => !isDocumentId(id)))];
  const items = call.items(others);
  for (const id of others) {
    const item = items.get(id);
    if (item !== undefined) {
      found.set(id, `at ${item.changed}`);
      continue;
    }
    const bundle = readBundle(call.state.given.record, call.ctx, id);
    const version = bundle.ok ? bundle.value.version : call.bundleSeen(id);
    if (version !== null) found.set(id, `version ${version}`);
    else if (call.sees(id)) found.set(id, null);
  }
  return found;
}

/** What tells whether a passage's words are the ones they were: a word the store's secret alone gives of them; `null`
 *  where they can't be read now, or nobody read what stands there, so that nothing says whether it holds any. An
 *  observation's never change. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function passageStamp(call: Call, document: Id<string>, place: Extent): string | null {
  if (!isDocumentId(document)) return "own";
  const read = passageText(call.state.given.text, call.ctx, document, place);
  if (!read.ok || read.value.read === "not_read") return null;
  return markOf(call.state.secret(), "passage", JSON.stringify(read.value.parts.map(({ text }) => text)));
}

// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
export function stillSeen(finding: Finding, ctx: CallContext, things: readonly Held[]): readonly boolean[] {
  const call = new Call(FindState.of(finding), ctx);
  const seen = seenNow(call, things.map(thingOf));
  return things.map((held) => seen.has(thingOf(held)));
}
