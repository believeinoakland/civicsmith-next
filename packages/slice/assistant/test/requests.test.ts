// What begins as a request to write something goes the way that an AI writes by, and every question to the papers.
import assert from "node:assert/strict";
import { test } from "node:test";
import { isRequest } from "../src/requests.ts";

const REQUESTS = [
  "Write a letter to the clerk.",
  "Hi, could you please summarise the minutes of May?",
  "Hello there! Compare the two bids",
  "I'd like you to translate this.",
  "We need you to shorten it",
  "Help me rewrite the second paragraph.",
  "Now draft a letter to the board.",
  "- Turn that into three sentences.",
  "And then make it shorter.",
  "Suggest two questions for the hearing.",
  // One such sentence is enough.
  "When did contract C-20 end? Write them a letter about it.",
  "The contract ended.\nplease reword the notice",
];
const QUESTIONS = [
  "Write-offs in 2051?",
  "Who wrote the letter of 3 May?",
  "What did the Board draft?",
  "Draft contract C-20: when does it end?",
  "Draft minutes of 3 May: who was there?",
  "Make and model of the two trucks?",
  "Create Kerr Towing LLC: who signed for it?",
  "I need to compare the bids: what are the prices?",
  "Can you tell me who won the tow-yard contract?",
  "List the contracts with Kerr Towing.",
  "Show me what the board decided.",
  // What stands in quotation marks is asked about.
  'What does "Write it down." mean in the minutes?',
  "Who said “Please draft a letter”?",
  "Translated notices: how many were sent?",
];

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("a sentence that begins by telling what to write makes a request, and a name or a quotation doesn't", () => {
  for (const words of REQUESTS) assert.ok(isRequest(words), words);
  for (const words of QUESTIONS) assert.ok(!isRequest(words), words);
});
