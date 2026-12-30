// Draft 4. Review of a local emergency, every 60 days: Cal. Gov. Code § 8630(c). The duty comes back, and the form can't
// ask it of a whole emergency. So the act is one stretch of it, from its proclamation, its ratification or a review, and
// its day the day the stretch began: that no review came within 60 days of any such day shows that the rule wasn't
// followed, whatever came before and after. That it was followed throughout is never stated (`other_stretches`).
import type * as rq from "../../contract.ts";
import {
  all,
  any,
  asked,
  dayOf,
  daysAfter,
  done,
  either,
  everyMeeting,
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
  ownWords,
  paper,
  parts,
  plain,
  rule,
  suspension,
  yes,
} from "./make.ts";
import { EMERGENCY_PROCLAIMED, EMERGENCY_REVIEW, LOCAL_EMERGENCY } from "./texts.ts";

const PROCLAIMED = "emergency_proclaimed";
const DEFINED = "local_emergency_defined";
const CITED = "Cal. Gov. Code § 8630(c)";
const RESOLUTION = plain("resolution", "the governing body's signed resolution");
const PROCLAMATION = plain("proclamation", "the signed proclamation");
const CLERK = plain("clerks_certificate", "the clerk's certificate", [], true);
const ITS_PAPERS = plain(
  "its_papers",
  "the file of every proclamation and resolution on the emergency, each whole",
  [],
  true,
);

const proclaims = [
  "a local emergency is proclaimed",
  "a local emergency is hereby proclaimed",
  "proclaims a local emergency",
  "proclaims the existence of a local emergency",
];
const ratifies = [
  "the proclamation of a local emergency is ratified",
  "the proclamation of a local emergency is hereby ratified",
  "ratifies the proclamation of a local emergency",
  "ratified the proclamation of a local emergency",
];
const continues = [
  "the local emergency is continued",
  "the local emergency is hereby continued",
  "continues the local emergency",
  "continued the local emergency",
  "reviewed the need for continuing the local emergency",
  "the need for continuing the local emergency was reviewed",
];

const sixtyFrom = (question: string) => either(...daysAfter(60, dayOf(question), CITED));
const dayAfter = (question: string) => daysAfter(1, dayOf(question), CITED)[0] as rq.DayFrom;
const inMinutes = (from: rq.DayFrom, keeper: readonly string[]) =>
  everyMeeting(MINUTES, {
    from,
    keeper: { by: CLERK, words: keeper },
    ...ownWords(
      "emergency",
      "the emergency",
      ["emergency", "emergencies", "proclamation", "proclaimed", "declaration", "declared", "disaster", "8630"],
      "Report on the local emergency, received.",
      "emergency",
    ),
  });
const reviewedBy = (question: string, asks: string, from: string) =>
  asked(
    question,
    asks,
    [rule("review the need for continuing the local emergency"), rule("at least once every 60 days")],
    done(continues, {
      test: { stands: "on_or_before", than: sixtyFrom(from) },
      // The day itself began the stretch; the review that is asked for comes after it.
      absence: inMinutes(dayAfter(from), [
        "the need for continuing the local emergency was not reviewed",
        "did not review the need for continuing the local emergency",
      ]),
    }),
    [paper(RESOLUTION), paper(MINUTES)],
    [
      "The governing body reviewed the need to continue the emergency on {{day}}. The sixtieth day was {{than}}.",
      "The minutes show no review of the need to continue the emergency by {{than}}.",
      "Whether the governing body reviewed the need to continue the emergency within 60 days is not known.",
    ],
    [
      yes("On 3 March 2026 the local emergency is continued."),
      // A report merely received is no review that can be told.
      nothing("The report on the local emergency was received."),
    ],
  );

/** Due on the sixtieth day; from a ratification, which comes within seven days, no later than some days after that. */
const s1 = suspension(
  "8630",
  "government code",
  ["8550", "local emergency", "local emergencies"],
  either(sixtyFrom("began"), ...daysAfter(71, dayOf("began"), CITED).slice(0, 1)),
);
const ordinary = {
  proclaimed: "yes",
  by_official: "no",
  first_stretch: "yes",
  ended: "no",
  ends_by_itself: "no",
  reviewed: "yes",
  suspended: "no",
} as const;

