// The layer of meaning of a comparison: the two documents read anew by one reader of their kind, how their texts stand
// to one another, and what the kind judges of it, told without the words that are left out of all that is named.
import type { View } from "@civicsmith/found-jurisdictions";
import { citedAs, type Extent } from "@civicsmith/found-passages";
import {
  type AssessContext,
  type Assessment,
  type AssessmentWhy,
  type Change,
  type ConnectionContext,
  type ContentType,
  change,
  type Reading,
} from "@civicsmith/found-recognisers";
import type { documentFacts } from "@civicsmith/intake-capture";
import { citedFacts, type TextHeld } from "@civicsmith/intake-text";
import type { Id, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { Contacts, type LeftOut } from "./contacts.ts";
import { pagesDiffering, readAlike } from "./differing.ts";
import { TextGiven, wordsOfUnits } from "./given.ts";
import { kindsFor, NOTHING_KNOWN } from "./kinds.ts";
import { besideWords, type Ran, runReader } from "./reading.ts";
import { type State, unitsAt, WHOLE } from "./state.ts";
import { asJson } from "./values.ts";

export type Facts = NonNullable<ReturnType<typeof documentFacts>[number]>;

// ---- the two documents ----

/** One of the two, before anything of it is read: `text` is `null` for a public register's file and for one refused
 *  whole, which are compared by their bytes alone. */
export type Side = {
  readonly document: Id<string>;
  readonly facts: Facts;
  readonly digest: Sha256Hex;
  readonly text: TextHeld | null;
  /** Why it can't be compared by what it says: nothing is read of it yet, or not to its end. */
  readonly awaits: "text_waiting" | "reading_under_way" | null;
};

// ---- what each says ----

/** A document's own text and what its kind's reader made of it anew. */
export type Said = { readonly side: Side; readonly given: TextGiven; readonly pictures: string; readonly ran: Ran };
export type Both<T> = { readonly before: T; readonly after: T };
/** How the two texts stand to one another. */
export type Beside = {
  /** Whether they have words and the same ones; never of two pages that differ in more than furniture, whose markup says
   *  what their words don't. */
  readonly alike: boolean;
  /** Whether their words are the same ones, whatever their markup says. */
  readonly sameWords: boolean;
  readonly pages: readonly number[] | null;
  /** Whether words were read in pictures of both, and differ. */
  readonly picturesDiffer: boolean;
  /** Whether a machine read any of either's own words. */
  readonly machineRead: boolean;
};

export const isPartial = ({ text }: Side): boolean => text?.complete === "partial";
/** Whether any of a document's own text is missing, a picture beside it being none of it. */
export const lacksText = (side: Side): boolean => isPartial(side) && side.text?.onlyPictures !== true;

/** The words read in the pictures beside a document's text, in its order. */
function pictureWords(state: State, ctx: CallContext, document: Id<string>): string {
  const cited = citedFacts(state.given.text, document);
  const places = cited.ok ? cited.value.pictures.map(({ place }) => place) : [];
  return places
    .map((place) => {
      const asText = citedAs(place) === "bytes" ? ({ ...place, citedAs: "text" } as Extent) : place;
      return wordsOfUnits(unitsAt(state, ctx, document, asText) ?? []);
    })
    .filter((words) => words !== "")
    .join("\n");
}

/** Reads both, all of what is held of either before anything is waited for, since it may be read again meanwhile. */
export async function readBoth(
  state: State,
  ctx: CallContext,
  view: View,
  sides: Both<Side & { readonly text: TextHeld }>,
  byMarkup: boolean,
): Promise<Both<Said> & { readonly beside: Beside }> {
  const unitsOf = (side: Side) => () => unitsAt(state, ctx, side.document, WHOLE) ?? [];
  const taken = (side: Side) => ({
    side,
    given: new TextGiven(unitsOf(side)()),
    pictures: pictureWords(state, ctx, side.document),
  });
  const { before, after } = sides;
  const [one, other] = [taken(before), taken(after)];
  const hasWords = one.given.text.trim() !== "" && other.given.text.trim() !== "";
  const isPaged = before.text.reading.pages !== null && after.text.reading.pages !== null;
  const sameWords = readAlike(unitsOf(before), unitsOf(after));
  const beside: Beside = {
    alike: !byMarkup && hasWords && sameWords,
    sameWords,
    pages: isPaged && !lacksText(before) && !lacksText(after) ? pagesDiffering(unitsOf(before), unitsOf(after)) : null,
    picturesDiffer: one.pictures !== "" && other.pictures !== "" && one.pictures !== other.pictures,
    machineRead: [one, other].some(({ given }) => given.pieces.some((piece) => piece.machineRead)),
  };
  const ranOver = async (of: typeof one, { document, text }: Side & { readonly text: TextHeld }): Promise<Said> => {
    const read = { profile: text.reading.profile, whole: !lacksText(of.side), units: [] };
    return { ...of, ran: await runReader(state, ctx, document, read, view, of.given) };
  };
  return { before: await ranOver(one, before), after: await ranOver(other, after), beside };
}

// ---- the layer of meaning ----

/** Why a list whose entries were not all read is compared by its substance alone, in its kind's own words. */
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
const UNREAD: Readonly<Record<string, AssessmentWhy>> = {
  meeting_calendar: "calendar_unread",
  meeting_agenda: "agenda_unread",
  meeting_minutes: "minutes_unread",
  staff_directory: "directory_unread",
};

/** What says something of a change without the words that are left out of all that is named. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export class Telling {
  readonly #contacts: Contacts;
  readonly #type: string | null;
  /** `both` are the two compared, `null` where nothing was read of them. */
  constructor(view: View, type: string | null, both: Both<Said> | null) {
    const said = both === null ? [] : [both.before, both.after];
    this.#contacts = new Contacts(view, function* () {
      for (const { given, ran } of said) yield* besideWords(ran.of?.reading, given, ran.type, view);
    });
    this.#type = type;
  }
  facts(detail: Readonly<Record<string, unknown>>): Readonly<Record<string, JsonValue>> {
    const leaving = this.#contacts.leaving(this.#type);
    const { key, ...rest } = asJson(detail) as Readonly<Record<string, JsonValue>>;
    const left = typeof key === "string" ? { key: leaving.key(key) } : key === undefined ? {} : { key };
    return { ...left, ...leaving.facts(rest) };
  }
  change({ type, significance: _, ...detail }: Change, machineRead: boolean): Change {
    return change(type, { ...this.facts(detail), ...(machineRead ? { machineRead: true } : {}) });
  }
  /** Whether a connection's ends are free of those words. */
  isFree(ends: readonly (string | null)[]): boolean {
    const leaving = this.#contacts.leaving(this.#type);
    return ends.every((end) => end === null || leaving.key(end) !== null);
  }
  /** Which of those words one text has and the other has not. */
  leftOutDiffers(before: string, after: string): readonly LeftOut[] {
    return this.#contacts.differing(this.#type, before, after);
  }
}

