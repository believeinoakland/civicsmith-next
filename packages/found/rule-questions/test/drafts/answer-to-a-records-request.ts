// Draft 3. Answer to a request for public records, 10 days: Cal. Gov. Code § 7922.535, for 2026 (days) and from 2027
// (business days). The act is the agency's handling of one request, and its day the day the request came: by it the text
// in force is found. A request whose time runs across the change is counted by both texts, as the time rule says.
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
  judgment,
  law,
  lawText,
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
  READ_2026,
  rule,
  suspension,
  yes,
} from "./make.ts";
import { RECORDS_2026, RECORDS_2027, RECORDS_LOCAL_AGENCY, RECORDS_STATE_AGENCY } from "./texts.ts";

const LOCAL = "records_local_agency";
const STATE = "records_state_agency";
const CITED = "Cal. Gov. Code § 7922.535(a), (b)";
const LOG = plain("agencys_log", "the agency's own log or portal", [], true);
const ACKNOWLEDGED = plain("acknowledgment", "the agency's acknowledgment of the request");
const REPLY = plain("reply", "the agency's reply");
const NOTICE = plain("notice_of_extension", "the notice of extension");
const ANSWER = plain("agencys_answer", "the agency's own written answer", [], true);
const FILE = plain("requests_file", "the agency's whole file on that request", [], true);

/** Some days from receipt by the text of 2026, and some business days by that of 2027, whose days the section leaves
 *  unsaid: those the courts keep and the agency's own are both tried. */
const counted = (days: number, businessDays: number) =>
  daysAfter(days, dayOf("received"), CITED, {
    amended: { from: "2027-01-01", amount: businessDays, count: "business", business_days: "unstated" },
  });
/** The last day. A request that came after office hours may count from the next open day, and no paper that this form
 *  reads tells its hour: so the days are tried from both. By the text of 2026 the next open day is twelve days on at most,
 *  as from the evening of 23 December where an office is closed over the holidays until Monday 4 January. */
const LAST = either(...counted(10, 10), ...counted(22, 11));
/** The last day with the longest extension, 14 days more, tried in the same ways; days closed may move the first last day
 *  too, by the four of a long weekend after such an evening, or by twelve where it falls on one of those days itself. */
const LONGEST = either(...counted(24, 24), ...counted(40, 25));

/** Each letter of the agency in the file names one of these, so none is passed over: one that isn't made whole of known
 *  words leaves the silence not known. */
const LETTERS = [
  "your request",
  "request",
  "requests",
  "requested",
  "records",
  "determined",
  "determination",
  "disclosable",
  "disclose",
  "responsive",
  "exempt",
  "enclosed",
  "attached",
  "documents",
  "available",
  "portal",
  "website",
  "link",
  "denied",
  "withheld",
  "closed",
  "completed",
  "fulfilled",
  "provided",
  "released",
  "uploaded",
  "respond",
  "response",
  "reply",
  // More time, however it is put: a notice of extension not seen would be told as none.
  "extend",
  "extended",
  "extending",
  "extension",
  "additional time",
  "more time",
  "days",
  // A request taken back or left unclear.
  "withdraw",
  "withdrawn",
  "clarify",
  "clarification",
];
const inTheFile = (from: rq.DayFrom, elsewise: readonly string[], words: readonly string[]) =>
  oneFile(FILE, {
    from,
    elsewise,
    keeper: { by: ANSWER, words },
    ...ownWords(
      "letter",
      "a letter of the agency on the request",
      LETTERS,
      "We received your request.",
      "your request",
    ),
  });
const ACKNOWLEDGING = [
  "we received your request",
  "we have received your request",
  "we acknowledge receipt of your request",
  "we are looking for the records",
];
const DETERMINED = [
  "determined that your request seeks disclosable public records",
  "determined that your request seeks copies of disclosable public records",
  "determined that it holds disclosable public records",
  "determined that it holds no records responsive to your request",
  "the records you requested are enclosed",
  "the records you requested are posted on our website",
];
const whetherDetermined = (
  question: string,
  asks: string,
  than: rq.DayFrom,
  sayings: readonly [string, string, string],
) =>
  asked(
    question,
    asks,
    [
      rule(
        "determine whether the request, in whole or in part, seeks copies of disclosable public records in the possession of the agency",
      ),
    ],
    done(DETERMINED, {
      undoneBy: ["has not determined", "have not determined"],
      test: { stands: "on_or_before", than },
      absence: inTheFile(
        dayOf("received"),
        [...ACKNOWLEDGING, "the time to respond to your request is extended"],
        ["no determination was made", "the agency made no determination"],
      ),
    }),
    [paper(REPLY), paper(LOG)],
    sayings,
    [
      yes("The city has determined that your request seeks disclosable public records."),
      // An acknowledgment alone is no determination.
      nothing("We received your request and we are looking for the records."),
    ],
  );

const ordinary = {
  agency: "yes",
  copies_asked: "yes",
  determined: "yes",
  extended: "no",
  determined_by_the_longest: "yes",
  suspended: "no",
} as const;

