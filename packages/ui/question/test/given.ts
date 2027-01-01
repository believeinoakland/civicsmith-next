// Given readings, and the screen drawn from them, for the tests of this package. It needs no browser.
import { actsIn, keysIn, type Reading, type ScreenView } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { question } from "../src/question.ts";
import type { Memory, Reads } from "../src/seen.ts";

export const AT = "2026-10-04T16:12:00.000Z";
export const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
export const UNREAD: Reading<never> = { is: "refused", refusal: { code: "failed" }, op: null };
export const WAITING: Reading<never> = { is: "waiting" };

/** A member as their session tells of them, who may contribute. */
const MEMBER = { member: "mai", active: true, capabilities: ["contribute"] };

type Given = {
  readonly memory?: Partial<Memory>;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly within?: string | null;
  readonly me?: object;
};
/** The screen as it stands with what is given, by the words it says and the acts it offers. */
export function drawn({ memory, readings = {}, within = null, me = MEMBER }: Given) {
  const view = question.draw({
    address: { subject: "INQ-1", within, secret: null },
    beside: null,
    me,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...question.memory, ...memory },
    remember: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    offers: () => true,
    go: () => {},
    now: () => Date.parse(AT),
  } as unknown as ScreenView<Reads, Memory>);
  const keys = keysIn(view) as readonly string[];
  /** What an act is drawn with, by its op's name. */
  const options = (op: string): object | null => {
    let found: object | null = null;
    JSON.stringify(view, (_, at: { readonly is?: string; readonly op?: string; readonly options?: object } | null) => {
      if (at?.is === "act" && at.op === op) found = at.options ?? null;
      return at;
    });
    return found;
  };
  return { keys, acts: actsIn(view), says: (key: string) => keys.includes(key), options, text: JSON.stringify(view) };
}

export const leg = (key: string, over: object = {}) => ({
  leg: key,
  target: { kind: "content", document: `INFO-${key}`, address: "a" },
  role: "supports",
  ground: null,
  hunch: false,
  stated: { capture: null, connection: null },
  note: null,
  drafted: null,
  by: { by: "member", member: "dev" },
  at: AT,
  capture: { state: "earned", letter: "B", bounds: [{ kind: "text_derivation", letter: "B" }] },
  connection: { state: "earned", letter: "C", bounds: [{ kind: "edge", letter: "C" }] },
  testimony: false,
  through: [],
  inherits: null,
  cited: null,
  applied: [],
  conditions: [],
  readInPart: false,
  wordsWider: false,
  removed: [],
  ...over,
});
export const asked = (over: object = {}, legs: readonly object[] = [leg("1")]) => ({
  question: "INQ-1",
  words: "Is it so?",
  state: "open",
  origin: { from: "member" },
  askedBy: "dev",
  at: AT,
  limited: false,
  about: [],
  claim: null,
  published: false,
  askedIn: null,
  drafted: null,
  basis: { legs, grounds: [], withheld: false },
  structure: null,
  conclusion: null,
  aside: null,
  dividedInto: [],
  waits: [],
  documentsAside: [],
  hunches: [],
  hunchesCleared: [],
  publishedIn: [],
  seen: "s",
  ...over,
});
export const counted = (key: string, letter: string, over: object = {}) => ({
  leg: key,
  role: "supports",
  ground: null,
  state: "counted",
  letter,
  loweredBy: [],
  beneath: [],
  sourceWithheld: false,
  ...over,
});
export const axis = (state: string, letter: string | null, setBy: string | null, legs: readonly object[]) => ({
  state,
  letter,
  setBy,
  undeterminedAt: [],
  needed: null,
  grounds: [],
  legs,
  sourceWithheld: false,
});
export const NONE = axis("unrated", null, null, []);
export const worth = (over: object = {}, axes: object = {}) => ({
  question: "INQ-1",
  version: null,
  axes: {
    capture: axis("graded", "B", "1", [counted("1", "B")]),
    connection: axis("graded", "C", "1", [counted("1", "C")]),
    testimony: NONE,
    ...axes,
  },
  support: { state: "counts", legs: ["1"] },
  hunches: 0,
  ungraded: [],
  origins: { state: "not_asked", shared: [] },
  structure: "stated",
  conditions: [],
  exploration: false,
  withheld: false,
  removed: [],
  ...over,
});
export const naming = (given: unknown, each: readonly Reading<never>[] = []) => yes({ given, each });
export const read = (over: object = {}, legs?: readonly object[], strength: object = worth()) => ({
  question: naming(asked(over, legs)),
  strength: yes(strength),
  history: yes({ items: [], next: null }),
});

export const VERSION = "The audit alone";
export const stance = (over: object = {}, against: object = { stands: "short", on: ["connection"] }) => {
  const letter = (at: string) => ({ state: "graded", letter: at, sourceWithheld: false });
  return {
    stance: { state: "open", stands: null, conclusion: null, aside: null, ...over },
    reading: {
      version: null,
      strength: { capture: letter("B"), connection: letter("C"), testimony: { state: "unrated", letter: null } },
      against,
      support: worth().support,
      applied: [],
      idle: [],
      removed: [] as readonly object[],
    },
    axes: worth().axes,
    lookAgain: { causes: [], unread: [], withheld: false, stamp: "l" },
    record: { items: [], next: null, withheld: false, sourceWithheld: false },
  };
};
/** What was told a member who has done each act once but these. */
export const toldAllBut = (...acts: readonly string[]) =>
  yes({
    tell: true,
    told: Object.values(OPS).flatMap(({ name }) => (acts.includes(name) ? [] : [{ occasion: name, at: AT }])),
  });
export const ofProject = (given: object, over: Readonly<Record<string, Reading<never>>> = {}) =>
  drawn({
    within: "PROJ-1",
    readings: {
      ...read(),
      stance: naming(given),
      bar: yes({ bar: { bar: { capture: "B", connection: "B" } } }),
      ...over,
    },
  });
