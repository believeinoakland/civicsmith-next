// Draft 7. Hearing on job vacancies, once a fiscal year: Cal. Gov. Code § 3502.3(a)(1), (2). The act is the adoption of a
// year's budget, and its day the day it was adopted. A year in which no budget is adopted is never told of here: the form
// has no last day of such a year to look up to.
import type * as rq from "../../contract.ts";
import {
  ACT,
  all,
  any,
  asked,
  back,
  dayOf,
  done,
  everyMeeting,
  FOUNDING,
  is,
  law,
  lawText,
  MINUTES,
  NOT_YET_READ,
  named,
  no,
  not,
  nothing,
  open,
  ownWords,
  paper,
  parts,
  plain,
  rule,
  suspension,
  yes,
} from "./make.ts";
import { PUBLIC_AGENCY, VACANCIES } from "./texts.ts";

const AGENCY = "public_agency_defined";
const RESOLUTION = plain("resolution", "the resolution that adopts the budget");
const YEAR = [paper(RESOLUTION), paper(plain("charter", "the agency's charter or code"))];
const s1 = suspension("3502.3", "government code", ["Meyers-Milias-Brown Act", "3500"], ACT);

const yearsFirstDay = (question: string, asks: string, test: rq.DayTest) =>
  asked(
    question,
    asks,
    [rule("per fiscal year")],
    { kind: "day", test, called: ["fiscal year beginning", "fiscal year began", "fiscal year begins"] },
    YEAR,
    [
      "The fiscal year began on {{day}}.",
      "The fiscal year began on {{day}}.",
      "The first day of the fiscal year is not known.",
    ],
    [{ words: "The fiscal year began on 1 July 2026.", reads: { day: "2026-07-01" } }],
  );
/** Held, since one that was only opened may have been put off with nothing presented. Both halves, vacancies and
 *  recruitment and retention, and that it was a public hearing: with one of them wanting it can't be told. */
const HEARD = ["a", "the"].flatMap((the) => [
  `${the} public hearing on vacancies, recruitment and retention was held`,
  `${the} public hearing on the status of vacancies and recruitment and retention efforts was held`,
]);
const ordinary = {
  public_agency: "yes",
  year_began: "yes",
  year_holds_the_budget: "yes",
  presented: "yes",
  before_a_committee: "no",
  budget_adopted: "yes",
  whole_budget: "yes",
  suspended: "no",
} as const;

