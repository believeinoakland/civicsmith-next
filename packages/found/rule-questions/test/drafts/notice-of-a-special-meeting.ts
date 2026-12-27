// Draft 2. Call and notice of a special meeting, 24 hours: Cal. Gov. Code § 54956(a). The act is the meeting, and its day
// the meeting's. Hours are written as days: 24 hours before is before the day before.
import type * as rq from "../../contract.ts";
import {
  ACT,
  all,
  any,
  asked,
  back,
  done,
  either,
  hasWebsite,
  is,
  law,
  lawText,
  legislativeBody,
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
  placeOpen,
  plain,
  posted,
  postedOnline,
  rule,
  suspension,
  yes,
} from "./make.ts";
import { EMERGENCY_MEETING, SPECIAL_MEETING } from "./texts.ts";

const EMERGENCY = "emergency_meeting";
const NOTICE = plain("notice", "the call and notice as posted", ["notice"]);
const AGENDA = plain("agenda", "the agenda", ["agenda"]);
const s1 = suspension(
  "54956",
  "government code",
  ["Brown Act", "54950", "open meetings"],
  either(back(1, "days"), ACT),
);
const ONLINE = "posting a notice on the local agency’s internet website, if the local agency has one";
const NOT_ONLINE = ["the notice was not posted on the website", "the notice was never posted on the website"];

const ordinary = {
  legislative_body: "yes",
  special: "yes",
  held: "yes",
  emergency: "no",
  posted: "yes",
  place_open: "yes",
  has_website: "yes",
  posted_online: "yes",
  online_a_day_before: "yes",
  suspended: "no",
} as const;

