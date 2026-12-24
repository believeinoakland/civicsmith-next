// The documents that what a finding rests on was read from, by which what was said of it goes when one is expunged.

import { factOf } from "@civicsmith/substrate-money";
import { normOf } from "@civicsmith/substrate-norms";
import { obligationOf } from "@civicsmith/substrate-obligations";
import { readLine } from "@civicsmith/substrate-organisations";
import { eventOf } from "@civicsmith/substrate-time";
import { looked } from "./noticed.ts";
import type { Eyes } from "./sight.ts";

/** By the id of each thing, the documents it was read from; none where that is not known. An entity or a question goes
 *  with no document, and is not here. */
export type Under = Readonly<Record<string, readonly string[]>>;

/** The documents a record's answer cites. */
const citedIn = (read: unknown): readonly string[] => [
  ...new Set(
    [...JSON.stringify(read ?? null).matchAll(/"document":"([^"]+)"/g)].map(([, document]) => String(document)),
  ),
];

async function documentsOf(eyes: Eyes, id: string): Promise<readonly string[]> {
  const { given } = eyes.state;
  const whole = given.whole();
  switch (id.split("-", 1)[0]) {
    case "INFO":
    case "OBS":
      return [id];
    case "MNY": {
      const fact = factOf(given.money, whole, id);
      if (!fact.ok) return [];
      const { source } = fact.value;
      return "fact" in source ? documentsOf(eyes, source.fact) : citedIn(source);
    }
    case "EVT": {
      const event = eventOf(given.time, whole, id);
      return event.ok ? citedIn(event.value.attestations) : [];
    }
    case "DUT": {
      const duty = obligationOf(given.obligations, whole, id, eyes.state.instant().slice(0, 10));
      return duty.ok ? citedIn(duty.value) : [];
    }
    case "STD": {
      const norm = normOf(given.norms, whole, id as Parameters<typeof normOf>[2]);
      return norm.ok ? citedIn(norm.value) : [];
    }
    // Read as the caller sees it, since no op admits a call that sees the whole record.
    case "LIN":
      return citedIn((await looked(eyes, readLine, { line: id }))?.basis);
    default:
      return [];
  }
}

export async function underOf(eyes: Eyes, ids: readonly string[]): Promise<Under> {
  const under: Record<string, readonly string[]> = {};
  for (const id of ids) if (!/^(ENT|INQ)-/.test(id) && eyes.held(id)) under[id] = await documentsOf(eyes, id);
  return under;
}
