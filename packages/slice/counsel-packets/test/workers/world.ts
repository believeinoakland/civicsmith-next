// The world of this package's tests: what it rests on, each really started, and itself over it.
import { registerRestingReader } from "@civicsmith/intake-withholding";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, type Given, starter, value } from "@civicsmith/world";
import { withholdingOf } from "@civicsmith/world/intake-capture";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf, stancesOf } from "@civicsmith/world-actions";
import { DRAFTS_FORGETTERS } from "@civicsmith/world-drafts";
import {
  COUNSEL_PACKETS_ITEMS,
  COUNSEL_PACKETS_PACKAGE,
  COUNSEL_PACKETS_TYPES,
  packetsResting,
  startCounselPackets,
} from "../../contract.ts";
import { actionsOf, factsOf, filingsOf, holdsOf } from "./family.ts";
import { workOf } from "./runs.ts";

export const packetsOf = starter("slice-counsel-packets", (w) => {
  const own = w.holds(COUNSEL_PACKETS_PACKAGE);
  const packets = value(
    startCounselPackets({
      ...{ store: own.store, ops: own.ops, record: own.record(COUNSEL_PACKETS_TYPES), work: workOf(w) },
      scheduler: own.scheduler,
      items: own.items(COUNSEL_PACKETS_ITEMS),
      facts: factsOf(w),
      ...{ filings: filingsOf(w), actions: actionsOf(w), holds: holdsOf(w), determinations: determinationsOf(w) },
      ...{ stances: stancesOf(w), inquiries: inquiriesOf(w), reading: questionReadingOf(w) },
      ...{ publication: publicationOf(w), contents: contentsOf(w), norms: normsOf(w), time: timeOf(w) },
      ...{ calendar: calendarOf(w), profiles: w.jurisdiction, contribute: w.authority.contribute },
      ...{ counselMatter: w.authority.counselMatter, demandKinds: w.demandKinds, whole: w.whole },
      ...{ clock: w.clock, randomness: w.randomness },
    }),
  );
  if (w.resting.includes(COUNSEL_PACKETS_PACKAGE.name))
    value(registerRestingReader(withholdingOf(w), COUNSEL_PACKETS_PACKAGE.name, packetsResting(packets)));
  return packets;
});

/** A call that begins once all that was written before it is stored. With nothing awaited from outside, the writes of all
 *  the calls of a case would otherwise be one, where in production each request is apart. */
const apart = <Call extends (...given: never[]) => Promise<unknown>>(state: DurableObjectState, call: Call): Call =>
  (async (...given: Parameters<Call>) => {
    await state.storage.sync();
    return call(...given);
  }) as unknown as Call;

export function world(state: DurableObjectState, env: CasesEnv, given: Given = {}) {
  const w = begin(state, env, { ...given, forgetters: DRAFTS_FORGETTERS, resting: [COUNSEL_PACKETS_PACKAGE.name] });
  packetsOf(w);
  // For two calls that meet: what each waits for is then its own alone.
  const atOnce = w.done;
  const [ask, done, refused, items] = [
    apart(state, w.ask),
    apart(state, w.done),
    apart(state, w.refused),
    apart(state, w.items),
  ];
  const [settle, pass] = [apart(state, w.settle), apart(state, w.pass)];
  return Object.assign(w, { ask, done, refused, items, settle, pass, atOnce });
}