export const reviewOfALocalEmergency: rq.RuleList = {
  ...NOT_YET_READ,
  list: "ca-review-of-a-local-emergency",
  rule: lawText(CITED, "Review of a local emergency, every 60 days", EMERGENCY_REVIEW, "2019-01-01"),
  part: null,
  laws: [
    {
      law: PROCLAIMED,
      ...lawText(
        "Cal. Gov. Code § 8630(a), (b)",
        "Who proclaims a local emergency",
        EMERGENCY_PROCLAIMED,
        "2019-01-01",
      ),
    },
    { law: DEFINED, ...lawText("Cal. Gov. Code § 8558(c)(1)", "“Local emergency”", LOCAL_EMERGENCY, "2023-01-01") },
    s1.law,
  ],
  questions: [
    // 4.1
    asked(
      "proclaimed",
      "Was a local emergency proclaimed under this law, by whom and when?",
      [
        law(
          PROCLAIMED,
          "A local emergency may be proclaimed only by the governing body of a city, county, or city and county",
        ),
        law(
          DEFINED,
          "“Local emergency” means the duly proclaimed existence of conditions of disaster or of extreme peril",
        ),
      ],
      done(proclaims),
      [paper(PROCLAMATION), paper(RESOLUTION)],
      [
        "A local emergency was proclaimed on {{day}}.",
        "No local emergency was proclaimed.",
        "Whether a local emergency was proclaimed is not known.",
      ],
      [yes("On 12 January 2026 a local emergency is proclaimed."), nothing("The storm is an emergency.")],
    ),
    // 4.1, by whom
    asked(
      "by_official",
      "Did an official proclaim it, and not the governing body?",
      [law(PROCLAIMED, "by an official designated by ordinance adopted by that governing body")],
      named(
        ["city administrator", "city manager", "county administrator", "director of emergency services"].flatMap(
          (who) => [`proclamation of the ${who}`, `the ${who} proclaims a local emergency`],
        ),
        // Not "resolution of the City Council", as the paper is headed too by which it ratifies an official's.
        ["city council", "board of supervisors"].flatMap((who) => [
          `the ${who} proclaims a local emergency`,
          `the ${who} hereby proclaims a local emergency`,
          `the ${who} hereby proclaims the existence of a local emergency`,
        ]),
      ),
      [paper(PROCLAMATION), paper(RESOLUTION)],
      [
        "An official proclaimed it: “{{value}}”.",
        "The governing body proclaimed it: “{{value}}”.",
        "Who proclaimed the emergency is not known.",
      ],
      [
        yes("Proclamation of the City Administrator"),
        no("The City Council hereby proclaims a local emergency."),
        nothing("Resolution of the City Council"),
      ],
    ),
    // 4.2
    asked(
      "designated",
      "If an official proclaimed it: did an ordinance designate that official?",
      [law(PROCLAIMED, "an official designated by ordinance")],
      done(
        ["city administrator", "city manager", "county administrator", "director of emergency services"].flatMap(
          (who) => [
            `the ${who} is designated to proclaim a local emergency`,
            `the ${who} is empowered to proclaim a local emergency`,
            `the ${who} may proclaim a local emergency`,
          ],
        ),
      ),
      [paper(plain("ordinance", "the ordinance that designates the official"))],
      [
        "An ordinance designates the official.",
        "No ordinance designates the official.",
        "Whether an ordinance designates the official is not known.",
      ],
      [yes("The City Administrator may proclaim a local emergency.")],
    ),
    // 4.3
    asked(
      "ratified",
      "If an official proclaimed it: when did the governing body ratify it?",
      [law(PROCLAIMED, "in excess of seven days unless it has been ratified by the governing body")],
      done(ratifies, {
        test: {
          stands: "on_or_before",
          than: either(...daysAfter(7, dayOf("proclaimed"), "Cal. Gov. Code § 8630(b)")),
        },
        absence: inMinutes(dayOf("proclaimed"), ["the proclamation of a local emergency was not ratified"]),
      }),
      [paper(RESOLUTION), paper(MINUTES)],
      [
        "The governing body ratified it on {{day}}.",
        "The minutes show no ratification by {{than}}.",
        "Whether the governing body ratified it within seven days is not known.",
      ],
      [yes("On 12 January 2026 the proclamation of a local emergency is ratified.")],
    ),
    // 4.3, the outcome: a late ratification; and none at all, which the form can't look for up to the day of the outcome
    open(
      "not_ratified_in_time",
      "Was there a local emergency after the seventh day, though it wasn't ratified by then?",
      [law(PROCLAIMED, "shall not remain in effect for a period in excess of seven days unless it has been ratified")],
      "readings",
      [
        "the emergency ended with the seventh day, and nothing revives it",
        "a later ratification revives it, and with it the duty to review it",
      ],
      "Whether an emergency not ratified within seven days went on can be read in two ways.",
    ),
    // 4.4
    asked(
      "ended",
      "Did the governing body terminate it within the 60 days?",
      [rule("until the governing body terminates the local emergency")],
      done(
        [
          "the local emergency is terminated",
          "the local emergency is hereby terminated",
          "terminates the local emergency",
          "terminated the local emergency",
          "the termination of the local emergency is proclaimed",
        ],
        {
          test: { stands: "on_or_before", than: sixtyFrom("began") },
          absence: inMinutes(dayAfter("began"), ["the local emergency was not terminated"]),
        },
      ),
      [paper(RESOLUTION), paper(plain("proclamation_of_end", "the proclamation of its end")), paper(MINUTES)],
      [
        "The governing body terminated the emergency on {{day}}.",
        "The minutes show no termination of the emergency by {{than}}.",
        "Whether the emergency was terminated within the 60 days is not known.",
      ],
      [yes("On 2 June 2026 the local emergency is terminated.")],
    ),
    // 4.4, an end that the papers set themselves, which no later act of the body would show
    asked(
      "ends_by_itself",
      "Does a paper that proclaimed, ratified or continued it set a day within the 60 on which it ends?",
      [rule("until the governing body terminates the local emergency")],
      done(["the local emergency expires", "the local emergency shall expire", "the local emergency ends"], {
        test: { stands: "on_or_before", than: sixtyFrom("began") },
        absence: oneFile(ITS_PAPERS, {
          from: dayOf("began"),
          keeper: { by: CLERK, words: ["no end was set for the local emergency"] },
          ...ownWords(
            "end",
            "an end",
            [
              "expire",
              "expires",
              "expiration",
              "until",
              "unless",
              "end",
              "ends",
              "remain in effect",
              "remains in effect",
              "in effect",
              "effective",
              "terminate",
              "terminates",
              "termination",
              "days",
            ],
            "The local emergency expires on 11 February 2026.",
            "expires",
          ),
        }),
      }),
      [paper(PROCLAMATION), paper(RESOLUTION)],
      [
        "By its own papers the emergency ended on {{day}}.",
        "{{record}} set no end within the 60 days.",
        "Whether its own papers set an end to the emergency within the 60 days is not known.",
      ],
      [yes("The local emergency expires on 11 February 2026."), nothing("The storm ended on 14 January 2026.")],
    ),
    open(
      "what_its_own_end_does",
      "Did the emergency end on the day that its own papers set?",
      [rule("until the governing body terminates the local emergency")],
      "readings",
      [
        "it ended on that day, and nothing was left to review",
        "only an act of the governing body on that day or later ends it",
      ],
      "Whether an emergency ends on the day that its own papers set can be read in two ways.",
    ),
    // "The stretches"
    asked(
      "began",
      "On what day did this stretch begin: with the proclamation, the ratification or a review?",
      [rule("at least once every 60 days")],
      done([...proclaims, ...ratifies, ...continues]),
      [paper(PROCLAMATION), paper(RESOLUTION), paper(MINUTES)],
      [
        "The stretch began on {{day}}.",
        "The stretch began on {{day}}.",
        "The day on which the stretch began is not known.",
      ],
      [yes("On 3 March 2026 the local emergency is continued.")],
    ),
    asked(
      "first_stretch",
      "Did this stretch begin with the proclamation?",
      [rule("at least once every 60 days")],
      named(proclaims, [...ratifies, ...continues]),
      [paper(PROCLAMATION), paper(RESOLUTION), paper(MINUTES)],
      [
        "The stretch began with the proclamation.",
        "The stretch began later than the proclamation.",
        "Whether the stretch began with the proclamation is not known.",
      ],
      [
        yes("On 12 January 2026 a local emergency is proclaimed."),
        no("On 3 March 2026 the local emergency is continued."),
      ],
    ),
    // 4.5
    reviewedBy(
      "reviewed",
      "Did the governing body review the need to continue it within 60 days of the stretch's beginning?",
      "began",
    ),
    reviewedBy(
      "reviewed_from_ratified",
      "Did the governing body review the need to continue it within 60 days of its ratification?",
      "ratified",
    ),
    open(
      "which_day_starts",
      "Do the first 60 days start with the official's proclamation, or with the ratification?",
      [rule("at least once every 60 days")],
      "readings",
      ["they start with the proclamation", "they start with the ratification"],
      "Whether the first 60 days start with the proclamation or the ratification can be read in two ways.",
    ),
    open(
      "other_stretches",
      "Was the need reviewed in every other stretch of the emergency too?",
      [rule("at least once every 60 days until the governing body terminates the local emergency")],
      "form",
      ["every stretch from the proclamation to the end, each no longer than 60 days"],
      "Whether the need was reviewed in every other stretch of 60 days is not asked here.",
    ),
    // S1
    s1.question,
  ],
  covers: all(
    is("proclaimed"),
    any(not(is("by_official")), all(is("designated"), any(is("ratified"), is("not_ratified_in_time")))),
    not(is("ended")),
    any(not(is("ends_by_itself")), is("what_its_own_end_does")),
  ),
  kept: all(
    any(
      is("reviewed"),
      all(is("first_stretch"), is("by_official"), is("reviewed_from_ratified"), is("which_day_starts")),
    ),
    is("other_stretches"),
  ),
  excepted: [s1.excepted],
  parts: [
    ...parts("rule", EMERGENCY_REVIEW, [
      [
        "(c) The governing body shall review",
        { by: ["reviewed", "reviewed_from_ratified", "began", "other_stretches"] },
      ],
      [" until the governing body terminates", { by: ["ended", "ends_by_itself", "what_its_own_end_does"] }],
    ]),
    ...parts({ law: PROCLAIMED }, EMERGENCY_PROCLAIMED, [
      ["(a) A local emergency", { by: ["proclaimed", "by_official", "designated"] }],
      ["(b) Whenever", { by: ["ratified", "not_ratified_in_time"] }],
    ]),
    ...parts({ law: DEFINED }, LOCAL_EMERGENCY, [["(c) (1)", { by: ["proclaimed"] }]]),
    ...s1.parts,
  ],
  examples: [
    {
      says: "Proclaimed by the Council itself on 12 January 2026, continued on 3 March, 50 days on. What came of every later stretch is not asked here.",
      reads: ordinary,
      comes: "undetermined",
    },
    {
      says: "Continued on 3 March 2026 and next on 19 May, 77 days on; the minutes of every meeting between show no review.",
      reads: { ...ordinary, first_stretch: "no", reviewed: "no" },
      comes: "not_followed",
    },
    {
      says: "Ended within 60 days of its proclamation.",
      reads: { ...ordinary, ended: "yes", reviewed: "no" },
      comes: "asked_nothing",
    },
    {
      says: "Proclaimed on 12 January 2026 to expire on 11 February, and never taken up again.",
      reads: { ...ordinary, ends_by_itself: "yes", reviewed: "no" },
      comes: "undetermined",
    },
    {
      says: "Proclaimed by the City Administrator on 5 January and never ratified.",
      reads: { ...ordinary, by_official: "yes", designated: "yes", ratified: "no", reviewed: "no" },
      comes: "undetermined",
    },
    {
      says: "Proclaimed by the City Administrator on 5 January, ratified on 12 January, first reviewed on 10 March: 64 days from the one, 57 from the other.",
      reads: {
        ...ordinary,
        by_official: "yes",
        designated: "yes",
        ratified: "yes",
        reviewed: "no",
        reviewed_from_ratified: "yes",
      },
      comes: "undetermined",
    },
    {
      says: "No review in 77 days, and an order of the Governor had suspended the section.",
      reads: { ...ordinary, reviewed: "no", suspended: "yes" },
      comes: "asked_nothing",
    },
  ],
  disputed:
    "What starts the first 60 days; what counts as a review; what a late ratification does; whether an emergency ends on a day that its own papers set; whether the days move for a holiday; whether § 8571 reaches this section.",
};
