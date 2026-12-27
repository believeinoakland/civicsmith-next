// Draft 5. Comment on a grand jury's report, 90 or 60 days: Cal. Penal Code § 933(c), its first sentence, which the drafts
// quote and which reads the same before and from 1 January 2027. The act is the comment of one responder on one report,
// and its day the day the report was submitted.
import type * as rq from "../../contract.ts";
import {
  all,
  any,
  asked,
  dayOf,
  daysAfter,
  done,
  either,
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
  oneFile,
  open,
  paper,
  parts,
  plain,
  rule,
  suspension,
  yes,
} from "./make.ts";
import { COMMENT, SHORT_JURY } from "./texts.ts";

const SHORT = "short_jury_report";
const CITED = "Cal. Penal Code § 933(c)";
const REPORT = plain("report", "the grand jury's report", ["grand jury"]);
const LETTER = plain("letter_to_the_judge", "the dated letter to the presiding judge");
const RECEIPT = plain("courts_receipt", "the court's receipt");
const COURT_FILE = plain("courts_file", "the clerk of the court's file of responses to that report", [], true);
const BODIES = ["city council", "board of supervisors", "board of education", "board of directors"];
/** What the file may call the responder by instead: "Response of the City of Marlow" is its Council's, and one of the
 *  Marlow Transit Authority its board of directors'. */
const ALSO_CALLED = [
  ...["city", "town", "county", "district", "authority", "agency", "commission", "schools"],
  ...["council", "mayor", "supervisors", "trustees", "directors", "commissioners"],
];
const OFFICERS = ["district attorney", "sheriff", "assessor", "treasurer", "auditor-controller"];

const within = (days: number) => either(...daysAfter(days, dayOf("submitted"), CITED));
const commented = (question: string, asks: string, words: string, days: number) =>
  asked(
    question,
    asks,
    [rule("comment to the presiding judge of the superior court"), rule(words)],
    done(
      [
        "response filed",
        "response was filed",
        "response received",
        "response was received",
        "comment filed",
        "comment received",
        "response to the grand jury's final report",
      ],
      {
        test: { stands: "on_or_before", than: within(days) },
        absence: oneFile(COURT_FILE, {
          from: dayOf("submitted"),
          // The file holds the responses of others too, each of which names whose it is.
          terms: [
            { term: "responder", calls: "the name of the body or officer that responds", needed: true, most: 3 },
            {
              term: "kind_of_responder",
              calls: "what the responder is",
              words: [...BODIES, ...OFFICERS, ...ALSO_CALLED],
            },
          ],
          samples: [
            {
              term: "responder",
              words: "Response of the Marlow Water District, received 1 June 2026.",
              as: "Marlow Water District",
            },
            {
              term: "kind_of_responder",
              words: "Response of the City Council, received 1 June 2026.",
              as: "City Council",
            },
          ],
          keeper: {
            by: plain("courts_answer", "the written answer of the clerk of the court", [], true),
            words: ["no response was received", "no response was filed", "no comment was received"],
          },
        }),
      },
    ),
    // A letter bears the day it was written: by itself it doesn't show that it went, or when.
    [paper(RECEIPT), paper(LETTER, { alone: false })],
    [
      "The comment went to the presiding judge on {{day}}. The last day was {{than}}.",
      "The record shows no comment to the presiding judge by {{than}}.",
      "On what day the comment went to the presiding judge is not known.",
    ],
    [yes("Response filed 18 September 2026"), nothing("The mayor thanked the grand jury.")],
  );

/** Due in 60 days or in 90: an order counts where it was made by both. */
const s1 = suspension("933", "penal code", ["grand jury", "grand juries"], either(within(60), within(90)));
const ordinary = {
  final_report: "yes",
  short_jury: "no",
  directed: "yes",
  responder_bound: "yes",
  governing_body: "yes",
  commented_in_90: "yes",
  commented_in_60: "no",
  own_comment: "yes",
  suspended: "no",
} as const;

