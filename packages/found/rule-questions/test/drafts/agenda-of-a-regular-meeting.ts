// Draft 1. Agenda of a regular meeting, 72 hours: Cal. Gov. Code § 54954.2(a)(1), for 2026 and from 2027. The act is the
// meeting, and its day the meeting's. Hours are written as days: 72 hours before is before the day three days earlier.
import type * as rq from "../../contract.ts";
import {
  all,
  any,
  asked,
  back,
  done,
  hasWebsite,
  is,
  judgment,
  law,
  lawText,
  legislativeBody,
  MINUTES,
  NOT_YET_READ,
  named,
  no,
  not,
  nothing,
  open,
  paper,
  parts,
  placeOpen,
  plain,
  posted,
  postedOnline,
  READ_2026,
  rule,
  suspension,
  yes,
} from "./make.ts";
import { AGENDA_2026, AGENDA_2027, AGENDA_WEBSITE } from "./texts.ts";

const WEBSITE = "agenda_website";
const PLACE_AND_SITE =
  "shall be posted in a location that is freely accessible to members of the public and on the local agency’s internet website, if the local agency has one";
const AGENDA = plain("agenda", "the agenda as posted", ["agenda"]);
const s1 = suspension("54954.2", "government code", ["Brown Act", "54950", "open meetings"], back(3, "days"));

