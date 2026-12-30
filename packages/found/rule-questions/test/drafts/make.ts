// What the drafts share: short ways to write the parts of a list; and the questions that several of them ask alike, each
// under the number it has in docs/engineering/slices/port/owed/rule-lists.md.
import type * as rq from "../../contract.ts";
import { LEGISLATIVE_BODY, LOCAL_AGENCY, SUSPENSION } from "./texts.ts";

type Question = rq.RuleQuestion;
type Absence = rq.AbsenceFrom;
type Sample = Question["samples"][number];

/** The profile whose calendar and language the lists are read by: California has none of its own. */
export const PLACE = "oakland-alameda";
const CODES = "https://downloads.leginfo.legislature.ca.gov/";
export const READ_2027 = `2026-12-27 ${CODES}pubinfo_2027.zip`;
export const READ_2026 = `2026-12-27 ${CODES}pubinfo_2025.zip`;
/** Whoever wrote it is never one of its readers, and no person has read it: so `readings` is empty, and `readList`
 *  refuses the list (`reading_missing`), which nothing but a person's and a lawyer's reading can mend. */
export const NOT_YET_READ = {
  form: "civicsmith-rule-list/1",
  version: 1,
  place: PLACE,
  writtenBy: "AI sessions for Civicsmith, 27 December 2026",
  readings: [],
  corrects: null,
} as const;

// ---- laws, and what was made of each stretch of them ----

export const rule = (words: string): rq.Quoted => ({ of: "rule", words });
export const law = (key: string, words: string): rq.Quoted => ({ of: { law: key }, words });
export const lawText = (
  citation: string,
  title: string,
  text: string,
  from: string | null,
  over: Partial<rq.LawText> = {},
): rq.LawText => ({ citation, title, text, printings: [], stood: { from, to: null }, basis: READ_2027, ...over });

type Made =
  | { readonly by: readonly string[] }
  | { readonly judgment: string }
  /** Why a stretch asks nothing. */
  | { readonly nothing: string }
  /** What other duty it is, which the list doesn't look at. */
  | { readonly other: string };
/** The stretches of a law's text, each given by the words it begins with. */
export function parts(
  of: rq.Quoted["of"],
  text: string,
  stretches: readonly (readonly [begins: string, made: Made])[],
): rq.TextPart[] {
  let at = 0;
  const starts = stretches.map(([begins], i) => {
    const start = i === 0 ? 0 : text.indexOf(begins, at);
    if (start < at || !text.startsWith(begins, start)) throw new Error(`no stretch begins so: ${begins}`);
    at = start + 1;
    return start;
  });
  return stretches.map(([, made], i) => {
    const part = { of, words: text.slice(starts[i], starts[i + 1]) };
    if ("by" in made) return { ...part, is: "asked", by: made.by };
    if ("judgment" in made) return { ...part, is: "judgment", by: made.judgment };
    return "other" in made
      ? { ...part, is: "not_looked_at", why: made.other }
      : { ...part, is: "asks_nothing", why: made.nothing };
  });
}

// ---- turns ----

export const is = (question: string): rq.Turn => ({ question });
export const not = (turn: rq.Turn): rq.Turn => ({ not: turn });
export const all = (...turns: rq.Turn[]): rq.Turn => ({ all: turns });
export const any = (...turns: rq.Turn[]): rq.Turn => ({ any: turns });

// ---- documents and questions ----

const plain = (document: string, calls: string, holds: readonly string[] = [], fromBody = false): rq.Settling => ({
  document,
  calls,
  holds,
  fromBody,
});
/** A kind of document. Each answers by itself, on several acts, and gives the day itself, unless it says otherwise. */
export const paper = (
  of: rq.Settling,
  over: Partial<Pick<rq.SettlingInTurn, "alone" | "ofOneAct" | "gives">> = {},
): rq.SettlingInTurn => ({ ...of, alone: true, ofOneAct: false, gives: "day", ...over });
export { plain };

