// The one reader of the list of AIs. It walks the text once, keeping the place it is at, and stops at the first fault.
// A word this release does not know leaves out the one plan or AI that holds it; anything else wrong refuses the list.
import { type KeyDoorId, keyDoors, providers as keyholderRows, type ProviderId } from "@civicsmith/fleet-keyholder";
import { type ProgramId, programCatalog } from "@civicsmith/fleet-provider-programs";
import type { NotRated, PartResult } from "@civicsmith/found-ai-gate";
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { canonicalJson, type JsonValue, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { METERED, money } from "./money.ts";
import { accept, refuse } from "./outcome.ts";
import { byName, isObject, type Loose, plainJson } from "./shapes.ts";
import { ABILITIES, ADDRESS_MAX, CHECKS, checkAnswer, ID_MAX, isAtGateway, PARTS, page, WAYS } from "./words.ts";

const FORMAT = "civicsmith-ai-list/1";
const SEARCH_ROUTE = "web-search";
/** The longest text of the list's own words, and the most entries one of its lists holds. */
const WORDS_MAX = 20_000;
const ENTRIES_MAX = 5000;

/** Where a list went wrong, and whether it only says something this release does not know. Thrown and caught here. */
class Fault extends Error {
  readonly at: string;
  readonly isNews: boolean;
  constructor(at: string, isNews = false) {
    super(at);
    this.at = at;
    this.isNews = isNews;
  }
}

/** A value in the list and the place it stands at. */
type Spot = { readonly value: unknown; readonly at: string };

const objectAt = ({ value, at }: Spot): Loose => {
  if (!isObject(value)) throw new Fault(at);
  return value;
};
const field = (spot: Spot, name: string): Spot => {
  const at = spot.at === "" ? name : `${spot.at}.${name}`;
  const held = objectAt(spot);
  if (!Object.hasOwn(held, name)) throw new Fault(at);
  return { value: held[name], at };
};
const itemsAt = ({ value, at }: Spot): readonly Spot[] => {
  if (!Array.isArray(value) || value.length > ENTRIES_MAX) throw new Fault(at);
  return value.map((item: unknown, index) => ({ value: item, at: `${at}[${index}]` }));
};
const textAt = ({ value, at }: Spot, most = WORDS_MAX): string => {
  if (typeof value !== "string" || value.trim() === "" || value.length > most) throw new Fault(at);
  return value;
};
const idAt = <T extends string>(spot: Spot): T => textAt(spot, ID_MAX) as T;
const wholeAt = ({ value, at }: Spot, least: number): number => {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < least) throw new Fault(at);
  return value;
};
const dayAt = ({ value, at }: Spot): C.Day => {
  if (!isCalendarDate(value)) throw new Fault(at);
  return value as C.Day;
};
const instantAt = ({ value, at }: Spot): C.ListedStanding["from"] => {
  const read = parseInstant(value);
  if (!read.ok) throw new Fault(at);
  return read.value;
};
const pageAt = ({ value, at }: Spot): string => {
  const read = page(value);
  if (read === undefined) throw new Fault(at);
  return read;
};
const moneyAt = ({ value, at }: Spot): C.Money => {
  const read = money(isObject(value) ? { amount: value.amount, currency: value.currency } : value);
  if (read === undefined) throw new Fault(at);
  return read;
};
const nullOr = <T>(spot: Spot, read: (spot: Spot) => T): T | null => (spot.value === null ? null : read(spot));

/** What stands under a name, or `undefined` where the list, made before there was any such thing to say or with nothing
 *  to say of it, has none. */
const fieldIfAny = (spot: Spot, name: string): Spot | undefined =>
  Object.hasOwn(objectAt(spot), name) ? field(spot, name) : undefined;