const NONE = { significance: null, changes: [], confirmed: null } as const;

/** The one kind that `assessChange` is given: that of both documents, whose reading and judgment are what was read of
 *  the two here. */
export function kindOfBoth(both: Both<Said> & { readonly beside: Beside }, view: View): ContentType {
  const { before, after, beside } = both;
  const { kind } = (after.side.text as TextHeld).reading.profile;
  const { alike, machineRead } = beside;
  const isOneKind = before.ran.type === after.ran.type;
  const type = isOneKind ? after.ran.type : null;
  const telling = new Telling(view, type, both);
  const readings = [before.ran.of?.reading, after.ran.of?.reading] as const;
  const reader = isOneKind ? after.ran.of?.reader : undefined;
  // What was only not read is told as neither gone nor changed, whatever the kind is watched for.
  const isInPart = before.ran.ofPart || after.ran.ofPart;
  const base = {
    key: type ?? GENERIC.key,
    version: reader?.version ?? GENERIC.version,
    watching: kind.watching,
    detect: () => ({ match: true, confidence: type === null ? "possible" : kind.confidence, signals: kind.signals }),
  } as Pick<ContentType, "key" | "version" | "watching" | "detect">;
  const parse = (): Reading => ({ entities: [] });
  /** The two read alike, and nothing of the kind says more. */
  const same = (): Assessment => ({ ...NONE, meaningful: false, why: "substance_changed_undescribed" });
  const told = (assessed: Assessment): Assessment => ({
    ...assessed,
    changes: assessed.changes.map((one) => telling.change(one, machineRead)),
    confirmed: assessed.confirmed && {
      ...assessed.confirmed,
      ...telling.facts(assessed.confirmed),
      ...(machineRead ? { machineRead: true } : {}),
    },
  });
  /** What the kind judges. Where it finds nothing changed though the two don't read alike, one watched for its substance
   *  is told to have changed; and of a list, a difference in the words left out alone is told as one of an entry. */
  const judged = (ctx: AssessContext): Assessment | null => {
    const [was, now] = readings;
    if (reader?.assess === undefined || was === undefined || now === undefined || isInPart) return null;
    const assessed = told(reader.assess(was, now, ctx));
    if (alike || assessed.meaningful === null || assessed.changes.length > 0) return assessed;
    const leftOut = telling.leftOutDiffers(before.given.text, after.given.text);
    const detail = { ...(leftOut.length > 0 ? { leftOut } : {}), ...(machineRead ? { machineRead: true } : {}) };
    // canon:cjsybp — The contracts are substance, membership and unmonitorable
    if (kind.watching === "substance") {
      const only = change("substance_changed", detail);
      const { significance } = only;
      return { ...assessed, meaningful: true, changes: [only], significance, why: "substance_changed_undescribed" };
    }
    if (leftOut.length === 0) return assessed;
    const only = change("item_changed", detail);
    return { ...assessed, changes: [only], significance: only.significance };
  };

  if (alike)
    return {
      ...base,
      parse,
      assess(_before, _after, ctx) {
        const assessed = judged(ctx);
        return assessed === null || assessed.meaningful === null ? same() : assessed;
      },
    };
  if (!isOneKind)
    return {
      ...base,
      detect() {
        throw new Error("the two were judged to be of different kinds");
      },
    };
  if (type === null)
    return { ...base, parse, assess: (was, now, ctx) => told(GENERIC.assess?.(was, now, ctx) ?? same()) };
  if (isInPart) {
    const why = kind.watching === "membership" ? (UNREAD[type] ?? "rows_unread") : "substance_changed_undescribed";
    return { ...base, parse, assess: () => ({ ...NONE, meaningful: null, why }) };
  }
  if ([before, after].some(({ ran }) => ran.why === "no_reader")) return base;
  return {
    ...base,
    parse() {
      if (readings.includes(undefined)) throw new Error("the kind's reader could not read one of the two");
      return { entities: [] };
    },
    assess: (_was, _now, ctx) => judged(ctx) ?? same(),
    connections(_was, _now, ctx: ConnectionContext) {
      const [was, now] = readings as readonly [Reading, Reading];
      const found = reader?.connections?.(was, now, ctx) ?? [];
      return found.filter(({ from, to }) => telling.isFree([from, to]));
    },
  };
}
/** The kind of a document that nothing recognized. */
export const GENERIC = kindsFor(NOTHING_KNOWN)
  .all()
  .find(({ fallback }) => fallback === true) as ContentType;

/** A document of which nothing was read to compare: a kind with no reader, or one whose reader could not read it. */
export function unreadable(sides: Both<Side>): ContentType {
  const hasReader = [sides.before, sides.after].every(
    ({ text }) => text !== null && text.why?.why !== "no-reader" && text.why?.why !== "archive",
  );
  const { key, version } = GENERIC;
  const detect: ContentType["detect"] = () => ({ match: true, confidence: "possible", signals: [] });
  const base: ContentType = { key, version, watching: "substance", detect };
  if (!hasReader) return base;
  return {
    ...base,
    parse() {
      throw new Error("the document's reading was refused");
    },
    assess: () => ({ ...NONE, meaningful: null, why: "substance_changed_undescribed" }),
  };
}