export const yes = (words: string): Sample => ({ words, reads: "yes" });
export const no = (words: string): Sample => ({ words, reads: "no" });
export const nothing = (words: string): Sample => ({ words, reads: null });

/** A question that a document answers. `says` are its sentences for yes, no and not known. */
export const asked = (
  question: string,
  asks: string,
  quotes: readonly rq.Quoted[],
  takes: rq.Takes,
  settledBy: readonly rq.SettlingInTurn[],
  [yesSays, noSays, notKnown]: readonly [string, string, string],
  samples: readonly Sample[],
  several: Question["several"] = "each",
): Question => ({
  question,
  asks,
  quotes,
  takes,
  settledBy,
  several,
  says: { yes: yesSays, no: noSays, notKnown },
  samples,
});
const unanswered = (
  question: string,
  asks: string,
  quotes: readonly rq.Quoted[],
  takes: rq.Takes,
  says: string,
): Question => asked(question, asks, quotes, takes, [], [says, says, says], []);
/** What the draft leaves unsettled, or what the form can't ask: an outcome that turns on it is never stated. */
export const open = (
  question: string,
  asks: string,
  quotes: readonly rq.Quoted[],
  because: "readings" | "form",
  ways: readonly string[],
  says: string,
): Question => unanswered(question, asks, quotes, { kind: "open", because, ways }, says);
export const judgment = (
  question: string,
  asks: string,
  quotes: readonly rq.Quoted[],
  says: string,
  beside: readonly string[] = [],
  span: { readonly from: string; readonly to: string } | null = null,
): Question => unanswered(question, asks, quotes, { kind: "judgment", beside, span }, says);

/** A thing done: its words, those that undo it, and what more is given. */
export const done = (
  words: readonly string[],
  over: Partial<Omit<Extract<rq.Takes, { kind: "done" }>, "kind" | "words">> = {},
): rq.Takes => ({ kind: "done", words, undoneBy: [], once: false, test: null, absence: null, ...over });
export const named = (yesNames: readonly string[], noNames: readonly string[] = []): rq.Takes => ({
  kind: "named",
  yes: yesNames,
  no: noNames,
});

// ---- days ----

export const ACT: rq.DayPlain = { the: "act" };
export const dayOf = (question: string): rq.DayPlain => ({ the: "question", question });
export const back = (count: number, unit: "days" | "months" | "years", of: rq.DayPlain = ACT): rq.DayFrom => ({
  the: "before",
  count,
  unit,
  of,
});
const OFFICE_CLOSED = [
  {
    bodies: ["city"],
    closures: "city",
    citation: "Cal. Code Civ. Proc. §§ 12a(a), 12b",
    status: "researched",
    basis: READ_2027,
  },
];
/** So many days after another, the first not counted (Code Civ. Proc. § 12); where the last is a holiday or a day on
 *  which the office itself is closed, tried as it stands and moved to the next open day (T of the drafts). */
export const daysAfter = (
  amount: number,
  from: rq.DayPlain,
  citation: string,
  over: Readonly<Record<string, never>> | Readonly<Record<string, unknown>> = {},
): rq.DayFrom[] =>
  [false, true].map((roll) => ({
    the: "deadline",
    from,
    rule: {
      rule: `draft_${amount}_days`,
      label: `${amount} days`,
      units: "days",
      amount,
      count: "calendar",
      direction: "forward",
      starts: "received",
      roll,
      closures: "judicial",
      ...(roll ? { office_closures: OFFICE_CLOSED } : {}),
      computation: "ccp_12",
      citation,
      status: "researched",
      basis: READ_2027,
      ...(over as object),
    },
  }));
export const either = (...of: rq.DayFrom[]): rq.DayFrom => ({ the: "either", of });

// ---- absence ----

