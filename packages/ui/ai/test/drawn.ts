// A screen drawn from given readings; and the panel beside a question, with one piece of work that ended.
import type { RunShown } from "@civicsmith/slice-assistant";
import type { AskedFor } from "@civicsmith/slice-run-kinds";
import type { RunEnd } from "@civicsmith/slice-run-states";
import { keysIn, type Reading, type Screen, type ScreenView, type View } from "@civicsmith/ui-shell";
import { HELD_NOTHING } from "../src/keeper.ts";
import { panel } from "../src/panel.ts";
import { AT, catalog, quoted, run, servedAi } from "./given.ts";

export const QUESTION = "INQ-1";
export const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };
export type Readings = Readonly<Record<string, Reading<never>>>;
/** A screen at an address, as it stands with these readings and this memory. What isn't given is still being asked for. */
export const viewOf = <R, M>(
  screen: Screen<R, M>,
  subject: string,
  given: Readings,
  memory: object,
  administrator = false,
): View =>
  screen.draw({
    address: { subject, within: null, secret: null },
    beside: null,
    me: {
      ...{ member: "ana", active: true, administrator, founder: false },
      ...{ capabilities: ["contribute"], expertise: [], cover: null },
    },
    readings: new Proxy(given, { get: (all, name: string) => all[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
/** What the panel asks wherever it stands. */
export const SERVED: Readings = {
  ai: yes({ given: servedAi(), each: [] }),
  catalog: yes(catalog()),
  able: yes(quoted()),
};
/** The words of the panel beside a question, with one piece of work that ended so. */
export function keysOf(of: AskedFor | null, end: RunEnd, result: object | null = null): readonly string[] {
  const state = { state: "ended", at: AT, end };
  const progress = {
    ...{ state, looks: 3, pages: 2, proposals: 0, understood: null, result, news: null },
    ...{ mark: result === null ? null : "m1", searches: [] },
  };
  const shown: RunShown = run(QUESTION, state);
  const followed = { "RUN-1": { shown, asked: of, progress: yes(progress), notKept: "shared" } };
  return keysIn(viewOf(panel, QUESTION, SERVED, { held: { ...HELD_NOTHING, kept: [], followed } }));
}