/** A word of a closed list; one this release does not know is news, not a fault of the list. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
const wordAt = <T extends string>({ value, at }: Spot, words: readonly T[]): T => {
  if (typeof value !== "string") throw new Fault(at);
  const known = words.find((word) => word === value);
  if (known === undefined) throw new Fault(at, true);
  return known;
};

const wordsAt = (spot: Spot): C.ListedWords => {
  const languages = Object.keys(objectAt(spot));
  if (languages.length === 0) throw new Fault(spot.at);
  return byName(languages, (language) => textAt(field(spot, language)));
};

function factAt<T extends JsonValue>(spot: Spot, read: (value: Spot) => T): C.Fact<T> {
  const known = field(spot, "known");
  if (known.value === false) return { known: false };
  if (known.value !== true) throw new Fault(known.at);
  const by = wordAt(field(spot, "by"), ["provider", "civicsmith", "team"]);
  const pageRead = nullOr(field(spot, "page"), pageAt);
  // What a provider states is stated somewhere; a measurement of Civicsmith's own may have no page.
  if (by === "provider" && pageRead === null) throw new Fault(field(spot, "page").at);
  return {
    known: true,
    value: read(field(spot, "value")),
    by,
    page: pageRead,
    read: dayAt(field(spot, "read")),
    quote: nullOr(field(spot, "quote"), textAt),
  };
}

const flagAt = ({ value, at }: Spot): boolean => {
  if (typeof value !== "boolean") throw new Fault(at);
  return value;
};

/** An answer to a check. */
// canon:ahzmz7 — For each suggested check, Civicsmith shows what the provider says, and the team judges whether that is enough
const answerAt = (spot: Spot): C.CheckAnswer => {
  wordAt(field(spot, "met"), ["yes", "with_exceptions", "no"]);
  const read = checkAnswer({ met: field(spot, "met").value, exceptions: field(spot, "exceptions").value });
  if (read === undefined) throw new Fault(field(spot, "exceptions").at);
  return read;
};
/** What is stated of a check: a provider's answer comes with the provider's words. */
// canon:ahzmz7 — For each suggested check, Civicsmith shows what the provider says, and the team judges whether that is enough
const checkAt = (spot: Spot): C.Fact<C.CheckAnswer> => {
  const read = factAt(spot, answerAt);
  if (read.known && read.by === "provider" && read.quote === null) throw new Fault(field(spot, "quote").at);
  return read;
};

const spanAt = (spot: Spot): C.Span => {
  const low = wholeAt(field(spot, "low"), 0);
  return { low, high: wholeAt(field(spot, "high"), low) };
};

// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
const standingAt = (spot: Spot): C.ListedStanding => {
  const because = field(spot, "because");
  const triggers = [
    "provider_retires_it",
    "answers_changed",
    "another_model_answered",
    "team_results_differ",
    "errors_reported",
    "failed_retest",
    "other",
  ] as const;
  return {
    standing: wordAt(field(spot, "standing"), ["listed", "watch", "lapsed", "retired"]),
    from: instantAt(field(spot, "from")),
    because: nullOr(because, (held) => triggers.find((one) => one === textAt(held)) ?? "other"),
  };
};

// canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict only what they unambiguously rule out
const termAt = (spot: Spot): C.PlanTerm => ({
  document: textAt(field(spot, "document")),
  quote: textAt(field(spot, "quote")),
  page: pageAt(field(spot, "page")),
  read: dayAt(field(spot, "read")),
  takesEffect: nullOr(field(spot, "takesEffect"), dayAt),
});

/** The rows of the keyholder's that are of AI accounts: one that is asked only for web searches is of no AI. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
const AI_ROWS = keyholderRows.filter(({ routes }) => routes.some(({ name }) => name !== SEARCH_ROUTE));

/** What a plan is signed in to by: a program or a provider of the keyholder's that this release has, any other being
 *  news. */
