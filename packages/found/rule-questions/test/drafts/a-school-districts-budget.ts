// Draft 8. A school district's budget, by 1 July: Cal. Educ. Code § 42127(a), first sentence, (a)(1) and (a)(2)(A) as far
// as the drafts quote it. The act is the adoption of a year's budget, and its day the day it was adopted. The form knows
// no fixed day of the year, so "by July 1" is left open; the order of the hearing and the vote, and the five days, are
// asked. It holds from 1 January 2024, since § 42103(b), from which the order comes, wasn't read as it stood before.
import type * as rq from "../../contract.ts";
import {
  ACT,
  all,
  any,
  asked,
  back,
  dayOf,
  daysAfter,
  done,
  either,
  everyMeeting,
  is,
  judgment,
  law,
  lawText,
  MINUTES,
  NOT_YET_READ,
  named,
  no,
  nothing,
  oneFile,
  open,
  ownWords,
  paper,
  parts,
  plain,
  posted,
  rule,
  suspension,
  yes,
} from "./make.ts";
import { BUDGET, BUDGET_COUNTY_BOARD, BUDGET_HEARING } from "./texts.ts";

const HEARING = "hearing_first";
const COUNTY = "county_board_serves";
const RESOLUTION = plain("resolution", "the signed resolution, or the state's budget certification form");
const RECEIPT = plain("countys_receipt", "the county office's receipt");
const COUNTY_FILE = plain("countys_file", "the county superintendent's file of that year's budgets", [], true);
const SECRETARY = plain("secretarys_certificate", "the certificate of the board's secretary", [], true);
const heard = ["a", "the"].flatMap((the) =>
  ["budget", "proposed budget"].flatMap((b) => [
    `${the} public hearing on the ${b} was held`,
    `${the} public hearing on the ${b} was opened`,
  ]),
);
const CITED = "Cal. Educ. Code § 42127(a)(2)(A)";
const FIFTH_DAY = daysAfter(5, dayOf("adopted"), CITED);
/** Due on the day of the vote, or for the filing on the fifth day after it. */
const s1 = suspension(
  "42127",
  "education code",
  ["school district budget", "school district budgets", "42100"],
  either(ACT, ...FIFTH_DAY),
);
const ordinary = {
  district_board: "yes",
  hearing_first: "yes",
  adopted: "yes",
  filed: "yes",
  agenda_posted: "yes",
  another_hearing: "no",
  suspended: "no",
} as const;

