// A screen as a test draws it, from given readings.
import { actsIn, keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { keysNamed, type Named } from "../src/things.ts";
import { AT, THINGS, yes } from "./given.ts";

const MEMBER = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
const ENGLISH = { theme: "device", pace: "promptly", sounds: false, language: "en" };
const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly subject?: string | null;
  readonly within?: string | null;
  /** Told what the screen keeps, where a test presses something. */
  readonly remember?: (change: object) => void;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers. */
export function drawn<R, M>(
  screen: Screen<R, M>,
  { memory, readings = {}, subject = null, within = null, remember = () => {} }: Given = {},
) {
  const view = screen.draw({
    address: { subject, within, secret: null },
    beside: null,
    me: MEMBER,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember,
    offers: () => true,
    liking: ENGLISH,
    go: () => {},
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const [keys, acts] = [keysIn(view) as readonly string[], actsIn(view)];
  return {
    keys,
    acts,
    says: (key: string) => keys.includes(key),
    text: JSON.stringify(view),
    fields: fieldsIn(view),
    view,
  };
}
/** What an act or a press of what was drawn was given, by its op's name or by its key. */
export function givenTo<T>(within: unknown, name: string): T {
  const see = (one: unknown): unknown => {
    if (typeof one !== "object" || one === null) return null;
    const { is, op, options } = one as {
      readonly is?: unknown;
      readonly op?: unknown;
      readonly options?: { readonly key?: string };
    };
    if ((is === "act" && op === name) || (is === "press" && options?.key === name)) return options;
    for (const each of Object.values(one)) {
      const found = see(each);
      if (found !== null) return found;
    }
    return null;
  };
  const found = see(within);
  if (found === null) throw new Error(`nothing drawn is ${name}`);
  return found as T;
}
type Field = { readonly name: string; readonly takes: unknown };
/** Every field and choice of what was drawn, wherever it stands. */
function fieldsIn(within: unknown): readonly Field[] {
  if (typeof within !== "object" || within === null) return [];
  const { is, options } = within as { readonly is?: unknown; readonly options?: Field };
  return [...(is === "field" && options !== undefined ? [options] : []), ...Object.values(within).flatMap(fieldsIn)];
}
/** What was drawn under a title that folds, as text. */
export const foldedUnder = (text: string, title: string): readonly string[] => {
  const all: string[] = [];
  const see = (one: unknown): void => {
    if (typeof one !== "object" || one === null) return;
    const { is, tag, children } = one as {
      readonly is?: unknown;
      readonly tag?: unknown;
      readonly children?: unknown[];
    };
    if (is === "element" && tag === "details" && JSON.stringify(children?.[0]).includes(title))
      all.push(JSON.stringify(one));
    else for (const each of Object.values(one)) see(each);
  };
  see(JSON.parse(text));
  return all;
};

/** Which op tells of a thing, by the first word of its key. */
const TELLS: Readonly<Record<string, readonly [op: string, argument: string]>> = {
  labels: ["labels_of", "ids"],
  numbered: ["read_entity", "entity"],
  names: ["names_of_norms", "ids"],
  event: ["read_event", "event"],
  norm: ["read_norm", "norm"],
  document: ["held_document", "document"],
  question: ["read_question", "question"],
};
/** An answer with all that it names, each as its own op tells of it; `answers`, what the evidence shows of a rule;
 *  and `undone`, what members put right of the events that a rule goes by. */
export const whole = <T>(
  given: unknown,
  namedBy: (answer: T) => Named,
  answers: unknown = null,
  undone: readonly Reading<never>[] = [],
): Reading<never> => {
  const named = namedBy(given as T);
  return yes({
    given,
    each: keysNamed(named).map((key) => {
      const [of = "", id = "", address = ""] = key.split(" ");
      if (of === "words") {
        const given = THINGS.read_norm?.({ norm: id });
        const each = ["read_text", "held_document"].map((op, at) =>
          yes({ of: at === 0 ? "text" : "document", is: THINGS[op]?.({ document: "INFO-1" }) }),
        );
        return yes({ of, is: { given, each } });
      }
      if (of === "about") {
        const given = THINGS.read_event?.({ event: id }) as { readonly concerns: readonly string[] };
        const { concerns: ids } = given;
        const each = [
          yes({ of: "labels", is: THINGS.labels_of?.({ ids }) }),
          ...ids.map((entity) => yes({ of: "entity", is: THINGS.read_entity?.({ entity }) })),
        ];
        return yes({ of, is: { given, each } });
      }
      if (of === "answers") return yes({ of, is: answers });
      if (of === "undone") return yes({ of, is: { given: null, each: undone } });
      if (of === "piece") return yes({ of, is: THINGS.read_content?.({ document: id, address }) });
      const [op, argument] = TELLS[of] ?? ["", ""];
      const about = of === "labels" ? named.labels : of === "names" ? named.norms : id;
      return yes({ of, is: THINGS[op]?.({ [argument]: about }) });
    }),
  });
};
