// A screen as a test draws it, from given readings.
import { actsIn, keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";

export const MEMBER = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute", "create_projects"],
  expertise: [],
  cover: null,
};
export const AT = "2026-10-04T16:12:00.000Z";
export const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly subject?: string | null;
  readonly within?: string | null;
  readonly me?: object;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers. */
export function drawn<R, M>(
  screen: Screen<R, M>,
  { memory, readings = {}, subject = null, within = null, me = MEMBER }: Given = {},
) {
  const view = screen.draw({
    address: { subject, within, secret: null },
    beside: null,
    me,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    liking: { language: "en" },
    remember: () => {},
    offers: () => true,
    go: () => {},
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const [keys, acts] = [keysIn(view) as readonly string[], actsIn(view)];
  return { view, keys, acts, says: (key: string) => keys.includes(key) };
}
