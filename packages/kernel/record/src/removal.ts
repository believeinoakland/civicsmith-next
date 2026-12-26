// Whether a text says only what one before it said: all that a mechanical write may make of a bundle's file, and that
// only where it follows a document's expunging.

type Held = { readonly [key: string]: unknown };

const isHeld = (value: unknown): value is Held => typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether each of `left` stands in `held` in the same order, by `matches`. */
function inOrder<T>(left: readonly T[], held: readonly T[], matches: (left: T, held: T) => boolean): boolean {
  let at = 0;
  for (const one of held) if (at < left.length && matches(left[at] as T, one)) at++;
  return at === left.length;
}

/** Whether one JSON value is another with nothing added or changed: members and items may be gone, at any depth, and
 *  `null` may stand where a value did. */
function leftOf(left: unknown, held: unknown): boolean {
  if (left === null) return true;
  if (Array.isArray(left)) return Array.isArray(held) && inOrder(left, held, leftOf);
  if (isHeld(left))
    return isHeld(held) && Object.keys(left).every((key) => Object.hasOwn(held, key) && leftOf(left[key], held[key]));
  return left === held;
}

function structureOf(text: string): unknown {
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" ? value : null;
  } catch {
    return null;
  }
}

const membersIn = (value: unknown): number =>
  typeof value === "object" && value !== null
    ? (isHeld(value) ? Object.keys(value).length : 0) +
      Object.values(value).reduce((sum: number, one) => sum + membersIn(one), 0)
    : 0;

/** Whether a JSON text writes a member's name twice in one object: parsing keeps the last alone, so what the others say
 *  would go unseen here, though it is held. */
const isTwiceNamed = (text: string, value: unknown): boolean =>
  [...text.matchAll(/"(?:[^"\\]|\\.)*"(\s*:)?/gu)].filter(([, colon]) => colon !== undefined).length > membersIn(value);

const wordsOf = (text: string): readonly string[] => text.match(/\S+/gu) ?? [];

/** Whether a file's text is the one it had with something taken out: of one that holds JSON, by its members and items;
 *  of any other, by its words. */
// canon:ja743p — A mechanical write changes only its operation's declared fields
export function onlyRemoves(now: string, before: string): boolean {
  const held = structureOf(before);
  if (held === null) return inOrder(wordsOf(now), wordsOf(before), (one, other) => one === other);
  const left = structureOf(now);
  return left !== null && !isTwiceNamed(now, left) && leftOf(left, held);
}