const list = (
  id: string,
  text: string,
  within: string,
  most: string,
  stood: rq.LawText["stood"],
  basis: string,
): rq.RuleList => {
  const s1 = suspension("7922.535", "government code", ["Public Records Act", "7920.000"], either(LAST, LONGEST));
  return {
    ...NOT_YET_READ,
    list: id,
    rule: {
      ...lawText("Cal. Gov. Code § 7922.535", "Answer to a request for public records", text, null),
      stood,
      basis,
    },
    laws: [
      { law: LOCAL, ...lawText("Cal. Gov. Code § 7920.510", "“Local agency”", RECORDS_LOCAL_AGENCY, "2023-01-01") },
      { law: STATE, ...lawText("Cal. Gov. Code § 7920.540", "“State agency”", RECORDS_STATE_AGENCY, "2023-01-01") },
      s1.law,
    ],
    questions: [
      // 3.1
      asked(
        "agency",
        "Is it a state or local agency?",
        [
          rule("Each agency"),
          law(LOCAL, "A city, whether general law or chartered."),
          law(LOCAL, "Any board, commission, or agency of the foregoing."),
          law(
            STATE,
            "except those agencies provided for in Article IV (except Section 20 thereof) or Article VI of the California Constitution",
          ),
        ],
        named(
          [
            "is a chartered city",
            "is a general law city",
            "is a county of the state",
            "is a school district",
            "is a department of the city",
          ],
          ["is a superior court", "superior court", "court of appeal", "supreme court", "the legislature"],
        ),
        [paper(FOUNDING)],
        [
          "It is an agency under this law: “{{value}}”.",
          "It is no agency under this law: “{{value}}”.",
          "Whether it is an agency under this law is not known.",
        ],
        [
          yes("The city is a chartered city."),
          no("The Superior Court of the County"),
          nothing("The corporation runs a museum."),
        ],
      ),
      // 3.2. One who asks only to inspect is not told apart from one who asks for neither: both are left not known.
      asked(
        "copies_asked",
        "Did the request ask for a copy of records?",
        [rule("upon a request for a copy of records")],
        done(["request for a copy of", "request for copies of", "send copies of", "send a copy of"]),
        [paper(plain("request", "the request as sent")), paper(ACKNOWLEDGED), paper(REPLY)],
        [
          "The request asked for a copy of records.",
          "The request asked for no copy of records.",
          "Whether the request asked for a copy of records is not known.",
        ],
        [
          yes("We received your request for copies of the records of the contract."),
          nothing("We received your request to inspect the records of the contract."),
        ],
      ),
      // 3.3
      asked(
        "received",
        "What day did the agency receive it?",
        [rule("from receipt of the request")],
        { kind: "day", test: null, called: ["received", "received on", "delivered", "delivered on"] },
        [paper(LOG), paper(ACKNOWLEDGED), paper(plain("proof_of_delivery", "the sender's proof of delivery"))],
        [
          "The agency received the request on {{day}}.",
          "The agency received the request on {{day}}.",
          "The day on which the agency received the request is not known.",
        ],
        [
          { words: "Your request was received on 4 January 2027.", reads: { day: "2027-01-04" } },
          nothing("We received your request last week."),
        ],
      ),
      // 3.4 and 3.5
      whetherDetermined(
        "determined",
        `On what day was it determined whether the request seeks records that the agency holds and must disclose: ${within} from receipt?`,
        LAST,
        [
          "The agency determined on {{day}} whether it holds records that it must disclose. The last day was {{than}}.",
          "The record shows no determination by {{than}}.",
          `Whether the agency determined ${within} is not known.`,
        ],
      ),
      // 3.6
      asked(
        "extended",
        "Is there a written notice of extension?",
        [rule("may be extended by written notice from the head of the agency or a designee")],
        done(
          ["the time to respond to your request is extended", "we are extending the time to respond to your request"],
          {
            test: { stands: "on_or_before", than: LONGEST },
            absence: inTheFile(
              dayOf("received"),
              [...ACKNOWLEDGING, ...DETERMINED],
              ["no notice of extension was sent"],
            ),
          },
        ),
        [paper(NOTICE), paper(LOG)],
        [
          "A notice of extension was sent on {{day}}.",
          "The record shows no notice of extension.",
          "Whether a notice of extension was sent is not known.",
        ],
        [yes("The time to respond to your request is extended."), nothing("We may need more time.")],
      ),
      // 3.7 and 3.8, and what the outcome says of a notice that is in order on its face or came late
      open(
        "extension_in_order",
        `Does the notice give a reason and a day for the determination, and is that day ${most}?`,
        [
          rule(
            "setting forth the reasons for the extension and the date on which a determination is expected to be dispatched",
          ),
          rule("shall not specify a date that would result in an extension for more than"),
          rule("but only to the extent reasonably necessary to the proper processing of the particular request"),
        ],
        "readings",
        [
          "the notice extends the time: the signer was the head or a designee, and one of the six circumstances was there as far as it says",
          "it extends nothing: it came too late, names no reason or too late a day, or the circumstance wasn't there",
        ],
        "Whether the notice extended the time can't be told from the papers alone.",
      ),
      whetherDetermined(
        "determined_by_the_longest",
        "Was it determined by the last day that even the longest extension would give?",
        LONGEST,
        [
          "The agency determined it on {{day}}, before the longest extension would have ended.",
          "The record shows no determination by {{than}}, when even the longest extension would have ended.",
          "Whether it was determined before the longest extension would have ended is not known.",
        ],
      ),
      // "No measure"
      asked(
        "notified",
        "On what day was the person who asked told of it?",
        [rule("promptly notify the person making the request of the determination and the reasons therefor")],
        {
          kind: "day",
          test: null,
          called: ["sent", "sent on", "mailed", "mailed on", "emailed", "emailed on", "dated"],
        },
        [paper(REPLY), paper(LOG)],
        [
          "The person who asked was told on {{day}}.",
          "The person who asked was told on {{day}}.",
          "The day on which the person who asked was told is not known.",
        ],
        [{ words: "Emailed on 9 February 2027.", reads: { day: "2027-02-09" } }],
      ),
      judgment(
        "notified_promptly",
        "Was the person who asked told promptly?",
        [rule("promptly")],
        "The law asks that the person be told “promptly”, and no text sets a number of days for that.",
        ["determined", "notified"],
        { from: "determined", to: "notified" },
      ),
      // "The rest of the section": another duty in the same answer, on which the draft says nothing.
      open(
        "the_rest",
        "Does the answer state when the records will be made available, as this text asks besides?",
        [rule("the agency shall also state the estimated date and time when the records will be made available")],
        "form",
        ["the day and the hour that an answer names for the records, or that it names none"],
        "Whether the answer states when the records will be made available is not asked here.",
      ),
      // S1
      s1.question,
    ],
    covers: all(is("agency"), is("copies_asked")),
    kept: all(
      any(is("determined"), all(is("extended"), is("determined_by_the_longest"), is("extension_in_order"))),
      is("notified_promptly"),
      is("the_rest"),
    ),
    excepted: [s1.excepted],
    parts: [
      ...parts("rule", text, [
        ["(a) Each agency", { by: ["agency", "copies_asked", "received", "determined"] }],
        ["promptly", { judgment: "notified_promptly" }],
        [" notify the person", { by: ["notified"] }],
        ["If the agency determines", { by: ["the_rest"] }],
        ["(b) In unusual circumstances", { by: ["extended", "extension_in_order", "determined_by_the_longest"] }],
        ["(c) As used in this section", { by: ["extension_in_order"] }],
      ]),
      ...parts({ law: LOCAL }, RECORDS_LOCAL_AGENCY, [
        ["As used", { by: ["agency"] }],
        [
          "(j) An entity",
          {
            nothing:
              "It adds certain private bodies. Whether one is such a body no question asks, so that the answer stays not known.",
          },
        ],
      ]),
      ...parts({ law: STATE }, RECORDS_STATE_AGENCY, [["(a) As used", { by: ["agency"] }]]),
      ...s1.parts,
    ],
    examples: [
      {
        says: "Determined in time. Whether the person was told promptly has no measure, and what the answer says of when the records come is not asked here.",
        reads: ordinary,
        comes: "undetermined",
      },
      {
        says: "The agency's whole file holds an acknowledgment and nothing else.",
        reads: { ...ordinary, determined: "no", determined_by_the_longest: "no" },
        comes: "not_followed",
      },
      {
        says: "No determination, though a notice extended the time, and the longest extension has ended too.",
        reads: { ...ordinary, determined: "no", extended: "yes", determined_by_the_longest: "no" },
        comes: "not_followed",
      },
      {
        says: "Determined late, within an extension whose notice is in order on its face.",
        reads: { ...ordinary, determined: "no", extended: "yes" },
        comes: "undetermined",
      },
      { says: "The request went to the superior court.", reads: { ...ordinary, agency: "no" }, comes: "asked_nothing" },
      {
        says: "No determination, and an order of the Governor had suspended the section.",
        reads: { ...ordinary, determined: "no", determined_by_the_longest: "no", suspended: "yes" },
        comes: "asked_nothing",
      },
    ],
    disputed:
      "Which days are business days; which text governs a request pending on 1 January 2027; whether a request to inspect starts the days; whether a clarified request starts them anew, and what one taken back or left unclear asks; whether a determination made in time but told late meets (a); whether § 8571 reaches this section.",
  };
};

export const answerToARecordsRequest2026 = list(
  "ca-answer-to-a-records-request-2026",
  RECORDS_2026,
  "within 10 days",
  "no more than 14 days on",
  { from: "2026-01-01", to: "2026-12-31" },
  READ_2026,
);
export const answerToARecordsRequest2027 = list(
  "ca-answer-to-a-records-request-2027",
  RECORDS_2027,
  "within 10 business days",
  "no more than 14 business days on",
  { from: "2027-01-01", to: null },
  lawText("-", "-", "-", null).basis,
);
