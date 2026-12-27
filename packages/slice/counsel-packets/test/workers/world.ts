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
  COUNSEL_PACKETS_PACKAGE,
  COUNSEL_PACKETS_TYPES,
  packetsResting,
  startCounselPackets,
  THEORIES_WORK,
} from "../../contract.ts";
import { actionsOf, filingsOf, holdsOf } from "./family.ts";

export const packetsOf = starter("slice-counsel-packets", (w) => {
  const own = w.holds(COUNSEL_PACKETS_PACKAGE);
  const packets = value(
    startCounselPackets({
      ...{ store: own.store, ops: own.ops, record: own.record(COUNSEL_PACKETS_TYPES), work: own.work([THEORIES_WORK]) },
      ...{ filings: filingsOf(w), actions: actionsOf(w), holds: holdsOf(w), determinations: determinationsOf(w) },
      ...{ stances: stancesOf(w), inquiries: inquiriesOf(w), reading: questionReadingOf(w) },
      ...{ publication: publicationOf(w), contents: contentsOf(w), norms: normsOf(w), time: timeOf(w) },
      ...{ calendar: calendarOf(w), profiles: w.jurisdiction, contribute: w.authority.contribute },
      ...{ counselMatter: w.authority.counselMatter, demandKinds: w.demandKinds, whole: w.whole },
      jurisdiction: () => w.jurisdiction(),
      ...{ clock: w.clock, randomness: w.randomness },
    }),
  );
  if (w.resting.includes(COUNSEL_PACKETS_PACKAGE.name))
    value(registerRestingReader(withholdingOf(w), COUNSEL_PACKETS_PACKAGE.name, packetsResting(packets)));
  return packets;
});

export function world(state: DurableObjectState, env: CasesEnv, given: Given = {}) {
  const w = begin(state, env, { ...given, forgetters: DRAFTS_FORGETTERS, resting: [COUNSEL_PACKETS_PACKAGE.name] });
  packetsOf(w);
  return w;
}
