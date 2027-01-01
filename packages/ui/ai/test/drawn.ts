// The panel beside a question, drawn with one piece of work that ended.
import type { RunShown } from "@civicsmith/slice-assistant";
import type { AskedFor } from "@civicsmith/slice-run-kinds";
import type { RunEnd } from "@civicsmith/slice-run-states";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { panel } from "../src/panel.ts";
import { AT, catalog, quoted, run, servedAi } from "./given.ts";

export const QUESTION = "INQ-1";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };
/** The words of the panel beside a question, with one piece of work that ended so. */
export function keysOf(of: AskedFor | null, end: RunEnd, result: object | null = null): readonly string[] {
  const state = { state: "ended", at: AT, end };
  const progress = {
    ...{ state, looks: 3, pages: 2, proposals: 0, understood: null, result, news: null },
    ...{ mark: result === null ? null : "m1", searches: [] },
  };
  const shown: RunShown = run(QUESTION, state);
  const followed = { "RUN-1": { shown, asked: of, progress: yes(progress), notKept: "shared" } };
  const readings: Readonly<Record<string, Reading<never>>> = {
    ai: yes({ given: servedAi(), each: [] }),
    catalog: yes(catalog()),
    able: yes(quoted()),
  };
  const view = panel.draw({
    address: { subject: QUESTION, within: null, secret: null },
    beside: null,
    me: {
      ...{ member: "ana", active: true, administrator: false, founder: false },
      ...{ capabilities: ["contribute"], expertise: [], cover: null },
    },
    readings: new Proxy(readings, { get: (all, name: string) => all[name] ?? WAITING }),
    memory: { ...panel.memory, held: { kept: [], followed } },
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse(AT),
  } as unknown as Parameters<typeof panel.draw>[0]);
  return keysIn(view);
}