const signInAt = (spot: Spot): C.PlanSignIn =>
  wordAt(field(spot, "by"), ["program", "keyholder"]) === "program"
    ? {
        by: "program",
        program: wordAt<ProgramId>(
          field(spot, "program"),
          programCatalog.map((row) => row.program),
        ),
      }
    : {
        by: "keyholder",
        provider: wordAt<ProviderId>(
          field(spot, "provider"),
          AI_ROWS.map((row) => row.id),
        ),
      };

/** Holds a plan's sign-in to its ways: a program for the ways of one, the keyholder for its own, and none where no way
 *  is a sign-in; anything else is a fault of the list. A way that the program or the provider does not have in
 *  this release is news: it may have gained it since. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
function holdSignIn(ways: readonly C.ConnectWay[], signIn: C.PlanSignIn | null, at: string): void {
  const [byProgram, byProgramKey, bySignIn, byToken] = (
    ["program", "program_key", "keyholder", "keyholder_token"] as const
  ).map((way) => ways.includes(way));
  const inProgram = byProgram === true || byProgramKey === true;
  const withKeyholder = bySignIn === true || byToken === true;
  if (inProgram !== (signIn?.by === "program") || withKeyholder !== (signIn?.by === "keyholder")) throw new Fault(at);
  if (signIn === null) return;
  let isKnown: boolean;
  if (signIn.by === "program") {
    const facts = programCatalog.find((row) => row.program === signIn.program);
    isKnown = (!byProgram || (facts?.signInEnds ?? null) !== null) && (!byProgramKey || facts?.takesKey === true);
  } else {
    const takes = AI_ROWS.find((row) => row.id === signIn.provider)?.ways ?? [];
    isKnown = (!bySignIn || takes.includes("sign-in")) && (!byToken || takes.includes("entered"));
  }
  if (!isKnown) throw new Fault(at, true);
}

const DOORS = keyDoors.map(({ id }) => id);

/** Which words an answer rests on: some of the provider's, pages that have none, or nothing read; or it may have some. */
const RESTS_ON = {
  ...{ allowed: "words", ruled_out: "words" },
  ...{ two_meanings: "words", silent: "pages", not_read: "nothing", not_judged: "any" },
} as const;