export const aSchoolDistrictsBudget: rq.RuleList = {
  ...NOT_YET_READ,
  list: "ca-a-school-districts-budget",
  rule: lawText("Cal. Educ. Code § 42127(a)(1), (2)(A)", "A school district's budget, by 1 July", BUDGET, "2024-01-01"),
  laws: [
    {
      law: HEARING,
      ...lawText("Cal. Educ. Code § 42103(b)", "The hearing before the vote", BUDGET_HEARING, "2024-01-01"),
    },
    {
      law: COUNTY,
      ...lawText("Cal. Educ. Code § 42127(i)", "Where the county board serves", BUDGET_COUNTY_BOARD, "2020-06-29"),
    },
    s1.law,
  ],
  questions: [
    // 8.1
    asked(
      "district_board",
      "Is it a school district's governing board?",
      [
        rule("the governing board of each school district"),
        law(COUNTY, "for which the county board of education serves as the governing board of the school district"),
      ],
      named(
        ["governing board of the school district", "governing board of the unified school district"],
        ["charter school"],
      ),
      [paper(plain("list_of_districts", "the state's or the county's list of districts"))],
      [
        "It is the governing board of a school district.",
        "It is no school district's board: “{{value}}”.",
        "Whether it is a school district's own governing board is not known.",
      ],
      [
        yes("Governing Board of the Unified School District"),
        no("Charter School"),
        // The county board as governing board: whether (a) holds then can be read in two ways.
        nothing("The county board of education serves as the governing board of the school district."),
      ],
    ),
    // 8.2
    asked(
      "hearing",
      "On what day was the public hearing on that budget held?",
      [rule("Hold a public hearing")],
      done(heard),
      [paper(MINUTES), paper(plain("agenda", "the agenda, which shows only what was planned"), { alone: false })],
      [
        "The public hearing on the budget was held on {{day}}.",
        "No public hearing on the budget was held.",
        "The day of the public hearing on the budget is not known.",
      ],
      // Each: where two were held, the agenda of either in time is enough.
      [yes("On 9 June 2027 the public hearing on the budget was held."), nothing("The budget was discussed.")],
    ),
    // 8.3
    asked(
      "hearing_first",
      "Was the hearing held before the vote?",
      [
        law(
          HEARING,
          "The budget shall not be finally adopted by the governing board of the school district until after the public hearing has been held.",
        ),
      ],
      done(heard, {
        test: { stands: "before", than: dayOf("adopted") },
        absence: everyMeeting(MINUTES, {
          from: back(1, "years", dayOf("adopted")),
          keeper: {
            by: SECRETARY,
            words: ["no public hearing on the budget was held"],
          },
          ...ownWords("budget", "the budget", ["budget"], "Public hearing on the budget.", "budget"),
        }),
      }),
      [paper(MINUTES)],
      [
        "The public hearing was held on {{day}}. The board adopted the budget on {{than}}.",
        "The minutes show no public hearing on the budget before {{than}}, when the board adopted it.",
        "Whether the public hearing was held before the vote is not known.",
      ],
      [yes("On 9 June 2027 the public hearing on the budget was held.")],
      "last",
    ),
    // 8.4
    asked(
      "adopted",
      "On what day was the budget adopted?",
      [rule("Adopt a budget")],
      done(["the budget is adopted", "the budget is hereby adopted", "the budget was adopted", "adopted the budget"]),
      [paper(RESOLUTION), paper(MINUTES)],
      [
        "The board adopted the budget on {{day}}.",
        "The board adopted no budget.",
        "The day on which the board adopted the budget is not known.",
      ],
      [yes("On 23 June 2027 the budget is adopted.")],
    ),
    open(
      "by_1_july",
      "Were the hearing, the adoption and the filing on or before July 1?",
      [rule("On or before July 1 of each year"), rule("or by July 1, whichever occurs first")],
      "form",
      ["a day of the year that the law itself names"],
      "Whether each was done by 1 July is not asked here.",
    ),
    // 8.5
    asked(
      "filed",
      "On what day was it filed with the county superintendent?",
      [rule("Not later than five days after that adoption or by July 1, whichever occurs first")],
      done(["budget received", "budget was received", "budget filed", "budget was filed"], {
        test: {
          stands: "on_or_before",
          than: either(...FIFTH_DAY),
        },
        absence: oneFile(COUNTY_FILE, {
          from: dayOf("adopted"),
          terms: [
            // Two words of it, since a file may write the rest otherwise: "Unified School District", "USD".
            { term: "district", calls: "the first two words of the district's name", needed: true, most: 2 },
            { term: "code", calls: "the district's county-district code", needed: true, most: 2 },
          ],
          samples: [
            {
              term: "district",
              words: "Marlow Harbor Unified, 01-99999: budget received 25 June 2027",
              as: "Marlow Harbor",
            },
            { term: "code", words: "Marlow Harbor Unified, 01-99999: budget received 25 June 2027", as: "01-99999" },
          ],
          keeper: {
            by: plain("superintendents_answer", "the county superintendent's written answer", [], true),
            words: [
              "no budget was received",
              "the budget was not received",
              "no budget was filed",
              "the budget was not filed",
            ],
          },
        }),
      }),
      [paper(RECEIPT), paper(plain("transmittal", "the district's dated letter of transmittal"))],
      [
        "The budget was filed with the county superintendent on {{day}}. The fifth day after its adoption was {{than}}.",
        "The record shows no budget filed with the county superintendent by {{than}}, the fifth day after its adoption.",
        "The day on which the budget was filed with the county superintendent is not known.",
      ],
      [yes("Budget received 25 June 2027"), nothing("The budget is with the printer.")],
    ),
    // 8.6
    posted(
      "agenda_posted",
      "Was the hearing's agenda posted 72 hours before?",
      [rule("shall be posted at least 72 hours before the public hearing")],
      "agenda",
      72,
      back(3, "days", dayOf("hearing")),
      back(6, "months", dayOf("hearing")),
    ),
    // Of two hearings one with its agenda in time is enough, and a team may hold the minutes of the other alone. So a
    // late agenda tells only where the board's secretary writes that there was one alone,
    // since "no other" wouldn't say than which.
    asked(
      "another_hearing",
      "Was another public hearing on the budget held before the vote?",
      [rule("Hold a public hearing"), rule("The agenda for that hearing")],
      done(["another public hearing on the budget was held", "a second public hearing on the budget was held"], {
        test: { stands: "before", than: dayOf("adopted") },
        absence: everyMeeting(MINUTES, {
          from: back(1, "years", dayOf("adopted")),
          keeper: {
            by: SECRETARY,
            words: [
              "only one public hearing on the budget was held",
              "no second public hearing on the budget was held",
            ],
          },
          ...ownWords("budget", "the budget", ["budget"], "Public hearing on the budget.", "budget"),
        }),
      }),
      [paper(MINUTES)],
      [
        "Another public hearing on the budget was held on {{day}}, whose agenda is not asked for here.",
        "No other public hearing on the budget was held before {{than}}.",
        "Whether another public hearing on the budget was held is not known.",
      ],
      [yes("On 16 June 2027 a second public hearing on the budget was held.")],
    ),
    open(
      "place_of_inspection",
      "Does it name where the budget can be seen?",
      [rule("shall include the location where the budget will be available for public inspection")],
      "form",
      ["the place that an agenda names, or that it names none"],
      "Whether the agenda names where the budget can be seen is not asked here.",
    ),
    // "Needs a judgment"
    judgment(
      "conducted_so",
      "Was the hearing “conducted in accordance with Section 42103”?",
      [rule("conducted in accordance with Section 42103")],
      "The law asks that the hearing be “conducted in accordance with Section 42103”, which no one paper settles.",
      ["hearing"],
    ),
    // "Elsewhere": § 42126, which the drafts' readers didn't read.
    open(
      "the_rest",
      "Was the budget prepared as Section 42126 asks?",
      [rule("The budget to be adopted shall be prepared in accordance with Section 42126.")],
      "form",
      ["what form that section asks for, which wasn't read"],
      "Whether the budget was prepared as § 42126 asks is not asked here.",
    ),
    // S1
    s1.question,
  ],
  covers: is("district_board"),
  kept: all(
    is("hearing_first"),
    is("adopted"),
    is("by_1_july"),
    is("filed"),
    any(is("agenda_posted"), is("another_hearing")),
    is("place_of_inspection"),
    is("conducted_so"),
    is("the_rest"),
  ),
  excepted: [s1.excepted],
  parts: [
    ...parts("rule", BUDGET, [
      ["(a) On or before July 1", { by: ["district_board", "by_1_july"] }],
      ["(1) Hold a public hearing ", { by: ["hearing", "hearing_first"] }],
      ["conducted in accordance with Section 42103", { judgment: "conducted_so" }],
      [" on the budget to be adopted", { by: ["hearing", "adopted"] }],
      ["The budget to be adopted shall be prepared", { by: ["the_rest"] }],
      ["The agenda for that hearing", { by: ["agenda_posted", "another_hearing", "place_of_inspection"] }],
      ["(2) (A) Adopt a budget.", { by: ["adopted"] }],
      ["Not later than five days", { by: ["filed", "by_1_july"] }],
    ]),
    ...parts({ law: HEARING }, BUDGET_HEARING, [
      [
        "(b) The public hearing",
        { nothing: "It says when a hearing may be concluded, a part of how one is conducted." },
      ],
      ["The budget shall not be finally adopted", { by: ["hearing_first"] }],
    ]),
    ...parts({ law: COUNTY }, BUDGET_COUNTY_BOARD, [["(i) Any school district", { by: ["district_board"] }]]),
    ...s1.parts,
  ],
  examples: [
    {
      says: "The agenda posted on 5 June 2027, the hearing on 9 June, the budget adopted on 23 June, the county office's receipt of 25 June. The rest of what the text asks is left open here.",
      reads: ordinary,
      comes: "undetermined",
    },
    {
      says: "Adopted on 23 June; the county superintendent answers that no budget was received by 28 June.",
      reads: { ...ordinary, filed: "no" },
      comes: "not_followed",
    },
    {
      says: "Adopted with no public hearing in the minutes of every meeting for a year before.",
      reads: { ...ordinary, hearing_first: "no" },
      comes: "not_followed",
    },
    {
      says: "The agenda was posted the day before the only hearing.",
      reads: { ...ordinary, agenda_posted: "no" },
      comes: "not_followed",
    },
    {
      says: "The agenda of one hearing was late, and another was held, whose agenda isn't asked for.",
      reads: { ...ordinary, agenda_posted: "no", another_hearing: "yes" },
      comes: "undetermined",
    },
    {
      says: "The body is a charter school's board.",
      reads: { ...ordinary, district_board: "no" },
      comes: "asked_nothing",
    },
    {
      says: "Filed late, and an order of the Governor had suspended the section.",
      reads: { ...ordinary, filed: "no", suspended: "yes" },
      comes: "asked_nothing",
    },
  ],
  disputed:
    "Whether the days move for a holiday, 1 July too; what § 42127(i) leaves of (a); whether a board under a state administrator is the one bound; whether § 8571 reaches this section.",
};