/** A record that is one file, held whole from the first day to the last. */
export const oneFile = (
  file: rq.Settling,
  over: Pick<Absence, "from" | "terms" | "samples"> & Partial<Absence>,
): Absence => ({
  record: file.document,
  calls: file.calls,
  listed: null,
  yearly: false,
  each: file,
  elsewise: [],
  keeper: null,
  ...over,
});
/** A body's approved minutes of every meeting on its own calendar. Nothing says that a calendar for a year holds each
 *  meeting of it, one called at short notice too, so it isn't taken for the whole year. */
export const everyMeeting = (
  minutes: rq.Settling,
  over: Pick<Absence, "from" | "terms" | "samples"> & Partial<Absence>,
): Absence => ({
  record: "minutes_of_every_meeting",
  calls: "the approved minutes of every meeting on the body's own calendar",
  listed: plain("calendar_of_meetings", "the body's own calendar of meetings", [], true),
  yearly: false,
  each: minutes,
  elsewise: [],
  keeper: null,
  ...over,
});
/** The list's own words for what no document of the act names, with a sentence of such a record. */
export const ownWords = (
  term: string,
  calls: string,
  words: readonly string[],
  sample: string,
  as: string,
): Pick<Absence, "terms" | "samples"> => ({
  terms: [{ term, calls, words }],
  samples: [{ term, words: sample, as }],
});

// ---- the papers that several lists name ----

export const FOUNDING = plain(
  "founding_law",
  "the charter, statute, ordinance or resolution that created the body or the office",
);
export const MINUTES = plain("approved_minutes", "the body's approved minutes", ["minutes"]);
export const CLERKS_ANSWER = plain("clerks_answer", "the clerk's written answer", [], true);

// ---- S1: suspended by the Governor? ----

const EMERGENCY_ACT = "emergency_services_act";
const ORDERS = plain(
  "governors_orders",
  "the Governor's published proclamations and executive orders in force that day",
);
/** What S1 brings to a list: the law, its question, the exception, the parts of its law, and an example's reading.
 *  `section` is the rule's own; `also` what else an order could call it by; `due` the day the act was due. */
export function suspension(section: string, code: string, also: readonly string[], due: rq.DayFrom) {
  const its = `section ${section} of the ${code}`;
  const words = [`${its} is suspended`, `${its} is hereby suspended`, `${code} section ${section} is suspended`];
  return {
    law: { law: EMERGENCY_ACT, ...lawText("Cal. Gov. Code § 8571", "Suspension of statutes", SUSPENSION, null) },
    question: asked(
      "suspended",
      "Did an order of the Governor suspend this section, for this body, on the day the act was due?",
      [
        law(
          EMERGENCY_ACT,
          "the Governor may suspend any regulatory statute, or statute prescribing the procedure for conduct of state business",
        ),
      ],
      done(words, {
        undoneBy: [`the suspension of ${its} is terminated`, `the suspension of ${its} is rescinded`],
        test: { stands: "on_or_before", than: due },
        absence: oneFile(ORDERS, {
          // An order can stay in force for years: the Governor's of March 2020 did until 2023.
          from: back(10, "years"),
          ...ownWords(
            "the_section",
            "the section, or the law it is part of",
            [section, ...also],
            `S. ${section}`,
            section,
          ),
        }),
      }),
      [paper(plain("governors_order", "the Governor's signed order"))],
      [
        "An order of the Governor suspended the section on {{day}}.",
        "{{record}} hold none that names the section.",
        "Whether an order of the Governor suspended the section is not known.",
      ],
      [
        yes(`On 4 March 2026 ${its} is suspended.`),
        // Suspended in part, or on conditions: it can't be told.
        nothing(`${its} is suspended to the extent that it requires a physical location.`),
      ],
      "last",
    ),
    excepted: {
      exception: "suspended_by_the_governor",
      quotes: [law(EMERGENCY_ACT, "the Governor may suspend any regulatory statute")],
      when: is("suspended"),
      by: EMERGENCY_ACT,
    },
    parts: parts({ law: EMERGENCY_ACT }, SUSPENSION, [
      ["During a state of war", { by: ["suspended", "suspended_by_the_governor"] }],
    ]),
  };
}