/** What a plan says of unattended work for some of its ways. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
const unattendedBy = (spot: Spot): C.UnattendedBy => {
  const ways = itemsAt(field(spot, "ways")).map((way) => wordAt(way, WAYS));
  const answer = wordAt(field(spot, "answer"), ["allowed", "ruled_out", "not_clear"]);
  const because =
    answer === "not_clear"
      ? wordAt(field(spot, "because"), ["two_meanings", "silent", "not_read", "not_judged"])
      : null;
  const read = field(spot, "words");
  const words = itemsAt(read).map((one) => ({
    text: nullOr(field(one, "text"), textAt),
    page: pageAt(field(one, "page")),
    read: dayAt(field(one, "read")),
  }));
  const rest = RESTS_ON[because ?? (answer as "allowed" | "ruled_out")];
  const isSo =
    rest === "nothing"
      ? words.length === 0
      : (words.length > 0 || rest === "any") && words.every(({ text }) => (text === null) === (rest === "pages"));
  if (!isSo) throw new Fault(read.at);
  if (answer === "allowed") return { ways, answer, condition: nullOr(field(spot, "condition"), wordsAt), words };
  return because === null ? { ways, answer: "ruled_out", words } : { ways, answer: "not_clear", because, words };
};

/** What a plan says of unattended work, for each of its ways once. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
function unattendedAt(spot: Spot, ways: readonly C.ConnectWay[]): readonly C.UnattendedBy[] {
  const said = itemsAt(spot).map(unattendedBy);
  const named = said.flatMap((one) => one.ways);
  const isOnceEach = named.length === ways.length && ways.every((way) => named.includes(way));
  if (!isOnceEach || said.some((one) => one.ways.length === 0)) throw new Fault(spot.at);
  return said;
}

function planAt(spot: Spot): C.ListedPlan {
  const ways = itemsAt(field(spot, "ways")).map((way) => wordAt(way, WAYS));
  const signIn = nullOr(field(spot, "signIn"), signInAt);
  if (ways.length === 0 || new Set(ways).size !== ways.length) throw new Fault(field(spot, "ways").at);
  holdSignIn(ways, signIn, field(spot, "signIn").at);
  const kind = wordAt(field(spot, "kind"), ["pay_per_use", "subscription", "built_in"]);
  const money = wordAt(field(spot, "money"), ["reported", "priced", "none"]);
  const freeEachDay = nullOr(field(spot, "freeEachDay"), (held) => factAt(held, moneyAt));
  // Without both, nothing could tell when the team begins to be charged.
  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  if (kind === "built_in" && money === "none") throw new Fault(field(spot, "money").at);
  if ((kind === "built_in") !== (freeEachDay?.known === true)) throw new Fault(field(spot, "freeEachDay").at);
  const door = fieldIfAny(spot, "keyDoor");
  if (door !== undefined && !ways.some(isAtGateway)) throw new Fault(door.at);
  return {
    plan: idAt(field(spot, "plan")),
    provider: idAt(field(spot, "provider")),
    name: wordsAt(field(spot, "name")),
    kind,
    ways,
    signIn,
    guide: itemsAt(field(spot, "guide")).map((step) => ({
      words: wordsAt(field(step, "words")),
      page: nullOr(field(step, "page"), pageAt),
    })),
    money,
    freeEachDay,
    trainsOnContent: nullOr(field(spot, "trainsOnContent"), (held) => ({
      version: textAt(field(held, "version"), ID_MAX),
      warning: wordsAt(field(held, "warning")),
    })),
    terms: itemsAt(field(spot, "terms")).map(termAt),
    ...(door === undefined ? {} : { keyDoor: wordAt<KeyDoorId>(door, DOORS) }),
    unattended: unattendedAt(field(spot, "unattended"), ways),
    standing: standingAt(field(spot, "standing")),
  };
}

const pricesAt = (spot: Spot): readonly C.PriceLine[] => {
  const lines = itemsAt(spot).map((line) => ({
    metered: wordAt(field(line, "metered"), METERED),
    units: wholeAt(field(line, "units"), 1),
    price: moneyAt(field(line, "price")),
    aboveInput: nullOr(field(line, "aboveInput"), (held) => wholeAt(held, 0)),
  }));
  // Amounts of two currencies are never added, so prices in two could never give what a call cost.
  if (new Set(lines.map((line) => line.price.currency)).size !== 1) throw new Fault(spot.at);
  return lines;
};

/** Figures by ability, those of an ability this release does not know passed over. */
const figuresAt = (spot: Spot): PartResult["figures"] =>
  Object.fromEntries(
    ABILITIES.filter((ability) => Object.hasOwn(objectAt(spot), ability)).map((ability) => {
      const held = field(spot, ability);
      const of = wholeAt(field(held, "of"), 0);
      const met = wholeAt(field(held, "met"), 0);
      const low = shareAt(field(held, "low"), 0);
      if (met > of) throw new Fault(held.at);
      return [ability, { met, of, low, high: shareAt(field(held, "high"), low) }];
    }),
  );
const shareAt = ({ value, at }: Spot, least: number): number => {
  if (typeof value !== "number" || !(value >= least && value <= 1)) throw new Fault(at);
  return value;
};