const questions: rq.RuleQuestion[] = [
  // 1.1
  {
    ...legislativeBody.question,
    quotes: [rule("the legislative body of the local agency"), ...legislativeBody.question.quotes],
  },
  // 1.2. That the body's own rule sets a meeting on that day the form can't work out, so the rule isn't among the papers.
  asked(
    "regular",
    "Was it a regular meeting?",
    [rule("a regular meeting")],
    named(["regular meeting"], ["special meeting", "emergency meeting"]),
    [paper(AGENDA), paper(MINUTES)],
    [
      "The paper calls it a regular meeting.",
      "The paper calls it a {{value}}.",
      "Whether it was a regular meeting is not known.",
    ],
    [
      yes("City Council Regular Meeting Agenda"),
      no("City Council Special Meeting Agenda"),
      nothing("City Council Adjourned Regular Meeting Agenda"),
    ],
  ),
  // 1.2, "yes, of an advisory or standing committee"
  asked(
    "committee",
    "Was it a meeting of an advisory or standing committee?",
    [rule("a regular meeting")],
    named(
      ["standing committee", "advisory committee", "committee meeting", "committee"],
      ["city council", "board of supervisors", "board of education", "board of directors"],
    ),
    [paper(AGENDA), paper(MINUTES)],
    [
      "The paper calls it a committee's meeting.",
      "The paper calls it a meeting of the {{value}}.",
      "Whether it was a committee's meeting is not known.",
    ],
    [
      yes("Regular Meeting of the Standing Committee"),
      no("City Council Regular Meeting Agenda"),
      nothing("Regular Meeting of the Parks Commission"),
    ],
  ),
  // 1.2, the outcome: a committee's late agenda
  open(
    "committees_late_agenda",
    "What follows where a committee's agenda came late?",
    [rule("before a regular meeting")],
    "readings",
    [
      "a committee's meeting is a regular one, so its agenda is asked for 72 hours ahead",
      "a committee's meeting is a regular one only where its agenda was posted 72 hours ahead (§ 54954(a)), so with a late agenda it is another kind of meeting",
    ],
    "Whether a committee's meeting with a late agenda is a regular one can be read in two ways.",
  ),
  // 1.3
  asked(
    "held",
    "Was the meeting held?",
    [rule("before a regular meeting")],
    done(["was called to order", "was convened"], {
      // Not "was cancelled", which minutes say of an item or of another meeting too.
      undoneBy: ["is cancelled", "is canceled"],
      once: true,
    }),
    [paper(MINUTES), paper(plain("cancellation", "the clerk's notice of cancellation"))],
    ["The meeting was held.", "The meeting was cancelled.", "Whether the meeting was held is not known."],
    [
      yes("The regular meeting was called to order at 5:30 p.m."),
      no("The regular meeting of 20 January 2026 is cancelled."),
    ],
  ),
  // 1.4
  open(
    "time_and_place",
    "For what day, hour and place was it called?",
    [rule("shall specify the time and location of the regular meeting")],
    "form",
    ["the hour and the place that an agenda names, or that it names none"],
    "Which hour and place the agenda names is not asked here.",
  ),
  // 1.5
  posted(
    "posted",
    "When was the agenda posted at a physical place, and where?",
    [rule("At least 72 hours before"), rule("posted in a location")],
    "agenda",
    72,
    back(3, "days"),
    back(6, "months"),
  ),
  // 1.6
  placeOpen([rule("a location that is freely accessible to members of the public")]),
  // 1.7, the body
  asked(
    "website_asked",
    "Is this a body whose agendas must be on the website?",
    [
      law(WEBSITE, "A legislative body as that term is defined by subdivision (a) of Section 54952."),
      law(WEBSITE, "if the members of the legislative body are compensated for their appearance"),
    ],
    named(
      ["governing body of the city", "governing body of the county", "governing body of the district"],
      ["advisory body whose members serve without compensation"],
    ),
    [
      paper(plain("founding_law", legislativeBody.question.settledBy[0]?.calls ?? "")),
      paper(plain("pay_of_members", "the rule on the members' pay, with the list of members")),
    ],
    [
      "It is a body whose agendas go on the website: “{{value}}”.",
      "It is no body whose agendas must be on the website: “{{value}}”.",
      "Whether its agendas must be on the website is not known.",
    ],
    [
      yes("The council is the governing body of the city."),
      no("The commission is an advisory body whose members serve without compensation."),
    ],
  ),
  // 1.7, the website
  hasWebsite([rule("if the local agency has one")]),
  // 1.8
  postedOnline(
    "posted_online",
    "When was it posted there?",
    [rule("on the local agency’s internet website")],
    "agenda",
    { stands: "before", than: back(3, "days") },
    [
      "the agenda was not posted on the website",
      "the agenda was never posted on the website",
      "the agenda was not posted on the website 72 hours before the meeting",
    ],
  ),
  // 1.9
  open(
    "unlisted_item",
    "Do the minutes show an item that the agenda, as it stood 72 hours before, didn't have?",
    [rule("each item of business to be transacted or discussed")],
    "form",
    ["every item of the minutes held against every item of each version of the agenda"],
    "Whether the minutes show an item that the agenda didn't have is not asked here.",
  ),
  // "Needs a judgment"
  judgment(
    "well_described",
    "Is each item's description a “brief general description”?",
    [rule("a brief general description of each item of business")],
    "The law asks for a “brief general description”, and no text says what that takes.",
  ),
  // "The rest of the section": another duty on the same agenda, on which the draft says nothing.
  open(
    "the_rest",
    "Does the agenda do what else this text asks of it, for persons with a disability?",
    [
      rule(
        "The agenda shall include information regarding how, to whom, and when a request for disability-related modification or accommodation",
      ),
    ],
    "form",
    ["whether other formats were asked for and given, and what the agenda says of such requests"],
    "What the agenda says for persons with a disability is not asked here.",
  ),
  // S1
  s1.question,
];