export const hearingOnJobVacancies: rq.RuleList = {
  ...NOT_YET_READ,
  list: "ca-hearing-on-job-vacancies",
  rule: lawText(
    "Cal. Gov. Code § 3502.3(a)(1), (2)",
    "Hearing on job vacancies, once a fiscal year",
    VACANCIES,
    "2025-01-01",
  ),
  part: null,
  laws: [
    { law: AGENCY, ...lawText("Cal. Gov. Code § 3501(c)", "“Public agency”", PUBLIC_AGENCY, "2004-01-01") },
    s1.law,
  ],
  questions: [
    // 7.1
    asked(
      "public_agency",
      "Is it a public agency under this chapter?",
      [
        rule("A public agency"),
        law(
          AGENCY,
          "every town, city, county, city and county and municipal corporation, whether incorporated or not and whether chartered or not",
        ),
        law(
          AGENCY,
          "does not mean a school district or a county board of education or a county superintendent of schools",
        ),
      ],
      named(
        ["is a chartered city", "is a general law city", "is a county of the state"],
        ["is a school district", "is a county board of education", "is a county superintendent of schools"],
      ),
      [paper(FOUNDING)],
      [
        "It is a public agency under this chapter: “{{value}}”.",
        "It is no public agency under this chapter: “{{value}}”.",
        "Whether it is a public agency under this chapter is not known.",
      ],
      [
        yes("The city is a chartered city."),
        no("The district is a school district."),
        nothing("The museum is run by a trust."),
      ],
    ),
    // 7.2
    yearsFirstDay("year_began", "Which fiscal year: had it begun by the day of the hearing?", {
      stands: "on_or_before",
      than: dayOf("presented"),
    }),
    yearsFirstDay("year_holds_the_budget", "Had it not ended by the day of the budget?", {
      stands: "after",
      than: back(1, "years", dayOf("budget_adopted")),
    }),
    // A hearing of an earlier year, or a committee's, may be laid while this year's before the board isn't.
    open(
      "another_hearing",
      "Was there another hearing, in this fiscal year and before the budget?",
      [rule("at least once per fiscal year")],
      "form",
      ["a day that must stand after one day and before another at once"],
      "Whether another hearing was held before the board in the fiscal year of the budget can't be told.",
    ),
    // 7.3
    asked(
      "presented",
      "On what day, before the board adopted the budget, was a public hearing held at which the vacancies and the recruitment and retention efforts were presented?",
      [
        rule("during a public hearing before the governing board"),
        rule("the presentation shall be made prior to the adoption of the final budget"),
      ],
      done(HEARD, {
        test: { stands: "before", than: dayOf("budget_adopted") },
        absence: everyMeeting(MINUTES, {
          // A year before the budget reaches past the first day of its fiscal year.
          from: back(1, "years", dayOf("budget_adopted")),
          keeper: {
            by: plain("clerks_certificate", "the clerk's certificate", [], true),
            words: ["no public hearing on vacancies, recruitment and retention was held"],
          },
          ...ownWords(
            "vacancies",
            "job vacancies, recruitment or retention",
            // By its bill's number too, and by the words such an item is often called by.
            [
              "vacancies",
              "vacancy",
              "vacant",
              "recruitment",
              "retention",
              "staffing",
              "hiring",
              "workforce",
              "unfilled",
              "3502.3",
              "ab 2561",
              "assembly bill 2561",
            ],
            "Report on vacancies, received and filed.",
            "vacancies",
          ),
        }),
      }),
      [paper(MINUTES), paper(plain("agenda", "the agenda, with the report attached"), { alone: false })],
      [
        // Not that the board held it: whose meeting it was the next question asks.
        "The public hearing was held on {{day}}. The board adopted the budget on {{than}}.",
        "The minutes show no such public hearing in the year before {{than}}, when the board adopted the budget.",
        "Whether such a public hearing was held before the board adopted the budget is not known.",
      ],
      [
        yes("The public hearing on vacancies, recruitment and retention was held."),
        nothing("The public hearing on vacancies, recruitment and retention was opened."),
        nothing("The report on vacancies was received and filed on the consent calendar."),
        nothing("The public hearing on vacancies was opened."),
      ],
      "last",
    ),
    // 7.3, "a committee's and not the board's"
    asked(
      "before_a_committee",
      "Was the meeting at which it was held a committee's, and not the board's own?",
      [rule("before the governing board")],
      named(
        ["standing committee", "advisory committee", "committee meeting", "committee"],
        ["city council", "board of supervisors", "board of directors"],
      ),
      [paper(MINUTES)],
      [
        "The minutes call it a committee's meeting.",
        "The minutes call it a meeting of the {{value}}.",
        "Whether the hearing was before the board itself is not known.",
      ],
      [
        yes("Minutes of the regular meeting of the standing committee"),
        no("Minutes of the regular meeting of the City Council"),
      ],
    ),
    // 7.4
    asked(
      "budget_adopted",
      "On what day did the board adopt a budget in that year?",
      [rule("prior to the adoption of the final budget")],
      done(
        ["annual budget", "two-year budget", "biennial budget", "multiyear budget"].flatMap((b) => [
          `the ${b} is adopted`,
          `the ${b} is hereby adopted`,
          `the ${b} was adopted`,
          `adopted the ${b}`,
        ]),
      ),
      [paper(RESOLUTION), paper(MINUTES)],
      [
        "The board adopted the budget on {{day}}.",
        "The board adopted no budget.",
        "The day on which the board adopted the budget is not known.",
      ],
      [yes("On 22 June 2027 the two-year budget is adopted."), nothing("The mid-cycle changes are adopted.")],
    ),
    // 7.5. A change within a budget is no word of this: whether it is "an annual or multiyear budget" is a lawyer's.
    asked(
      "whole_budget",
      "Is that a whole annual or multiyear budget, or a change within one?",
      [rule("an annual or multiyear budget")],
      named(["annual budget", "two-year budget", "biennial budget", "multiyear budget"]),
      [paper(RESOLUTION)],
      [
        "The resolution calls it the {{value}}.",
        "The resolution doesn't call it a whole budget.",
        "Whether it is a whole annual or multiyear budget is not known.",
      ],
      [yes("Resolution: Two-year budget"), nothing("Resolution on the mid-cycle change of the two-year budget")],
    ),
    // S1
    s1.question,
  ],
  covers: all(is("public_agency"), is("budget_adopted"), is("whole_budget")),
  kept: all(
    is("presented"),
    any(all(is("year_began"), is("year_holds_the_budget"), not(is("before_a_committee"))), is("another_hearing")),
  ),
  excepted: [s1.excepted],
  parts: [
    ...parts("rule", VACANCIES, [
      [
        "(a) (1) A public agency",
        { by: ["public_agency", "presented", "before_a_committee", "year_began", "another_hearing"] },
      ],
      ["(2) If the governing board", { by: ["budget_adopted", "whole_budget", "presented", "year_holds_the_budget"] }],
    ]),
    ...parts({ law: AGENCY }, PUBLIC_AGENCY, [["(c) Except as otherwise", { by: ["public_agency"] }]]),
    ...s1.parts,
  ],
  examples: [
    {
      says: "Fiscal year 1 July 2026 to 30 June 2027: the public hearing on 4 May 2027, the two-year budget on 22 June.",
      reads: ordinary,
      comes: "followed",
    },
    {
      says: "The budget was adopted on 22 June, and the minutes of every meeting for a year before show no such hearing.",
      reads: { ...ordinary, presented: "no" },
      comes: "not_followed",
    },
    {
      says: "The body is a school district's board.",
      reads: { ...ordinary, public_agency: "no" },
      comes: "asked_nothing",
    },
    {
      says: "The hearing that was laid is one of the fiscal year before.",
      reads: { ...ordinary, year_began: "no" },
      comes: "undetermined",
    },
    {
      says: "The hearing in May was before a committee.",
      reads: { ...ordinary, before_a_committee: "yes" },
      comes: "undetermined",
    },
    {
      says: "No such hearing, and an order of the Governor had suspended the section.",
      reads: { ...ordinary, presented: "no", suspended: "yes" },
      comes: "asked_nothing",
    },
  ],
  disputed:
    "Whether a mid-cycle budget is “an annual or multiyear budget”; whether an agenda item with public comment is a “public hearing”; whether § 8571 reaches this section.",
};
