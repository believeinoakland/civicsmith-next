// The contract of `found/ai-exchange`, a first version for the trial of item 1312. It is on a branch, and in no product.

export * from "./src/brief.ts";
export { CODES, CODES_VERSION, type CodeName, type Finding, isFlaw, type Rank } from "./src/codes.ts";
export {
  begin,
  type Element,
  type Ended,
  formOf,
  type Kind,
  type Later,
  type Limits,
  type Message,
  next,
  type Outcome,
  outcomeOf,
  type Round,
  type State,
  take,
  type Values,
  type Version,
  valuesAfter,
  type Way,
} from "./src/exchange.ts";
export { type JsonValue, LEFT_OPEN, type Repair, type Shape } from "./src/read.ts";
export { otherwiseAt, otherwiseOf, type Reading, readingsIn } from "./src/readings.ts";
export { inLine, leadOf, type Sentence, sentencesOf, shownAs } from "./src/sentences.ts";
export {
  beginTwice,
  inOtherOrder,
  outcomeOfTwice,
  type Stage,
  stagesOf,
  type Twice,
  type TwiceKind,
  type TwiceOutcome,
  takeTwice,
} from "./src/twice.ts";
export {
  asksReadings,
  claimed,
  LOOKS,
  OF_MANY,
  POINTING,
  READ_WHOLE,
  readAs,
  SIDES,
  SORTS,
  twoReadings,
} from "./src/words.ts";