const list = (id: string, text: string, stood: rq.LawText["stood"], basis: string): rq.RuleList => ({
  ...NOT_YET_READ,
  list: id,
  rule: {
    ...lawText("Cal. Gov. Code § 54954.2(a)(1)", "Agenda of a regular meeting, 72 hours", text, null),
    printings: [`(a) ${text}`],
    stood,
    basis,
  },
  laws: [
    ...legislativeBody.laws,
    {
      law: WEBSITE,
      ...lawText("Cal. Gov. Code § 54954.2(d)", "Whose agendas go on the website", AGENDA_WEBSITE, "2026-01-01"),
    },
    s1.law,
  ],
  questions,
  covers: all(is("legislative_body"), is("regular"), is("held")),
  kept: any(
    all(
      is("time_and_place"),
      is("posted"),
      is("place_open"),
      any(not(is("website_asked")), not(is("has_website")), is("posted_online")),
      not(is("unlisted_item")),
      is("well_described"),
      is("the_rest"),
    ),
    // A committee's late agenda can't be told; one in time can't either, by what else is left open.
    all(is("committee"), is("committees_late_agenda")),
  ),
  excepted: [s1.excepted],
  parts: [
    ...parts("rule", text, [
      ["(1) At least 72 hours", { by: ["legislative_body", "regular", "held", "posted", "posted_online"] }],
      ["(A) The agenda shall contain ", { by: ["unlisted_item", "well_described"] }],
      ["a brief general description", { judgment: "well_described" }],
      [" of each item of business", { by: ["unlisted_item"] }],
      [
        "A brief general description of an item generally",
        { nothing: "It says what a description “generally need not” be." },
      ],
      [
        "(B) The agenda shall specify the time",
        { by: ["time_and_place", "posted", "place_open", "has_website", "posted_online"] },
      ],
      ["(C) (i) If requested", { by: ["the_rest"] }],
    ]),
    ...legislativeBody.parts,
    ...parts({ law: WEBSITE }, AGENDA_WEBSITE, [["(d) For purposes", { by: ["website_asked"] }]]),
    ...s1.parts,
  ],
  examples: [
    {
      says: "A council's meeting of Tuesday 20 January 2026; posted at the outdoor board, open day and night, and on the website on 9 January. The hour, the place and the items named are not asked here.",
      reads: {
        legislative_body: "yes",
        regular: "yes",
        committee: "no",
        held: "yes",
        posted: "yes",
        place_open: "yes",
        website_asked: "yes",
        has_website: "yes",
        posted_online: "yes",
        suspended: "no",
      },
      comes: "undetermined",
    },
    {
      says: "The same, but the clerk's file and answer show no posting before 17 January.",
      reads: {
        legislative_body: "yes",
        regular: "yes",
        committee: "no",
        held: "yes",
        posted: "no",
        place_open: "yes",
        website_asked: "yes",
        has_website: "yes",
        posted_online: "no",
        suspended: "no",
      },
      comes: "not_followed",
    },
    {
      says: "The same of a standing committee: whether its meeting is then a regular one can be read in two ways.",
      reads: { legislative_body: "yes", regular: "yes", committee: "yes", held: "yes", posted: "no", suspended: "no" },
      comes: "undetermined",
    },
    {
      says: "The agenda's heading shows a special meeting.",
      reads: { legislative_body: "yes", regular: "no", committee: "no", held: "yes", suspended: "no" },
      comes: "asked_nothing",
    },
    {
      says: "No posting before 17 January, and an order of the Governor had suspended the section.",
      reads: {
        legislative_body: "yes",
        regular: "yes",
        committee: "no",
        held: "yes",
        posted: "no",
        suspended: "yes",
      },
      comes: "asked_nothing",
    },
    {
      says: "Posted in time at the outdoor board; for the website there is only a capture dated 19 January.",
      reads: {
        legislative_body: "yes",
        regular: "yes",
        committee: "no",
        held: "yes",
        posted: "yes",
        place_open: "yes",
        website_asked: "yes",
        has_website: "yes",
        suspended: "no",
      },
      comes: "undetermined",
    },
  ],
  disputed:
    "What an adjourned meeting needs; what a committee's late agenda leads to; whether a website that fails for part of the 72 hours changes the outcome; whether § 8571 reaches this section.",
});

export const agendaOfARegularMeeting2026 = list(
  "ca-agenda-of-a-regular-meeting-2026",
  AGENDA_2026,
  { from: "2026-01-01", to: "2026-12-31" },
  READ_2026,
);
export const agendaOfARegularMeeting2027 = list(
  "ca-agenda-of-a-regular-meeting-2027",
  AGENDA_2027,
  { from: "2027-01-01", to: null },
  lawText("-", "-", "-", null).basis,
);
