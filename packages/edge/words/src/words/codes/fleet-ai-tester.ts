// The words of `fleet/ai-tester`'s codes.

import type * as AiTester from "@civicsmith/fleet-ai-tester";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<AiTester.EndedEarly | AiTester.TestFailed | AiTester.Unsealed>;

export const aiTester = vocabulary<Met>()({
  ceiling: "The spending limit was reached.",
  key_refused: "The provider refused the key.",
  credit_spent: "The account has no credit left.",
  key_absent: "There was no key to use.",
  keyholder_unreachable: "The part that holds keys did not answer.",
  model_unknown: "The provider has no such AI at this address.",
  provider_unreachable: "The provider could not be reached.",
  out_of_time: "The test ran out of time.",
  interrupted: "The test was interrupted.",
  form_refused: "The provider did not take questions in the form it documents.",
  account_limit: "The account may not send enough in a minute for this test.",
  stopped: "A member stopped the test.",
  tester_lost: "The program that runs the test was lost.",
  no_results_key: "This release has no way to seal results.",
  no_challenge: "Civicsmith's service gave nothing to seal the results against.",
  own_set: "The test used your team's own questions.",
  too_long: "The results are too long to send.",
});