const NOT_RATED: { readonly [N in NotRated]: true } = {
  no_mark: true,
  partial: true,
  short_set: true,
  unfinished: true,
  other_model: true,
  other_items: true,
  after_investigating: true,
};

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
const partAt = (spot: Spot): PartResult => {
  const verdict = wordAt(field(spot, "verdict"), [
    "passes",
    "passes_with_limits",
    "not_suitable",
    "not_rated",
    "not_tested",
  ]);
  const tested = nullOr(field(spot, "tested"), (held) => ({
    version: textAt(field(held, "version"), ID_MAX),
    marks: textAt(field(held, "marks"), ID_MAX),
    day: dayAt(field(held, "day")),
  }));
  if ((verdict === "not_tested") !== (tested === null)) throw new Fault(field(spot, "tested").at);
  return {
    verdict,
    // A limit nobody here could name would leave a member untold of it.
    limits: itemsAt(field(spot, "limits")).map((limit) => wordAt(limit, ABILITIES)),
    below: itemsAt(field(spot, "below")).flatMap((held) => ABILITIES.find((one) => one === textAt(held)) ?? []),
    because: nullOr(
      field(spot, "because"),
      (held) => (Object.keys(NOT_RATED) as NotRated[]).find((one) => one === textAt(held)) ?? null,
    ),
    figures: figuresAt(field(spot, "figures")),
    matters: figuresAt(field(spot, "matters")),
    tested,
  };
};

const typicalAt = (spot: Spot): C.TypicalUse => ({
  calls: spanAt(field(spot, "calls")),
  tokens: spanAt(field(spot, "tokens")),
  money: nullOr(field(spot, "money"), (held) => {
    const span = { low: moneyAt(field(held, "low")), high: moneyAt(field(held, "high")) };
    if (span.low.currency !== span.high.currency) throw new Fault(held.at);
    return span;
  }),
  over: wholeAt(field(spot, "over"), 0),
});

/** A name that by itself moves from one version to the next, taken so where its provider is not known to say. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
const MOVING = /(^|[-_:@./])(latest|default|stable)$/i;

/** The settings an adapter is handed, `search` among them. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
function settingsAt(spot: Spot): C.AdapterSettings {
  const settings = plainJson(objectAt(spot));
  if (!isObject(settings)) throw new Fault(spot.at);
  const search = factAt(field(spot, "search"), (held) => wordAt(held, OWN_SEARCHES));
  return { ...(settings as { readonly [setting: string]: JsonValue }), search };
}
const OWN_SEARCHES: readonly C.OwnSearchGiven[] = ["none", "results_given", "results_not_given"];

/** How an AI is asked, its ways as the list names them, known to this release or not. */
type AskedAs = Omit<C.AskedBy, "ways"> & { readonly ways: readonly string[] };
/** An AI as the list has it, before its ways are held to those of its plans. */
type AiAsRead = Omit<C.ListedAi, "plans"> & {
  readonly plans: readonly (Omit<C.ListedAi["plans"][number], "asked"> & { readonly asked: readonly AskedAs[] })[];
};

