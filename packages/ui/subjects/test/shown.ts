// A page drawn from given readings and a given memory: the words that it says, the acts that it offers, and what it
// remembers.
import { type Address, keysIn, type Screen } from "@civicsmith/ui-shell";

type Offered = {
  readonly op: string;
  readonly options: {
    readonly key?: string;
    readonly args: (given: object) => unknown;
    readonly then?: (answer: object) => void;
  };
};
const offered = (view: unknown): readonly Offered[] => {
  if (typeof view !== "object" || view === null) return [];
  // A table draws what opens beneath a row only as it is opened.
  const { rows, panel } = view as { readonly rows?: readonly unknown[]; readonly panel?: unknown };
  if (typeof panel === "function") return (rows ?? []).flatMap((row) => offered(panel(row)));
  return (view as { is?: string }).is === "act" ? [view as Offered] : Object.values(view).flatMap(offered);
};

export const NOW = Date.parse("2026-12-30T12:00:00.000Z");
export const addressOf = (subject: string | null): Address => ({ subject, within: null, secret: null });

/** What a screen asks as it opens, or with what it remembers, by name, each as its request stands. */
export const asksOf = <R extends object, M>(screen: Screen<R, M>, subject: string | null, memory: Partial<M> = {}) =>
  Object.fromEntries(
    Object.entries(screen.asks(addressOf(subject), { ...screen.memory, ...memory }, null, null, () => NOW)).map(
      ([name, ask]) => [name, JSON.stringify(ask)],
    ),
  );

/** A screen, or one part of it, drawn. */
export function shown<R extends object, M>(
  { memory: begun, draw }: Pick<Screen<R, M>, "memory" | "draw">,
  subject: string | null,
  readings: { readonly [K in keyof R]?: unknown },
  memory: Partial<M> = {},
) {
  const remembered: Partial<M>[] = [];
  const view = draw({
    ...{ address: addressOf(subject), beside: null, me: { member: "ana" }, readings, memory: { ...begun, ...memory } },
    ...{ remember: (more: Partial<M>) => remembered.push(more), offers: () => true, go: () => undefined },
    ...{ liking: { theme: "device", pace: "promptly", sounds: false, language: "en" }, now: () => NOW },
  } as unknown as Parameters<typeof draw>[0]);
  const [keys, acts] = [keysIn(view) as readonly string[], offered(view)];
  return {
    says: (key: string) => keys.filter((one) => one === key).length,
    text: JSON.stringify(view),
    of: (op: { readonly name: string }) => acts.filter((one) => one.op === op.name).map(({ options }) => options),
    remembered,
  };
}
