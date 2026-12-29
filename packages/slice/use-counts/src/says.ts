// What Civicsmith says of a count, whole: the one place where one is worded; and what it calls the columns of a table.
import type { EventKind } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";

// As `slice/case-facts` has it, whose words stand in one case with these. Every mark that is drawn as a double quotation mark or can be taken for one; the single ones, of which two together
// are drawn as a double; and what may stand between two unseen. They are listed and not asked of the runtime by property,
// since they shape signed words. A blank and a line break are no such thing: two single marks with one between are two.
const DOUBLE = '"“”„‟«»＂″‴‶‷⁗ʺˮ˝˵˶״〃❝❞❠〝〞〟⹂🙶🙷🙸';
const SINGLE = "'‘’‚‛‹›′‵ʹʻʼʽʾʿˈˊˋ˴\u{374}\u{384}՚՝׳ߴߵ\u{1fbd}\u{1fbf}\u{1fef}\u{1ffd}\u{1ffe}Ꞌꞌ❛❜❟❮❯＇｀`´";
const BETWEEN = `[${[
  "\\u{0}-\\u{8}\\u{e}-\\u{1f}\\u{7f}-\\u{84}\\u{86}-\\u{9f}\\u{ad}\\u{34f}\\u{61c}\\u{17b4}\\u{17b5}\\u{180b}-\\u{180f}",
  "\\u{200b}-\\u{200f}\\u{202a}-\\u{202e}\\u{2060}-\\u{206f}\\u{fe00}-\\u{fe0f}\\u{feff}\\u{fff0}-\\u{fffb}",
  "\\u{1bca0}-\\u{1bca3}\\u{1d173}-\\u{1d17a}\\u{e0000}-\\u{e0fff}",
].join("")}]*`;
const MORE = `(?:${BETWEEN}[${DOUBLE}${SINGLE}])`;
const QUOTATION = new RegExp(`[${DOUBLE}]${MORE}*|[${SINGLE}]${MORE}+`, "gu");

/** Words of somebody else's, in quotation marks that nothing in them can end. */
const quoted = (words: string): string =>
  `“${words
    .replace(QUOTATION, "'")
    .replace(/[\s\u0085]+/gu, " ")
    .trim()}”`;

const MONTHS = "January February March April May June July August September October November December".split(" ");
function dayWords(day: string, withYear = true): string {
  const [year = "", month = "", date = ""] = day.split("-");
  return `${Number(date)} ${MONTHS[Number(month) - 1]}${withYear ? ` ${year}` : ""}`;
}
const daysWords = (from: string, to: string): string =>
  from === to
    ? `on ${dayWords(from)}`
    : `from ${dayWords(from, from.slice(0, 4) !== to.slice(0, 4))} to ${dayWords(to)}`;

/** What one act of a kind is called, and several. */
const KINDS: Readonly<Record<EventKind, readonly [one: string, several: string]>> = Object.freeze({
  meeting: ["meeting", "meetings"],
  vote: ["vote", "votes"],
  adoption: ["adoption", "adoptions"],
  enactment: ["enactment", "enactments"],
  signing: ["signing", "signings"],
  award: ["award", "awards"],
  payment: ["payment", "payments"],
  transfer: ["transfer", "transfers"],
  filing: ["filing", "filings"],
  order: ["order", "orders"],
  hearing: ["hearing", "hearings"],
  issuance: ["issuance", "issuances"],
  publication: ["publication", "publications"],
  statement: ["statement", "statements"],
  communication: ["communication", "communications"],
  appointment: ["appointment", "appointments"],
  departure: ["departure from office", "departures from office"],
  inspection: ["inspection", "inspections"],
  discretion: ["use of discretion", "uses of discretion"],
  waiver: ["waiver", "waivers"],
  assessment: ["assessment", "assessments"],
  renewal: ["renewal", "renewals"],
  termination: ["termination", "terminations"],
  expiry: ["expiry", "expiries"],
  other: ["act", "acts"],
});

const COLUMNS: ReadonlyMap<string, string> = new Map([
  ["act", "kind of act"],
  ["provision", "provision"],
  ["decider", "who decided"],
  ["subject", "whom it concerned"],
  ["subject_class", "class of whom it concerned"],
  ["relationship", "relationship between whom it concerned and who decided"],
  ["month", "month"],
  ["year", "year"],
]);
export const columnCalled: typeof C.columnCalled = (column) => COLUMNS.get(column) ?? null;

type Stated = Parameters<typeof C.useSays>[0];
type Limit = C.UseLimit;
const within = ({ side, including, figure }: Limit): string =>
  side === "from"
    ? including
      ? `${quoted(figure)} or more`
      : `more than ${quoted(figure)}`
    : including
      ? `${quoted(figure)} or less`
      : `less than ${quoted(figure)}`;
const beyond = (limit: Limit): string =>
  within({ ...limit, side: limit.side === "from" ? "up_to" : "from", including: !limit.including });

const sum = ({ followed, notFollowed, askedNothing, notTold }: C.Tally): number =>
  followed + notFollowed + askedNothing + notTold;

/** Which acts were counted: how many, of what kind, of which days, and within which limits of the policy's own. */
function counted({ counted: { all }, over }: Stated): readonly (string | null)[] {
  const count = sum(all);
  const [one, several] = KINDS[over.kind];
  const { limits } = over;
  return [
    `Counted ${count === 1 ? `is 1 ${one}` : `are ${count} ${several}`} ${daysWords(over.from, over.to)} in which the team's record names this office.`,
    limits.length === 0 ? null : `As the policy has it, only those of ${limits.map(within).join(" and ")} are.`,
  ];
}

