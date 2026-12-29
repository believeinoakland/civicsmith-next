// The list for P.E.B.L. § 22, a made-up bylaw of the made-up place of tests: a complaint is answered within a number of
// business days, and the answer is sent "promptly", for which nothing sets a measure. So its outcome is never that the
// rule was followed. The act is the answer; its day is counted from another's, on the town's own closed days.
import type { ListData } from "../held.ts";

const register = {
  document: "complaints_register",
  calls: "the Town Clerk's register of complaints",
  holds: ["register of complaints"],
  fromBody: false,
  ofOneAct: false,
  gives: "day",
};
const noMeasure = "The rule says that the answer is sent “promptly”, and no text sets a number of days for that.";

export const answersToComplaints: ListData = {
  form: "civicsmith-rule-list/1",
  list: "port-ellery-answers-to-complaints",
  version: 1,
  place: "test-port-ellery",
  rule: {
    citation: "P.E.B.L. § 22",
    title: "Answers to complaints",
    text: "The Town Clerk shall answer a written complaint within 10 business days after the day it is received. The answer shall be sent promptly to the person who complained. No answer is needed where the complaint was withdrawn.",
    printings: [],
    stood: { from: "2019-05-01", to: "2027-12-31" },
    basis: "TEST",
  },
  part: null,
  laws: [],
  questions: [
    {
      question: "received",
      asks: "On what day was the complaint received?",
      quotes: [{ of: "rule", words: "the day it is received" }],
      takes: { kind: "day", test: null, called: ["received", "received on"] },
      settledBy: [
        { ...register, alone: true },
        {
          document: "stamped_complaint",
          calls: "the complaint with the Town Clerk's stamp",
          holds: ["Town Clerk"],
          fromBody: false,
          alone: true,
          ofOneAct: true,
          gives: "day",
        },
      ],
      several: "each",
      says: {
        yes: "The complaint was received on {{day}}.",
        no: "The complaint was received on {{day}}.",
        notKnown: "The day on which the complaint was received is not known.",
      },
      samples: [
        { words: "Complaint 14, received 2 February 2026.", reads: { day: "2026-02-02" } },
        { words: "Complaint 14, about the harbour lights.", reads: null },
      ],
    },
    {
      question: "answered_in_time",
      asks: "Was it answered within 10 business days after the day it was received?",
      quotes: [
        { of: "rule", words: "shall answer a written complaint within 10 business days after the day it is received" },
      ],
      takes: {
        kind: "day",
        test: {
          stands: "on_or_before",
          than: {
            the: "deadline",
            rule: {
              rule: "complaint_answer",
              label: "answer to a complaint",
              units: "days",
              amount: 10,
              count: "business",
              direction: "forward",
              starts: "received",
              closures: "town",
              citation: "P.E.B.L. § 22",
              status: "researched",
              basis: "TEST",
            },
            from: { the: "question", question: "received" },
          },
        },
        called: ["dated", "answered", "answered on"],
      },
      settledBy: [
        {
          document: "answer",
          calls: "the Town Clerk's answer",
          holds: ["in answer to your complaint"],
          fromBody: false,
          alone: true,
          ofOneAct: true,
          gives: "day",
        },
        { ...register, alone: false },
      ],
      several: "each",
      says: {
        yes: "It was answered on {{day}}. The last day for that was {{than}}.",
        no: "It was answered on {{day}}. The last day for that was {{than}}.",
        notKnown: "Whether it was answered within 10 business days is not known.",
      },
      samples: [
        { words: "Dated 12 February 2026, in answer to your complaint.", reads: { day: "2026-02-12" } },
        { words: "In answer to your complaint, the lights are mended.", reads: null },
      ],
    },
    {
      question: "sent",
      asks: "On what day was the answer sent to the person who complained?",
      quotes: [{ of: "rule", words: "The answer shall be sent" }],
      takes: { kind: "day", test: null, called: ["sent", "sent on", "posted", "posted on"] },
      settledBy: [
        {
          document: "post_book",
          calls: "the Town Clerk's post book",
          holds: ["post book"],
          fromBody: false,
          alone: true,
          ofOneAct: false,
          gives: "day",
        },
      ],
      several: "each",
      says: {
        yes: "The answer was sent on {{day}}.",
        no: "The answer was sent on {{day}}.",
        notKnown: "The day on which the answer was sent is not known.",
      },
      samples: [
        { words: "Answer to complaint 14, posted on 20 February 2026.", reads: { day: "2026-02-20" } },
        { words: "Answer to complaint 14.", reads: null },
      ],
    },
    {
      question: "sent_promptly",
      asks: "Was the answer sent promptly?",
      quotes: [{ of: "rule", words: "promptly" }],
      takes: {
        kind: "judgment",
        beside: ["answered_in_time", "sent"],
        span: { from: "answered_in_time", to: "sent" },
      },
      settledBy: [],
      several: "each",
      says: { yes: noMeasure, no: noMeasure, notKnown: noMeasure },
      samples: [],
    },
    {
      question: "was_withdrawn",
      asks: "Was the complaint withdrawn?",
      quotes: [{ of: "rule", words: "where the complaint was withdrawn" }],
      takes: { kind: "named", yes: ["withdrawn by the complainant"], no: ["not withdrawn"] },
      settledBy: [{ ...register, alone: true }],
      several: "each",
      says: {
        yes: "The complaint was withdrawn.",
        no: "The complaint was not withdrawn.",
        notKnown: "Whether the complaint was withdrawn is not known.",
      },
      samples: [
        { words: "Complaint 14: withdrawn by the complainant.", reads: "yes" },
        { words: "Complaint 14: not withdrawn.", reads: "no" },
        { words: "Complaint 14: closed, not withdrawn.", reads: null },
        { words: "Complaint 14: closed.", reads: null },
      ],
    },
  ],
  covers: null,
  kept: { all: [{ question: "answered_in_time" }, { question: "sent_promptly" }] },
  excepted: [
    {
      exception: "withdrawn",
      quotes: [{ of: "rule", words: "No answer is needed where the complaint was withdrawn." }],
      when: { question: "was_withdrawn" },
      by: null,
    },
  ],
  parts: [
    {
      of: "rule",
      words: "The Town Clerk shall answer a written complaint within 10 business days after the day it is received. ",
      is: "asked",
      by: ["received", "answered_in_time"],
    },
    { of: "rule", words: "The answer shall be sent ", is: "asked", by: ["sent"] },
    { of: "rule", words: "promptly", is: "judgment", by: "sent_promptly" },
    {
      of: "rule",
      words: " to the person who complained. ",
      is: "asked",
      by: ["sent"],
    },
    {
      of: "rule",
      words: "No answer is needed where the complaint was withdrawn.",
      is: "asked",
      by: ["was_withdrawn", "withdrawn"],
    },
  ],
  examples: [
    {
      says: "A complaint of 2 February, answered on 12 February and sent on 20 February.",
      reads: { answered_in_time: "yes", was_withdrawn: "no" },
      comes: "no_measure",
    },
    {
      says: "A complaint of 2 February, answered on 2 March.",
      reads: { answered_in_time: "no", was_withdrawn: "no" },
      comes: "not_followed",
    },
    {
      says: "A complaint of 2 February, withdrawn on 9 February and answered on 2 March all the same.",
      reads: { answered_in_time: "no", was_withdrawn: "yes" },
      comes: "asked_nothing",
    },
    {
      says: "A complaint whose day of receipt no document gives.",
      reads: { was_withdrawn: "no" },
      comes: "undetermined",
    },
  ],
  writtenBy: "Ada Example",
  readings: [{ reader: "Ben Example", as: "member", organisation: null, on: "2026-09-01", version: 1 }],
  disputed: null,
  corrects: null,
};
