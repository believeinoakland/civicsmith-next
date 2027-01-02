// Starting: what is registered with the record, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerFocusReader } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { assembleRun } from "./assemble.ts";
import * as D from "./declare.ts";
import { forgetTheoryWords } from "./forgetting.ts";
import { leavingConsumer } from "./leaving.ts";
import { ownersProducer } from "./owners-told.ts";
import { expungeRun } from "./remove.ts";
import { exportRun, packetsRun, readRun } from "./show.ts";
import { State } from "./state.ts";
import { asideRun, askRun, openRun, proposeRun } from "./theories.ts";
import { accept, refuse } from "./values.ts";

export const startCounselPackets: typeof C.startCounselPackets = (start) => {
  const state = new State(start);
  const held: object = state;
  // A hold on its project keeps a packet; one on its action reaches it by `actionOfPacket`.
  const focus = registerFocusReader(start.record, D.PACKET_TYPE, (packet, restrictedTo) => {
    const project = state.packet(packet)?.project;
    return accept([...new Set([...(restrictedTo ?? []), ...(project == null ? [] : [project])])]);
  });
  if (!focus.ok) return refuse("registration_refused", { package: "kernel/record", packageCode: focus.code });

  const forgets = registerWordsForgetter(start.work, forgetTheoryWords(state));
  if (!forgets.ok) return refuse("registration_refused", { package: "kernel/work", packageCode: forgets.code });
  const consumes = registerConsumer(start.scheduler, leavingConsumer(state));
  if (!consumes.ok) return refuse("registration_refused", { package: "kernel/scheduler", packageCode: consumes.code });
  const tells = registerItemProducer(start.items, ownersProducer(state));
  if (!tells.ok) return refuse("registration_refused", { package: "kernel/notice", packageCode: tells.code });

  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provided = [
    provide(D.assemblePacket, PARSE.assemblePacket, assembleRun),
    provide(D.readPacket, PARSE.readPacket, readRun),
    provide(D.packets, PARSE.packets, packetsRun),
    provide(D.exportPacket, PARSE.exportPacket, exportRun),
    provide(D.askForTheories, PARSE.askForTheories, askRun),
    provide(D.proposeTheory, PARSE.proposeTheory, proposeRun),
    provide(D.openTheories, PARSE.openTheories, openRun),
    provide(D.setTheoryAside, PARSE.setTheoryAside, asideRun),
    provide(D.expungeFromPackets, PARSE.expungeFromPackets, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.CounselPackets);
};