export const commentOnAGrandJurysReport: rq.RuleList = {
  ...NOT_YET_READ,
  list: "ca-comment-on-a-grand-jurys-report",
  rule: lawText("Cal. Penal Code § 933(c), first sentence", "Comment on a grand jury's report", COMMENT, "2003-01-01"),
  laws: [
    { law: SHORT, ...lawText("Cal. Penal Code § 933.06", "The report of a short jury", SHORT_JURY, "2002-01-01") },
    s1.law,
  ],
  questions: [
    // 5.1
    asked(
      "final_report",
      "Is it a final report of a civil grand jury on this agency's operations?",
      [rule("a final report on the operations of any public agency")],
      named(
        ["grand jury final report", "final report of the grand jury"],
        ["request for documents", "request for information"],
      ),
      [paper(REPORT)],
      [
        "It is a final report of a grand jury.",
        "It is no final report but a {{value}}.",
        "Whether it is a final report of a grand jury is not known.",
      ],
      [yes("Final Report of the Grand Jury"), no("Request for Documents"), nothing("Interim report on the sewers")],
    ),
    // 5.1a. A county of 20,000 people or fewer: of the counties of this place there is none, so its jury's name is a no.
    asked(
      "short_jury",
      "Was it adopted by a short jury, in a county of 20,000 people or fewer?",
      [
        law(
          SHORT,
          "Notwithstanding Section 933, no responsible officers, agencies, or departments shall be required to comment on a final report submitted pursuant to this section.",
        ),
      ],
      named(
        ["submitted pursuant to section 933.06", "adopted pursuant to section 933.06"],
        ["alameda county grand jury", "alameda county civil grand jury"],
      ),
      [paper(REPORT)],
      [
        "The report says that a short jury adopted it.",
        "The report is of the {{value}}, whose county has more than 20,000 people.",
        "Whether a short jury adopted the report is not known.",
      ],
      [yes("Adopted pursuant to section 933.06"), no("Alameda County Civil Grand Jury")],
    ),
    // 5.2. That a report doesn't name a body settles nothing, so there is no word for a no.
    asked(
      "directed",
      "Does the report direct findings or recommendations, by number, to this body or officer?",
      [rule("findings and recommendations pertaining to matters under the control of")],
      named(
        [...BODIES, ...OFFICERS].flatMap((who) => [
          `responses required from the ${who}`,
          `the ${who} is required to respond`,
        ]),
      ),
      [paper(REPORT)],
      [
        "The report requires this body or officer to respond.",
        "The report doesn't require this body or officer to respond.",
        "Whether the report requires this body or officer to respond is not known.",
      ],
      [
        yes("Responses required from the City Council"),
        // Some juries ask so of one whom the sentence doesn't bind.
        nothing("Responses requested from the City Council"),
      ],
    ),
    // 5.3. An agency head is neither of the two, and the drafts leave open what binds one: so the first of these two
    // questions knows no "no", and an outcome waits for its yes.
    asked(
      "responder_bound",
      "Is the responder a public agency's governing body, or an elected county officer?",
      [rule("the governing body of the public agency"), rule("every elected county officer")],
      named([
        "governing body of the city",
        "governing body of the county",
        "governing body of the district",
        ...OFFICERS.map((who) => `the ${who} is an elected officer of the county`),
      ]),
      [paper(FOUNDING)],
      [
        "The responder is one that this sentence names: “{{value}}”.",
        "The responder is none that this sentence names.",
        "Whether the responder is a governing body or an elected county officer is not known.",
      ],
      [yes("The council is the governing body of the city."), nothing("The chief is head of the department.")],
    ),
    asked(
      "governing_body",
      "Is it the governing body?",
      [rule("the governing body of the public agency")],
      named(
        ["governing body of the city", "governing body of the county", "governing body of the district"],
        OFFICERS.map((who) => `the ${who} is an elected officer of the county`),
      ),
      [paper(FOUNDING)],
      [
        "The responder is a governing body.",
        "The responder is an elected county officer.",
        "Whether the responder is a governing body or an elected county officer is not known.",
      ],
      [
        yes("The council is the governing body of the city."),
        no("The District Attorney is an elected officer of the county."),
      ],
    ),
    // 5.4. A day of publication alone settles nothing: the report was submitted before it, and no paper says how long.
    asked(
      "submitted",
      "On what day was the report submitted?",
      [rule("after the grand jury submits a final report")],
      { kind: "day", test: null, called: ["filed", "filed on", "submitted", "submitted on"] },
      [
        paper(plain("stamped_report", "the report with the court's filing stamp")),
        paper(plain("transmittal", "the letter of transmittal to the presiding judge")),
        paper(plain("publication", "a paper that gives the day it was published"), { alone: false }),
      ],
      [
        "The report was submitted on {{day}}.",
        "The report was submitted on {{day}}.",
        "The day on which the report was submitted is not known.",
      ],
      [{ words: "Filed 22 June 2026", reads: { day: "2026-06-22" } }],
    ),
    // 5.5
    commented(
      "commented_in_90",
      "Did the comment go to the presiding judge within 90 days?",
      "No later than 90 days",
      90,
    ),
    commented("commented_in_60", "Did the comment go to the presiding judge within 60 days?", "within 60 days", 60),
    // 5.6
    asked(
      "own_comment",
      "If the responder is a governing body: had that body made the comment its own within the 90 days?",
      [rule("the governing body of the public agency shall comment")],
      done(
        [
          ...BODIES.map((who) => `the ${who} approved this response`),
          "approved the response to the grand jury's final report",
        ],
        { test: { stands: "on_or_before", than: within(90) } },
      ),
      [paper(plain("resolution", "the body's resolution that approves the comment")), paper(MINUTES), paper(LETTER)],
      [
        "The body approved the comment on {{day}}.",
        "The body didn't approve the comment.",
        "Whether the comment is the body's own is not known.",
      ],
      [yes("The City Council approved this response.")],
    ),
    // What the comment says, on which the draft says nothing.
    open(
      "on_each_finding",
      "Does the comment speak of each finding and recommendation on what is under the responder's control?",
      [rule("on the findings and recommendations pertaining to matters under the control of the governing body")],
      "form",
      ["every finding and recommendation of the report held against what the comment says"],
      "Whether the comment speaks of each finding and recommendation is not asked here.",
    ),
    // The sentence's other duty of a county officer, on which the draft says nothing.
    open(
      "officers_copy",
      "Was a copy of the officer's comment sent to the board of supervisors?",
      [rule("with an information copy sent to the board of supervisors")],
      "form",
      ["whether and when an officer's comment was sent to the board too"],
      "Whether the board of supervisors was sent a copy is not asked here.",
    ),
    // S1
    s1.question,
  ],
  covers: all(is("final_report"), is("directed"), is("responder_bound")),
  kept: all(
    any(
      all(is("governing_body"), is("commented_in_90"), is("own_comment")),
      all(not(is("governing_body")), is("commented_in_60"), is("officers_copy")),
    ),
    is("on_each_finding"),
  ),
  excepted: [
    {
      exception: "short_jurys_report",
      quotes: [
        law(
          SHORT,
          "no responsible officers, agencies, or departments shall be required to comment on a final report submitted pursuant to this section",
        ),
      ],
      when: is("short_jury"),
      by: SHORT,
    },
    s1.excepted,
  ],
  parts: [
    ...parts("rule", COMMENT, [
      ["(c) No later than 90 days", { by: ["submitted", "final_report", "commented_in_90"] }],
      [
        "the governing body of the public agency shall comment",
        { by: ["responder_bound", "governing_body", "own_comment", "directed", "on_each_finding"] },
      ],
      ["and every elected county officer", { by: ["responder_bound", "governing_body", "commented_in_60"] }],
      ["with an information copy", { by: ["officers_copy"] }],
      [
        "on the findings and recommendations pertaining to matters under the control of that county officer",
        { by: ["directed", "on_each_finding"] },
      ],
    ]),
    ...parts({ law: SHORT }, SHORT_JURY, [
      ["(a) Notwithstanding Sections 916", { by: ["short_jury"] }],
      ["(b) Notwithstanding Section 933", { by: ["short_jury", "short_jurys_report"] }],
    ]),
    ...s1.parts,
  ],
  examples: [
    {
      says: "A report on the City's sewers stamped on 22 June 2026 asks the City Council to respond; the Council's own letter is stamped 18 September, and the last day is Monday 21 September. Whether it speaks of each finding is not asked here.",
      reads: ordinary,
      comes: "undetermined",
    },
    {
      says: "The letter is stamped 9 October; the clerk of the court answers that none came by 21 September.",
      reads: { ...ordinary, commented_in_90: "no" },
      comes: "not_followed",
    },
    {
      says: "The paper is the jury's letter asking for documents.",
      reads: { ...ordinary, final_report: "no" },
      comes: "asked_nothing",
    },
    {
      says: "No comment came, and the report is that of a short jury in a small county.",
      reads: { ...ordinary, commented_in_90: "no", short_jury: "yes" },
      comes: "asked_nothing",
    },
    {
      says: "No comment came, and an order of the Governor had suspended the section.",
      reads: { ...ordinary, commented_in_90: "no", suspended: "yes" },
      comes: "asked_nothing",
    },
    {
      says: "A comment came in time from the mayor, and nothing shows that the Council made it its own.",
      reads: {
        final_report: "yes",
        short_jury: "no",
        directed: "yes",
        responder_bound: "yes",
        governing_body: "yes",
        commented_in_90: "yes",
        suspended: "no",
      },
      comes: "undetermined",
    },
  ],
  disputed:
    "Who is an agency head for whom the grand jury has responsibility under § 914.1; the day of submission against that of publication; whether a letter from staff can be the governing body's comment; whether an extension that the court or the jury granted counts; whether § 8571 reaches this section.",
};
