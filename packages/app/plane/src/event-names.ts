// By which id an event is named to whoever asks from outside, and by which they ask of it. The packages speak of an event
// among themselves by the id that stands. Once two were joined, that may be one that the asker never knew, which would tell
// them of the joining: so as an answer leaves the door each id of an event becomes the one that they knew it by, and as
// a question enters, that one becomes the one that stands again. A position to read on from names an event by the id that
// stands, or it would come back as another than it was made.
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import { admitCaller, type CallContext, type DoorRequest, type Ops, serve } from "@civicsmith/kernel-ops";
import { EVENT_ID, eventKnownAs, eventOf, type Time } from "@civicsmith/substrate-time";

/** What one call is told of ids of events. */
export type EventNames = {
  /** The id that the call knows an event by, given one that an answer names it by. */
  readonly told: (id: string) => string;
  /** The id that stands for an event, given the one that the call is told that one by; any other id as it was given. */
  readonly meant: (id: string) => string;
  /** Whether an event stands under this id. */
  readonly stands: (id: string) => boolean;
};

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const eventNames = (time: Time, ctx: CallContext): EventNames => {
  const standing = (id: string): string | null => {
    const read = eventOf(time, ctx, id);
    return read.ok ? read.value.id : null;
  };
  const told = (id: string): string => eventKnownAs(time, ctx, id as Id<string>);
  return {
    told,
    meant: (id) => {
      const now = standing(id);
      return now !== null && now !== id && told(now) === id ? now : id;
    },
    stands: (id) => standing(id) === id,
  };
};

/** What begins as an event's id does, bounded by what can be part of none; in an address also after a sign written as
 *  `%` and two digits. */
const MAY_BE = /(?:(?<![A-Za-z0-9-])|(?<=%[0-9A-Fa-f]{2}))EVT-[A-Za-z0-9-]+/g;

/** The ids of events in a text that is no sentence: an id, one made of several, a position, an address. What has a blank
 *  is somebody's words, and those stay as they are. */
const idsIn = (text: string): readonly string[] =>
  text.includes("EVT-") && !/\s/.test(text)
    ? (text.match(MAY_BE) ?? []).filter((one) => parseId(EVENT_ID, one).ok)
    : [];

type Parts = { readonly [key: string]: unknown };
/** Whether a value has parts to go through: a list or a record, and no bytes. */
const hasParts = (value: unknown): value is Parts | readonly unknown[] => {
  if (typeof value !== "object" || value === null) return false;
  return Array.isArray(value) || [Object.prototype, null].includes(Object.getPrototypeOf(value));
};

/** Every id of an event in a value, however deep, each once. */
function everyId(value: unknown): ReadonlySet<string> {
  const found = new Set<string>();
  const left = [value];
  while (left.length > 0) {
    const one = left.pop();
    if (typeof one === "string") for (const id of idsIn(one)) found.add(id);
    if (!hasParts(one)) continue;
    if (!Array.isArray(one)) for (const key of Object.keys(one)) for (const id of idsIn(key)) found.add(id);
    for (const part of Object.values(one)) left.push(part);
  }
  return found;
}

/** A value with each id of an event in it as it is named here; the very same where no name is another. */
function renamed<T>(value: T, name: (id: string) => string, stands: EventNames["stands"]): T {
  const others = new Map([...everyId(value)].map((id) => [id, name(id)] as const).filter(([id, as]) => id !== as));
  if (others.size === 0) return value;
  const named = (text: string): string =>
    idsIn(text).some((id) => others.has(id)) ? text.replace(MAY_BE, (id) => others.get(id) ?? id) : text;
  const left: (readonly [from: Parts | readonly unknown[], into: object])[] = [];
  const copied = (one: unknown): unknown => {
    if (typeof one === "string") return named(one);
    if (!hasParts(one)) return one;
    const into = Array.isArray(one) ? [] : {};
    left.push([one, into]);
    return into;
  };
  const whole = copied(value);
  for (let next = left.pop(); next !== undefined; next = left.pop()) {
    const [from, into] = next;
    for (const [key, part] of Object.entries(from)) {
      const as = Array.isArray(from) ? key : named(key);
      // Of two keys that are one now, the one of the id that stands is kept.
      if (Object.hasOwn(into, as) && !idsIn(key).every(stands)) continue;
      // Made as its own, since a question may have a key that every record inherits.
      Object.defineProperty(into, as, { value: copied(part), writable: true, enumerable: true, configurable: true });
    }
  }
  return whole as T;
}

/** Puts both ways round what answers a request: an id in its arguments or its object, and every one in the answer, a
 *  refusal's too. The caller is admitted for it once, before the request is served, whether or not it names an event: what
 *  they are answered was made in that sight, so that each event in it has a name there, also where the act itself, or
 *  another meanwhile, took some of it from them; and no act that was done is answered as refused. What joined or parted
 *  two events by then, the act too, is told by these names, which read the events anew. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
export const byKnownIds =
  <Said, Unadmitted extends string>(given: {
    readonly admit: (credential: unknown) => Promise<Outcome<EventNames, Unadmitted>>;
    readonly serve: (request: DoorRequest) => Promise<Said>;
  }) =>
  async (request: DoorRequest): Promise<Said | { readonly ok: false; readonly code: Unadmitted }> => {
    const names = await given.admit(request.credential);
    if (!names.ok) {
      // The door itself refuses one that isn't admitted, and names no event to them.
      const refused = await given.serve(request);
      return everyId(refused).size === 0 ? refused : names;
    }
    const { told, meant, stands } = names.value;
    const { args, target } = request;
    const said = await given.serve({
      ...request,
      args: renamed(args, meant, stands),
      target: renamed(target, meant, stands),
    });
    return renamed(said, told, stands);
  };

/** The door of every op, for the interface and the assistant alike. */
export const doorOf = <R extends string, P extends string>(ops: Ops<R, P>, time: Time) =>
  byKnownIds({
    admit: async (credential) => {
      const admitted = await admitCaller(ops, credential);
      return admitted.ok ? { ok: true, value: eventNames(time, admitted.value) } : admitted;
    },
    serve: (request) => serve(ops, request),
  });
