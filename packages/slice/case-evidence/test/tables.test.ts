// The three things that go through states here, each walked through every move its table names.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONFIRM_TABLE,
  type ConfirmFacts,
  CREDIT_TABLE,
  type CreditFacts,
  confirmStands,
  creditStands,
  LOOK_TABLE,
  type LookFacts,
  lookStands,
} from "../src/standing.ts";

type Table = readonly {
  readonly reads: string;
  readonly next: readonly { readonly by: string; readonly to: readonly string[] }[];
}[];
/** Walks a table: from every state of the facts, each act must end where the row says, or, unnamed there, change
 *  nothing of what is read; and every row is met. */
function walk<Facts>(
  table: Table,
  reads: (facts: Facts) => string,
  all: readonly Facts[],
  acts: Readonly<Record<string, (facts: Facts) => readonly Facts[]>>,
): void {
  const met = new Set<string>();
  for (const facts of all) {
    const at = reads(facts);
    met.add(at);
    const { next } = table.find((row) => row.reads === at) ?? assert.fail(`no row reads ${at}`);
    for (const [act, does] of Object.entries(acts)) {
      const to = next.find(({ by }) => by === act)?.to ?? [at];
      for (const then of does(facts)) assert.ok(to.includes(reads(then)), `${at}, by ${act}: ${reads(then)}`);
    }
    for (const { by } of next) assert.ok(by in acts, `nothing here does "${by}"`);
  }
  assert.deepEqual([...met].sort(), table.map((row) => row.reads).sort());
}
const either = [true, false] as const;

// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:9xr2xx — Choose how I am named for my observation in a case
test("a credit is chosen, or kept from the last edition and asked for, or none", () => {
  const all = (["chosen", "gone", null] as const).flatMap((chose) =>
    either.flatMap((shownBefore) => either.map((asked): CreditFacts => ({ chose, shownBefore, asked }))),
  );
  walk<CreditFacts>(CREDIT_TABLE, creditStands, all, {
    chooseCredit: (facts) => [{ ...facts, chose: "chosen" }],
    askForCredits: (facts) => [{ ...facts, asked: true }],
    expunge: (facts) => [{ ...facts, chose: "gone" }],
  });
});

// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
test("what confirms a document is shown, waited for, asked for in vain, or not asked for as it now stands", () => {
  // Nothing is owed that was not asked for.
  const all = either
    .flatMap((asked) => either.flatMap((lacks) => either.map((owed): ConfirmFacts => ({ asked, lacks, owed }))))
    .filter(({ asked, owed }) => asked || !owed);
  const restated = () => [{ asked: false, lacks: true, owed: false }];
  walk<ConfirmFacts>(CONFIRM_TABLE, confirmStands, all, {
    // What nothing lacks is not asked for.
    readyEvidence: (facts) =>
      facts.lacks ? either.flatMap((lacks) => either.map((owed) => ({ asked: true, lacks, owed }))) : [facts],
    "the day ends": (facts) =>
      facts.lacks && facts.owed ? either.map((lacks) => ({ ...facts, lacks, owed: false })) : [facts],
    "it comes to travel as a copy": restated,
    "its timestamp is left out": (facts) => (facts.lacks ? [facts] : restated()),
  });
});

// canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
test("a look through a document counts until the document is read otherwise, and only where it says of lists", () => {
  const all = ([null, "first", "second"] as const).flatMap((over) =>
    either.map((saysOfLists): LookFacts => ({ over, now: "second", saysOfLists })),
  );
  walk<LookFacts>(LOOK_TABLE, lookStands, all, {
    checkHomeDetails: (facts) => [{ ...facts, over: facts.now, saysOfLists: true }],
    "the document is read otherwise": (facts) => [{ ...facts, now: "third" }],
  });
});