// ---- 1.1, 2.1: a legislative body of a local agency ----

const BODY = "legislative_body_defined";
const AGENCY = "local_agency_defined";
export const legislativeBody = {
  laws: [
    { law: BODY, ...lawText("Cal. Gov. Code § 54952", "“Legislative body”", LEGISLATIVE_BODY, "2003-01-01") },
    { law: AGENCY, ...lawText("Cal. Gov. Code § 54951", "“Local agency”", LOCAL_AGENCY, null) },
  ],
  question: asked(
    "legislative_body",
    "Is it a legislative body of a local agency?",
    [
      law(BODY, "The governing body of a local agency or any other local body created by state or federal statute."),
      law(BODY, "created by charter, ordinance, resolution, or formal action of a legislative body"),
      law(
        BODY,
        "advisory committees, composed solely of the members of the legislative body that are less than a quorum",
      ),
      law(AGENCY, "city, whether general law or chartered"),
    ],
    named(
      [
        "governing body of the city",
        "governing body of the county",
        "governing body of the district",
        "legislative body of the city",
        // A committee so created may be one of less than a quorum of the council, which is none: so it isn't among these.
        ...["commission", "board"].flatMap((body) => [
          `the ${body} is created by this ordinance`,
          `the ${body} is hereby created by ordinance`,
          `the ${body} is created by resolution of the city council`,
        ]),
      ],
      // The section leaves out only such a committee that is no standing one, so the paper must say all of it.
      [
        "advisory committee of less than a quorum of the city council, with no continuing subject and no fixed meetings",
      ],
    ),
    [paper(FOUNDING)],
    [
      "It is a legislative body of a local agency: “{{value}}”.",
      "It is no legislative body of a local agency: “{{value}}”.",
      "Whether it is a legislative body of a local agency is not known.",
    ],
    [
      yes("The council is the governing body of the city."),
      yes("The commission is hereby created by ordinance."),
      nothing("The corporation is governed by a board of nine."),
      nothing("The committee is created by resolution of the city council."),
    ],
  ),
  parts: [
    ...parts({ law: BODY }, LEGISLATIVE_BODY, [
      ["As used", { by: ["legislative_body"] }],
      [
        "(c) (1)",
        {
          nothing:
            "It adds the boards of certain private bodies. Whether one is such a body no question asks, so that the answer stays not known.",
        },
      ],
      ["(d) The lessee", { nothing: "It adds the lessee of certain hospitals, of which the answer stays not known." }],
    ]),
    ...parts({ law: AGENCY }, LOCAL_AGENCY, [["As used", { by: ["legislative_body"] }]]),
  ],
};

// ---- 1.5 to 1.8, 2.6 to 2.8, 8.6: posting ----

const POSTING_FILE = plain("posting_file", "the clerk's posting file for that meeting", [], true);
const SITE_LOG = plain("site_log", "the website's own log of every version put up for that meeting", [], true);
/** What a clerk's letter says of it. A letter that names the day it was posted isn't read, since on the last day itself
 *  the hour decides, and this form knows none. */
const neverPosted = (what: string, hours: number) => [
  `the ${what} was not posted`,
  `the ${what} was never posted`,
  `the ${what} was not posted ${hours} hours before the meeting`,
  `the ${what} was posted less than ${hours} hours before the meeting`,
];

/** When it was put up at a place. It can be put up anew, so a late posting alone never shows that there was none before
 *  (rule: what a list's second reader looks for): that takes the clerk's file or answer. */