/** How they came out, on the part that the list asks about, and what it doesn't. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
function cameOut({ counted: { all }, part }: Stated): readonly (string | null)[] {
  const { followed, notFollowed, askedNothing, notTold } = all;
  const on = part === null ? "The" : `On ${part.speaksOf}, the`;
  return [
    `${on} policy was followed in ${followed}${sum(all) === 1 ? "" : " of them"} and not followed in ${notFollowed}.`,
    askedNothing === 0 ? null : `${part === null ? "It" : "On that it"} asked nothing of ${askedNothing}.`,
    notTold === 0 ? null : `Of ${notTold} it can't be told whether it was followed${part === null ? "" : " on that"}.`,
    part === null ? "This speaks of all that the policy asks." : `Not looked at: ${part.notLookedAt.join("; ")}.`,
  ];
}

function stood({ from, to }: C.UseOver["stood"]): string {
  const version = "This version of the policy stood";
  if (from !== null && to !== null) return `${version} ${daysWords(from, to)}.`;
  if (from !== null) return `${version} from ${dayWords(from)}; its last day isn't known.`;
  if (to !== null) return `${version} up to ${dayWords(to)}; its first day isn't known.`;
  return "On which days this version of the policy stood isn't known.";
}

/** What the count leaves out. */
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
function leftOut({ over }: Stated): readonly (string | null)[] {
  const { otherDays, undated, outside, limits } = over;
  const [one, several] = KINDS[over.kind];
  return [
    stood(over.stood),
    otherDays === 0
      ? null
      : `Of its other days the record holds ${otherDays} more such ${otherDays === 1 ? one : several}.`,
    undated === 0
      ? null
      : `Of ${undated} more the day isn't known, so ${undated === 1 ? "it isn't" : "they aren't"} counted.`,
    outside === 0
      ? null
      : `${outside} more in that time ${outside === 1 ? "isn't" : "aren't"} counted, since the amount is ${limits.map(beyond).join(" or ")}.`,
    "There may be others that this count doesn't have.",
  ];
}

const NONE = { not_stated: "none stated", not_told: "can't be told" } as const;
const valueWords = (is: C.SharedValue): string => ("value" in is ? quoted(is.value) : NONE[is.none]);
const tallyWords = ({ followed, notFollowed, askedNothing, notTold }: C.Tally): string =>
  [
    `followed in ${followed}`,
    `not followed in ${notFollowed}`,
    askedNothing === 0 ? null : `asked nothing of ${askedNothing}`,
    notTold === 0 ? null : `can't be told of ${notTold}`,
  ]
    .filter((one) => one !== null)
    .join(", ");
const editionWords = ({ in: { case: of, edition } }: C.ToldBefore): string => `edition ${edition} of ${of}`;

function whyNot(
  why: Extract<C.SharedCounted, { readonly notGiven: unknown }>["notGiven"],
  before: readonly C.ToldBefore[],
) {
  if (why === "tells_of_one") return "they could tell of a person";
  if (why === "another_told") return "beside those by another such column they could tell of a person";
  return `by themselves or side by side with those in ${before.map(editionWords).join(" and ")}, they could tell of a person`;
}
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
function columnSaid(shared: C.SharedCounted, part: Stated["part"]): readonly string[] {
  const { called, before } = shared;
  const by = `${part === null ? "By" : "On that, by"} ${quoted(called)}`;
  const wrong = before.flatMap((one) =>
    "wrong" in one && one.wrong ? [`The numbers of people in ${editionWords(one)} are wrong.`] : [],
  );
  if ("notGiven" in shared) return [...wrong, `${by} no numbers are given: ${whyNot(shared.notGiven, before)}.`];
  const { groups, joined, personUnknown } = shared;
  const values = groups.map(({ is, of }) => `${valueWords(is)}: ${tallyWords(of)}`);
  if (joined !== null) {
    const names = joined.values.map(
      (one) => `${valueWords(one.is)}${one.fewerThanTen ? " (fewer than ten people)" : ""}`,
    );
    values.push(`told together, ${names.join(", ")}: ${tallyWords(joined.of)}`);
  }
  const many = personUnknown === null ? 0 : sum(personUnknown);
  const unknown =
    personUnknown === null
      ? []
      : [
          `${part === null ? "Of" : "On that, of"} ${many} it isn't known who the person is, so ${many === 1 ? "it is" : "they are"} in none of these: ${tallyWords(personUnknown)}.`,
        ];
  const same = before.flatMap((one) => ("same" in one ? [`The same numbers stand in ${editionWords(one)}.`] : []));
  return [...wrong, `${by}: ${values.length === 0 ? "none" : values.join("; ")}.`, ...unknown, ...same];
}

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:98nbyw — A body found noncompliant with its own policy has not thereby acted unlawfully
// canon:y30j5f — Repeated reasons are a measured quantity, never called boilerplate, and no result says why a pattern exists
export const useSays: typeof C.useSays = (stated) => {
  const said = [
    `The policy: ${quoted(stated.policy.title)}, ${quoted(stated.policy.citedAs)}. The office: ${quoted(stated.office)}.`,
    ...counted(stated),
    ...cameOut(stated),
    ...leftOut(stated),
    ...stated.counted.shared.flatMap((one) => columnSaid(one, stated.part)),
  ];
  return [...new Set(said.filter((one) => one !== null))].join(" ");
};
