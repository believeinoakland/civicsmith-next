// What one sender has in public on a case's docket, by which a standard that is sold is known again though it is sent in
// chapters: the documents of the responses and statements placed there with their files, one taken back since too. What
// waits, is declined, listed as received or kept to the record isn't public, and what is placed last is judged beside
// all that went before it. A sender is known by the name alone, whichever part they are said to have in the case.
import type { Id } from "@civicsmith/kernel-grammar";
import { bundleHeld } from "@civicsmith/kernel-record";
import { docketOf, documentBroughtBy, type PublishedPosition } from "@civicsmith/slice-public-docket";
import type { State } from "./state.ts";
import { nameOf } from "./values.ts";

const BATCH = 200;
type Sent = ReadonlyMap<string, readonly Id<string>[]>;

/** Answers what each sender has in public on a case's docket, reading each docket once, and not before it is asked. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export function publicOf(state: State): (of: string, name: string) => readonly Id<string>[] {
  const dockets = new Map<string, Sent>();
  return (of, name) => {
    const sent = dockets.get(of) ?? sentTo(state, of as Id<"CASE">);
    dockets.set(of, sent);
    return sent.get(nameOf(name)) ?? [];
  };
}
function sentTo({ given: { docket, record } }: State, of: Id<"CASE">): Sent {
  const sent = new Map<string, readonly Id<string>[]>();
  for (let after: PublishedPosition | null = null; ; ) {
    const page: ReturnType<typeof docketOf> = docketOf(docket, of, after, BATCH);
    if (!page.ok) return sent;
    for (const { entry, copyDeleted, says } of page.value.items) {
      const { body } = says.entry;
      if ((body.kind !== "response" && body.kind !== "statement") || copyDeleted !== null) continue;
      const document = documentBroughtBy(docket, { case: of, entry });
      if (document === null || !bundleHeld(record, document)) continue;
      const name = nameOf(body.from.name);
      sent.set(name, [...new Set([...(sent.get(name) ?? []), document])]);
    }
    after = page.value.next;
    if (after === null) return sent;
  }
}