/** How an AI is asked by each way of a plan, each way once. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
function askedAt(spot: Spot): readonly AskedAs[] {
  const asked = itemsAt(spot).map((one) => {
    const adapter = field(one, "adapter");
    const ways = itemsAt(field(one, "ways")).map((way) => textAt(way, ID_MAX));
    if (ways.length === 0) throw new Fault(field(one, "ways").at);
    return {
      ways,
      adapter: {
        name: textAt(field(adapter, "name"), ID_MAX),
        atLeast: wholeAt(field(adapter, "atLeast"), 0),
        settings: settingsAt(field(adapter, "settings")),
      },
    };
  });
  if (asked.length === 0 || repeated(asked.flatMap(({ ways }) => ways))) throw new Fault(spot.at);
  return asked;
}

/** Holds an AI's plans to asking it alike wherever they do so through one adapter, since what tests found stands by the
 *  adapter's name. Whether the AI searches by itself may differ: no test has it search. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
function holdAlike(plans: AiAsRead["plans"], at: string): void {
  const alike = new Map<string, string>();
  for (const [index, { asked }] of plans.entries())
    for (const { adapter } of asked) {
      const { search: _, ...settings } = adapter.settings;
      const how = canonicalJson({ atLeast: adapter.atLeast, settings });
      if ((alike.get(adapter.name) ?? how) !== how) throw new Fault(`${at}[${index}].asked`);
      alike.set(adapter.name, how);
    }
}

/** The ways of how an AI is asked that this release knows. One it does not is passed over once its AI is held to its
 *  plans: the plan that has it is left out for it. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
const byKnownWays = (ai: AiAsRead): C.ListedAi => ({
  ...ai,
  plans: ai.plans.map((plan) => ({
    ...plan,
    asked: plan.asked
      .map((one) => ({ ...one, ways: one.ways.flatMap((way) => WAYS.find((known) => known === way) ?? []) }))
      .filter(({ ways }) => ways.length > 0),
  })),
});

const formAt = (spot: Spot): C.ListedForm => ({
  adapter: textAt(field(spot, "adapter"), ID_MAX),
  parts: byName(PARTS, (part) => partAt(field(field(spot, "parts"), part))),
  typical: byName(PARTS, (part) => nullOr(field(field(spot, "typical"), part), typicalAt)),
});

function aiAt(spot: Spot): AiAsRead {
  const model = textAt(field(spot, "model"), ID_MAX);
  const moves = factAt(field(spot, "moves"), flagAt);
  if (moves.known ? moves.value : MOVING.test(model)) throw new Fault(field(spot, "model").at);
  const plans = itemsAt(field(spot, "plans")).map((held) => ({
    plan: idAt<C.AiPlanId>(field(held, "plan")),
    asked: askedAt(field(held, "asked")),
    prices: factAt(field(held, "prices"), pricesAt),
    checks: byName(CHECKS, (check) => checkAt(field(field(held, "checks"), check))),
  }));
  if (plans.length === 0) throw new Fault(field(spot, "plans").at);
  holdAlike(plans, field(spot, "plans").at);
  const forms = itemsAt(field(spot, "forms")).map(formAt);
  const found = forms.map(({ adapter }) => adapter);
  const isEachFound = plans.every(({ asked }) => asked.every(({ adapter }) => found.includes(adapter.name)));
  if (repeated(found) || !isEachFound) throw new Fault(field(spot, "forms").at);
  return {
    ai: idAt(field(spot, "ai")),
    name: textAt(field(spot, "name"), ID_MAX),
    provider: idAt(field(spot, "provider")),
    host: idAt(field(spot, "host")),
    developer: {
      name: textAt(field(field(spot, "developer"), "name"), ID_MAX),
      place: factAt(field(field(spot, "developer"), "place"), textAt),
    },
    model,
    moves,
    answersAs: itemsAt(field(spot, "answersAs")).map((name) => textAt(name, ID_MAX)),
    plans,
    endsOn: factAt(field(spot, "endsOn"), dayAt),
    forms,
    standing: standingAt(field(spot, "standing")),
  };
}

const resultAt = (spot: Spot): C.SharedResult => ({
  ai: nullOr(field(spot, "ai"), (held) => idAt<C.AiId>(held)),
  name: textAt(field(spot, "name"), ID_MAX),
  adapter: textAt(field(spot, "adapter"), ID_MAX),
  parts: byName(PARTS, (part) => partAt(field(field(spot, "parts"), part))),
  jobs: itemsAt(field(spot, "jobs")).map((job) => ({
    job: textAt(field(job, "job"), ID_MAX),
    seconds: spanAt(field(job, "seconds")),
    typical: typicalAt(field(job, "typical")),
  })),
  tests: itemsAt(field(spot, "tests")).map((test) => ({
    by: nullOr(field(test, "by"), (held) => textAt(held, ID_MAX)),
    // A list made before names were checked doesn't say.
    nameUnchecked:
      isObject(test.value) && test.value.nameUnchecked !== undefined && flagAt(field(test, "nameUnchecked")),
    day: dayAt(field(test, "day")),
    grade: textAt(field(test, "grade"), ID_MAX),
  })),
});

/** The name of an entry left out, where it reads: an AI's, or a plan's in one language. */
function nameOf(value: unknown): string | null {
  const name = isObject(value) ? value.name : null;
  const held = isObject(name) ? (name.en ?? Object.values(name)[0]) : name;
  return typeof held === "string" && held.trim() !== "" ? held.slice(0, ADDRESS_MAX) : null;
}

