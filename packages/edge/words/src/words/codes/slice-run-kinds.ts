// The words of `slice/run-kinds`'s codes.

import type * as RunKinds from "@civicsmith/slice-run-kinds";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What the assistant may do in one piece of work, as a member is told before it starts. */
export const runKinds = vocabulary<Codes<RunKinds.ToolUse>>()({
  read: "Search and read what your team's Civicsmith holds",
  web: "Search the open web, and read public pages",
  capture: "Ask Civicsmith to capture a public page or file",
  propose_passage: "Propose passages worth citing",
  propose_connection: "Propose what a document has to do with a question, a theme or a case",
  propose_reading: "Propose what a document says, such as a date, an amount or a duty",
  propose_question: "Propose questions worth asking",
  propose_version: "Propose another version of what a question rests on",
  propose_hypothesis: "Propose a hypothesis",
  propose_step: "Propose steps for a member to do",
  propose_judgment: "Propose whether two sides contradict each other, or how they may differ",
  propose_comparison:
    "Propose what the rules require set beside what was done, and passages that may answer a rule's questions",
  propose_option: "Propose options for a plan",
  propose_account: "Propose words for a case's draft, or point out a sentence its evidence doesn't support",
  propose_for_action: "Propose what laws govern an action, its risk, its dates, or how a reply answers it",
  propose_for_filing: "Point out sentences in a text your team would send, or propose theories for your lawyer",
  propose_standing:
    "Propose something to follow or to gather regularly, or a search of a register or a match in it, for a member to act on",
  propose_guide: "Propose a reading guide",
  propose_calculation: "Propose a calculation, or what the columns of a table hold",
  propose_redaction: "Point out places in a document that may need redacting",
});

/** What a member asked the assistant for, as their own list of its work says it. */
export const runKindsAskedForIs = vocabulary<Codes<At<RunKinds.AskedFor, "is">>>()({
  ask: "A question",
  explain: "What a charge or a rule means",
  read: "What is worth citing in a document",
  check: "A check",
  pursue: "What bears on a question, for and against",
  objective: "What a project still lacks",
  step: "A step handed over",
  suggest: "What might be done next",
  interview: "Help to tell what happened",
  draft: "A draft",
  note: "A note on what a document says about a question",
  request: "Work that was waiting for a member",
});