export const posted = (
  question: string,
  asks: string,
  quotes: readonly rq.Quoted[],
  what: "agenda" | "notice",
  hours: number,
  than: rq.DayFrom,
  from: rq.DayFrom,
): Question =>
  asked(
    question,
    asks,
    quotes,
    done(["posted"], {
      test: { stands: "before", than },
      absence: oneFile(POSTING_FILE, {
        from,
        elsewise: ["not posted"],
        keeper: { by: CLERKS_ANSWER, words: neverPosted(what, hours) },
        ...ownWords("posting", "a posting", ["posting", "posted", what], `${what} posted 9 January 2026`, "posted"),
      }),
    }),
    [
      paper(plain("posting_declaration", "the clerk's or designee's signed declaration of posting", ["declare"])),
      paper(plain("posting_note", `the dated note of posting printed on the ${what}`)),
      paper(plain("posting_photograph", `a dated photograph of the ${what} at the place`), { gives: "by_then" }),
    ],
    [
      `The ${what} was posted before {{than}}.`,
      `The record shows no posting of the ${what} before {{than}}.`,
      `When the ${what} was posted at a physical place is not known.`,
    ],
    [
      yes(`The ${what} was posted on 9 January 2026 at 4:00 p.m.`),
      nothing(`The ${what} will be posted on the outdoor board.`),
    ],
  );

/** Never a no: the text asks for one place that is open, so that one is closed doesn't show that there was no other. */
export const placeOpen = (quotes: readonly rq.Quoted[]): Question =>
  asked(
    "place_open",
    "Is that place open to the public, and at what hours?",
    quotes,
    named([
      "the place of posting is open to the public day and night",
      "the place of posting is open to the public at all hours",
    ]),
    [
      paper(plain("posting_declaration", "the clerk's or designee's signed declaration of posting", ["declare"])),
      paper(plain("place_description", "the agency's own description of the place", [], true)),
    ],
    [
      "The place where it was posted is open to the public at all hours.",
      "The place where it was posted is not open to the public at all hours.",
      "Whether the place where it was posted is open to the public at all hours is not known.",
    ],
    [
      yes("The place of posting is open to the public day and night."),
      nothing("The place of posting is closed to the public."),
      // At some hours: whether that is "freely accessible" is a judgment.
      nothing("The place of posting is open to the public from 8 a.m. to 5 p.m."),
    ],
  );

const WEBSITE = plain("agencys_website", "the agency's website, or its own statement that it has none");
export const hasWebsite = (quotes: readonly rq.Quoted[]): Question =>
  asked(
    "has_website",
    "Has the agency a website?",
    quotes,
    named(["official website"], ["has no website", "has no internet website"]),
    [paper(WEBSITE)],
    ["The agency has a website.", "The agency has no website.", "Whether the agency has a website is not known."],
    [yes("Official website of the city"), no("The district has no website.")],
  );

/** When it was put on the website. A record of the last publication, or a capture, shows only that it was there by then. */
export const postedOnline = (
  question: string,
  asks: string,
  quotes: readonly rq.Quoted[],
  what: "agenda" | "notice",
  test: rq.DayTest,
  answers: readonly string[],
): Question =>
  asked(
    question,
    asks,
    quotes,
    done(["posted", "published"], {
      test,
      absence: oneFile(SITE_LOG, {
        from: back(6, "months"),
        elsewise: ["not posted", "not published"],
        keeper: { by: CLERKS_ANSWER, words: answers },
        ...ownWords(
          "version",
          "a version put up",
          [what, "posted", "published"],
          `${what} published 9 January 2026`,
          what,
        ),
      }),
    }),
    [
      paper(plain("site_record", "the website's own record of publication"), { gives: "by_then" }),
      paper(plain("site_capture", "a dated capture of the meeting's page"), { gives: "by_then" }),
    ],
    [
      `The ${what} was on the agency's website before {{than}}.`,
      `The record shows no ${what} on the agency's website before {{than}}.`,
      `When the ${what} was put on the agency's website is not known.`,
    ],
    [
      yes(`${what === "agenda" ? "Agenda" : "Notice"} published 9 January 2026 at 4:10 p.m.`),
      nothing(`The ${what} is posted in the lobby.`),
    ],
  );