/** Reads each entry, leaving out one that holds a word this release does not know and handing it to `leave`. */
function known<T>(spot: Spot, read: (entry: Spot) => T, leave: (entry: Spot, at: string) => void): readonly T[] {
  const held: T[] = [];
  for (const entry of itemsAt(spot)) {
    try {
      held.push(read(entry));
    } catch (fault) {
      if (!(fault instanceof Fault) || !fault.isNews) throw fault;
      leave(entry, fault.at);
    }
  }
  return held;
}

const repeated = (ids: readonly string[]): boolean => new Set(ids).size !== ids.length;

function read(value: unknown): C.AiList {
  const top: Spot = { value, at: "" };
  const unread: C.UnreadEntry[] = [];
  const leaveAs = (of: "plan" | "ai") => (entry: Spot, at: string) =>
    unread.push({ of, id: idAt(field(entry, of)), name: nameOf(entry.value), at });
  const providers = itemsAt(field(top, "providers")).map((held) => ({
    provider: idAt<C.AiProviderId>(field(held, "provider")),
    name: wordsAt(field(held, "name")),
    page: pageAt(field(held, "page")),
  }));
  const plans = known(field(top, "plans"), planAt, leaveAs("plan"));
  const ais = known(field(top, "ais"), aiAt, leaveAs("ai"));
  const left = (of: "plan" | "ai") => unread.filter((entry) => entry.of === of).map((entry) => entry.id);

  const providerIds = providers.map((held) => String(held.provider));
  const planIds = [...plans.map((held) => String(held.plan)), ...left("plan")];
  if (repeated(providerIds)) throw new Fault("providers");
  if (repeated(planIds)) throw new Fault("plans");
  if (repeated([...ais.map((held) => String(held.ai)), ...left("ai")])) throw new Fault("ais");
  for (const held of plans) if (!providerIds.includes(held.provider)) throw new Fault(`plans.${held.plan}.provider`);
  for (const held of ais) {
    if (!providerIds.includes(held.provider)) throw new Fault(`ais.${held.ai}.provider`);
    if (!providerIds.includes(held.host)) throw new Fault(`ais.${held.ai}.host`);
    if (!held.plans.every((one) => planIds.includes(one.plan)) || repeated(held.plans.map((one) => one.plan)))
      throw new Fault(`ais.${held.ai}.plans`);
    for (const { plan, asked } of held.plans) {
      const ways = plans.find((one) => one.plan === plan)?.ways;
      const said = asked.flatMap((one) => one.ways);
      if (ways !== undefined && (said.length !== ways.length || !ways.every((way) => said.includes(way))))
        throw new Fault(`ais.${held.ai}.plans.${plan}.asked`);
    }
  }
  return {
    format: FORMAT,
    number: wholeAt(field(top, "number"), 1),
    issued: instantAt(field(top, "issued")),
    providers,
    plans,
    ais: ais.map(byKnownWays),
    // A result this release cannot read is another team's word on an AI, which nothing here rests on.
    results: known(field(top, "results"), resultAt, () => undefined),
    unread,
  };
}

// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export function readAiList(
  text: string,
): Outcome<C.AiList, C.ListMalformed | C.ListFormatUnknown, { readonly at?: string }> {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return refuse("list_malformed", {});
  }
  const format = isObject(value) ? value.format : undefined;
  if (typeof format === "string" && format !== FORMAT && /^civicsmith-ai-list\/\d+$/.test(format))
    return refuse("list_format_unknown", {});
  if (format !== FORMAT) return refuse("list_malformed", { at: "format" });
  try {
    return accept(read(value));
  } catch (fault) {
    if (fault instanceof Fault) return refuse("list_malformed", { at: fault.at });
    throw fault;
  }
}
