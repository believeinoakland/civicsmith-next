// Draws the screen Document from given readings, for the cases of one matter each. It needs no browser.
import { keysIn, type Reading, type ScreenView } from "@civicsmith/ui-shell";
import { document } from "../src/document.ts";
import type { Memory, Reads } from "../src/seen.ts";

export const AT = "2026-10-04T16:12:00.000Z";
export const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };

/** A document that a member brought in, by its letter, open to the team. */
export const BROUGHT = {
  document: "INFO-1",
  capture: "3b9f4c1e7b02c210",
  bytes: 1,
  uncaptured: null,
  name: "notes.txt",
  mediaType: null as string | null,
  note: null,
  address: null as string | null,
  addressCut: false,
  entered: AT,
  state: "collected",
  setAside: null,
  weighing: { classification: "fact", criticality: "supporting", by: "ana" },
  grade: {
    letter: "B",
    rests: "member",
    by: "ana",
    coAttested: false,
    owed: [],
    lowered: false,
    unprotected: false,
    gap: "no_replayable_archive",
  },
  page: null,
  source: null,
  heldFrom: null,
  limitedTo: null as readonly string[] | null,
  cutFrom: null,
  servedWith: null,
  redactedFrom: null,
  redacted: null,
  repeats: null,
  repeatedBy: 0,
};

/** What an act is given, as far as a case here asks it. */
export type Options = {
  readonly args: (given: object) => unknown;
  readonly then?: (answer: { readonly written: unknown }) => void;
  readonly names?: (item: string) => unknown;
};
type Pressed = { readonly key?: string; readonly does: () => void };
/** The screen as it stands: the words it says, the acts it offers with what each is given, and what it was told to
 *  remember. */
export function drawn(
  held: typeof BROUGHT,
  {
    within = null,
    memory = {},
    readings = {},
  }: {
    readonly within?: string | null;
    readonly memory?: Partial<Memory>;
    readonly readings?: Readonly<Record<string, Reading<never>>>;
  } = {},
) {
  const kept: object[] = [];
  const view = document.draw({
    address: { subject: held.document, within, secret: null },
    beside: null,
    me: {
      member: "ana",
      active: true,
      administrator: false,
      founder: false,
      capabilities: ["contribute"],
      expertise: [],
      cover: null,
    },
    // What a case doesn't give is still being asked for.
    readings: new Proxy({ document: yes({ given: held, each: [] }), ...readings } as Record<string, Reading<never>>, {
      get: (given, name: string) => given[name] ?? WAITING,
    }),
    memory: { ...document.memory, ...memory },
    remember: (what: object) => void kept.push(what),
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
  } as unknown as ScreenView<Reads, Memory>);
  const acts = new Map<string, Options>();
  /** What each press does, by its key. */
  const presses = new Map<string, () => void>();
  const text = JSON.stringify(view, (_, at: unknown) => {
    const one = at as { readonly is?: string; readonly op?: string; readonly options?: Options } | null;
    if (one?.is === "act" && one.op !== undefined && one.options !== undefined) acts.set(one.op, one.options);
    const { key, does } = (one?.is === "press" && (one.options as unknown as Pressed)) || {};
    if (key !== undefined && does !== undefined) presses.set(key, does);
    return at;
  });
  return { keys: keysIn(view) as readonly string[], acts, presses, text, kept };
}
