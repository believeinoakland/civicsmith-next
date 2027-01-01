// Draws a screen from given readings, for the cases of one matter each. It needs no browser.
import { keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";

export const AT = "2026-10-04T16:12:00.000Z";
export const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
export const page = (...items: readonly unknown[]) => yes({ items, next: null, standings: [] });
const WAITING: Reading<never> = { is: "waiting" };

/** What an act is given, as far as a case here asks it. */
export type Options = {
  readonly args: (given: object) => unknown;
  readonly reason?: string;
  readonly then?: (answer: { readonly written: unknown }) => void;
  readonly refused?: (refusal: object) => void;
};
/** A screen as it stands: the words it says, the acts it offers with what each is given, and what it was told to
 *  remember. */
export function drawn<R, M>(
  screen: Screen<R, M>,
  {
    subject = null,
    within = null,
    administrator = false,
    capabilities = ["contribute"],
    memory = {},
    readings = {},
  }: {
    readonly subject?: string | null;
    readonly within?: string | null;
    readonly administrator?: boolean;
    readonly capabilities?: readonly string[];
    readonly memory?: object;
    readonly readings?: Readonly<Record<string, Reading<never>>>;
  } = {},
) {
  const kept: object[] = [];
  const view = screen.draw({
    address: { subject, within, secret: null },
    beside: null,
    me: { member: "ana", active: true, administrator, founder: false, capabilities, expertise: [], cover: null },
    // What a case doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: (what: object) => void kept.push(what),
    offers: () => true,
    go: () => {},
    print: () => {},
    now: () => Date.parse(AT),
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
  } as unknown as ScreenView<R, M>);
  const acts = new Map<string, Options>();
  const text = JSON.stringify(view, (_, at: unknown) => {
    const one = at as { readonly is?: string; readonly op?: string; readonly options?: Options } | null;
    if (one?.is === "act" && one.op !== undefined && one.options !== undefined) acts.set(one.op, one.options);
    return at;
  });
  return { keys: keysIn(view) as readonly string[], acts, text, kept };
}
