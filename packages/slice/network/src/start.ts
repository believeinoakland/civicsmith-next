// Starting network: its op provided, and its consumer registered.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type { Network, NetworkStart, RegistrationRefused } from "../contract.ts";
import { BUDGET, weeklySeal } from "./consumer.ts";
import { answerSealsBehind, sealsBehind } from "./health.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { type Stamper, stampBy } from "./stamp.ts";

type Started = Outcome<Network, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }>;

export const startNetwork = (start: NetworkStart): Started => startWith(start, stampBy(start));

/** Starts it with another way to ask for a timestamp, and with how much one run does, so that a test can stand in for
 *  the authorities and stop a run short. */
export function startWith(start: NetworkStart, stamper: Stamper, budget: number = BUDGET): Started {
  const kernel = new Kernel(start, stamper);
  const op = provideOp(start.ops, sealsBehind, answerSealsBehind(kernel), null, null);
  if (!op.ok) return refuse("registration_refused", { kernel: "kernel-ops", kernelCode: op.code });
  const consumer = registerConsumer(start.scheduler, weeklySeal(kernel, budget));
  if (!consumer.ok) return refuse("registration_refused", { kernel: "kernel-scheduler", kernelCode: consumer.code });
  return accept(kernel as unknown as Network);
}