export const noticeOfASpecialMeeting: rq.RuleList = {
  ...NOT_YET_READ,
  list: "ca-notice-of-a-special-meeting",
  rule: {
    ...lawText("Cal. Gov. Code § 54956(a)", "Notice of a special meeting, 24 hours", SPECIAL_MEETING, "2026-01-01"),
  },
  laws: [
    ...legislativeBody.laws,
    {
      law: EMERGENCY,
      ...lawText("Cal. Gov. Code § 54956.5(a), (b)(1)", "Emergency meetings", EMERGENCY_MEETING, "2026-01-01"),
    },
    s1.law,
  ],
  questions: [
    // 2.1
    {
      ...legislativeBody.question,
      quotes: [rule("the legislative body of a local agency"), ...legislativeBody.question.quotes],
    },
    // 2.2
    asked(
      "special",
      "Was it a special meeting?",
      [rule("A special meeting")],
      named(["special meeting"], ["regular meeting"]),
      [paper(NOTICE), paper(AGENDA)],
      [
        "The paper calls it a special meeting.",
        "The paper calls it a {{value}}.",
        "Whether it was a special meeting is not known.",
      ],
      [
        yes("Notice of Special Meeting of the City Council"),
        no("City Council Regular Meeting Agenda"),
        nothing("Notice of Adjourned Special Meeting"),
      ],
    ),
    // 2.3
    asked(
      "held",
      "Was it held?",
      [rule("the special meeting")],
      done(["was called to order", "was convened"], {
        // Not "was cancelled", which minutes say of an item or of another meeting too.
        undoneBy: ["is cancelled", "is canceled"],
        once: true,
      }),
      [paper(MINUTES), paper(plain("cancellation", "the clerk's notice of cancellation"))],
      ["The meeting was held.", "The meeting was cancelled.", "Whether the meeting was held is not known."],
      [yes("The special meeting was called to order at 6:00 p.m."), no("The special meeting is cancelled.")],
    ),
    // 2.4
    asked(
      "emergency",
      "Did a majority determine an emergency, and was the meeting held as an emergency meeting?",
      [
        law(
          EMERGENCY,
          "in the case of an emergency situation involving matters upon which prompt action is necessary due to the disruption or threatened disruption of public facilities",
        ),
        law(
          EMERGENCY,
          "may hold an emergency meeting without complying with either the 24-hour notice requirement or the 24-hour posting requirement of Section 54956 or both",
        ),
        law(EMERGENCY, "as determined by a majority of the members of the legislative body"),
      ],
      done(
        ["council", "board", "commission", "committee"].flatMap((body) => [
          `the ${body} determined that an emergency situation exists`,
          `the ${body} determined that an emergency exists`,
          `the ${body} determined that there was an emergency`,
        ]),
        {
          absence: oneFile(MINUTES, {
            // Of the meeting itself alone: its own minutes are the whole record.
            from: ACT,
            calls: "the approved minutes of that meeting",
            ...ownWords(
              "emergency",
              "an emergency",
              ["emergency"],
              "The council determined that an emergency exists.",
              "emergency",
            ),
          }),
        },
      ),
      [paper(MINUTES)],
      [
        "The minutes record that the body determined an emergency.",
        "{{record}} record no emergency.",
        "Whether the body determined an emergency is not known.",
      ],
      [
        yes("By vote the council determined that an emergency situation exists, ayes 6, noes 2."),
        nothing("The council discussed the emergency."),
      ],
    ),
    // 2.4, the outcome
    open(
      "what_the_emergency_lifts",
      "Did the 24 hours fall away by that determination?",
      [law(EMERGENCY, "due to the disruption or threatened disruption of public facilities")],
      "readings",
      [
        "the vote settles that there was an emergency, and with it that the 24 hours fall away",
        "the 24 hours fall away only where public facilities were disrupted or about to be, which the vote doesn't settle",
      ],
      "Whether the 24 hours fell away by the emergency can be read in two ways.",
    ),
    // 2.5
    open(
      "time_place_and_business",
      "What time, place and business does the notice name?",
      [rule("shall specify the time and place of the special meeting and the business to be transacted or discussed")],
      "form",
      ["the hour, the place and the items that a notice names, or that it names none"],
      "Which hour, place and business the notice names is not asked here.",
    ),
    // 2.6
    posted(
      "posted",
      "When, and where, was it posted?",
      [rule("at least 24 hours prior to the special meeting in a location")],
      "notice",
      24,
      back(1, "days"),
      back(6, "months"),
    ),
    // 2.7
    placeOpen([rule("freely accessible to members of the public")]),
    // 2.8
    hasWebsite([rule("if the local agency has one")]),
    postedOnline(
      "posted_online",
      "Was the notice put on the website before the meeting?",
      [rule(ONLINE)],
      "notice",
      { stands: "before", than: ACT },
      NOT_ONLINE,
    ),
    postedOnline(
      "online_a_day_before",
      "Was it put there at least 24 hours before the meeting?",
      [rule(ONLINE)],
      "notice",
      { stands: "before", than: back(1, "days") },
      [...NOT_ONLINE, "the notice was not posted on the website 24 hours before the meeting"],
    ),
    // 2.8, the outcome
    open(
      "websites_hours",
      "Do the 24 hours hold for the website too?",
      [rule("posted at least 24 hours prior to the special meeting in a location")],
      "readings",
      [
        "the notice stands on the website 24 hours before, as at the place",
        "(a)(1), which asks for the website, gives it no hour of its own, so before the meeting is enough",
      ],
      "Whether the 24 hours hold for the website too can be read in two ways.",
    ),
    // 2.9
    open(
      "other_business",
      "Do the minutes show business that the notice doesn't name?",
      [rule("No other business shall be considered")],
      "form",
      ["every matter of the minutes held against every item of the notice"],
      "Whether the minutes show business that the notice doesn't name is not asked here.",
    ),
    // "The rest of the section": another duty of the same call, on which the draft says nothing.
    open(
      "the_rest",
      "Was the notice delivered to each member and to the press, as this text asks besides?",
      [rule("shall be received at least 24 hours before the time of the meeting as specified in the notice")],
      "form",
      ["each member and each paper or station that asked for notice, when each received it, and who waived it"],
      "Whether each member and the press received the notice in time is not asked here.",
    ),
    // S1
    s1.question,
  ],
  covers: all(is("legislative_body"), is("special"), is("held")),
  kept: any(
    all(
      is("time_place_and_business"),
      is("posted"),
      is("place_open"),
      any(not(is("has_website")), all(is("posted_online"), any(is("online_a_day_before"), is("websites_hours")))),
      not(is("other_business")),
      is("the_rest"),
    ),
    all(is("emergency"), is("what_the_emergency_lifts")),
  ),
  excepted: [s1.excepted],
  parts: [
    ...parts("rule", SPECIAL_MEETING, [
      ["(a) (1) A special meeting may be called at any time", { by: ["legislative_body", "special", "the_rest"] }],
      ["posting a notice", { by: ["has_website", "posted_online", "websites_hours"] }],
      ["The notice shall be delivered", { by: ["the_rest"] }],
      ["The call and notice shall specify", { by: ["time_place_and_business"] }],
      ["No other business", { by: ["other_business"] }],
      ["The written notice may be dispensed with", { by: ["the_rest"] }],
      ["(2) The call and notice shall be posted", { by: ["posted", "place_open", "online_a_day_before"] }],
    ]),
    ...legislativeBody.parts,
    ...parts({ law: EMERGENCY }, EMERGENCY_MEETING, [
      ["(a) For purposes", { by: ["emergency"] }],
      ["(b) (1) Subject to paragraph (2)", { by: ["emergency", "what_the_emergency_lifts"] }],
    ]),
    ...s1.parts,
  ],
  examples: [
    {
      says: "A special meeting of Thursday 15 January 2026; the notice at the outdoor board and on the website on 13 January. The hour, the place and the business named are not asked here.",
      reads: ordinary,
      comes: "undetermined",
    },
    {
      says: "The same, but the clerk's answer says that the notice was posted less than 24 hours before the meeting.",
      reads: { ...ordinary, posted: "no" },
      comes: "not_followed",
    },
    {
      says: "Posted three hours before; the minutes record that six of eight members determined an emergency.",
      reads: { ...ordinary, posted: "no", emergency: "yes" },
      comes: "undetermined",
    },
    {
      says: "Never on the website, though the agency has one.",
      reads: { ...ordinary, posted_online: "no", online_a_day_before: "no" },
      comes: "not_followed",
    },
    {
      says: "The agenda's heading shows a regular meeting.",
      reads: { ...ordinary, special: "no" },
      comes: "asked_nothing",
    },
    {
      says: "Posted too late, and an order of the Governor had suspended the section.",
      reads: { ...ordinary, posted: "no", suspended: "yes" },
      comes: "asked_nothing",
    },
  ],
  disputed:
    "Whether the 24 hours reach the website; what an emergency vote settles; § 54956.5(b)(1), which lifts the 24 hours of notice and of posting, beside (d), which names the notice alone; whether § 8571 reaches this section.",
};
