// The list for P.E.B.L. § 21, a made-up bylaw of the made-up place of tests: a contract over an amount goes to the
// Selectboard first, unless an emergency order names it or a statute of its own frees it. Its record is the minutes, in
// which a contract may stand in a consent calendar that is adopted whole: such an item says nothing of a vote, so it is
// no silence, and `elsewise` holds no word that would make it one.
import type { ListData } from "../held.ts";

const contract = {
  document: "signed_contract",
  calls: "the signed contract",
  holds: ["signed"],
  fromBody: false,
  alone: true,
  ofOneAct: true,
  gives: "day",
};
const minutes = {
  document: "confirmed_minutes",
  calls: "the confirmed minutes of the sitting",
  holds: ["minutes of the sitting", "confirmed"],
  fromBody: false,
};
const beforeSigning = { stands: "before", than: { the: "act" } };
/** What the minute book would show. The rule asks for a vote first and not how long before, so the book is looked through
 *  from a day before the bylaw was made: nine years reach there from any day on which this wording stood. */
const minuteBook = {
  record: "minute_book",
  calls: "the Selectboard's minute book",
  listed: {
    document: "calendar_of_sittings",
    calls: "the Town Clerk's calendar of sittings",
    holds: ["calendar of sittings"],
    fromBody: true,
  },
  // Nothing says that the calendar for a year holds every sitting of it, one called at short notice too.
  yearly: false,
  each: minutes,
  from: { the: "before", count: 9, unit: "years", of: { the: "act" } },
  terms: [
    { term: "other_party", calls: "the other party's name", needed: true, most: 4 },
    { term: "contract_number", calls: "the contract's number", needed: true, most: 2 },
  ],
  samples: [
    { term: "other_party", words: "Item 7: contract 24-118 with Dray and Sons.", as: "Dray and Sons" },
    { term: "contract_number", words: "Item 7: contract 24-118 with Dray and Sons.", as: "24-118" },
  ],
};
const certificate = {
  document: "clerks_certificate",
  calls: "the Town Clerk's certificate",
  holds: ["I certify"],
  fromBody: true,
};
const putOff = ["continued to", "deferred to", "referred to", "withdrawn"];
const lost = ["rejected", "lost", "failed", "rescinded", "not approved", "not adopted", "not carried"];
const carried = ["approved", "adopted", "carried"];

export const contractsOver50000: ListData = {
  form: "civicsmith-rule-list/1",
  list: "port-ellery-contracts-over-50000",
  version: 1,
  place: "test-port-ellery",
  rule: {
    citation: "P.E.B.L. § 21",
    title: "Contracts over £50,000",
    text: "No officer shall sign a contract for more than £50,000 unless the Selectboard has first approved it by a vote at a public sitting. This section does not apply to a contract that an emergency order of the Selectboard named before it was signed. The Town Clerk shall keep a copy of every contract so approved.",
    printings: [
      "§ 21. Contracts over £50,000. No officer shall sign a contract for more than £50,000 unless the Selectboard has first approved it by a vote at a public sitting. This section does not apply to a contract that an emergency order of the Selectboard named before it was signed. The Town Clerk shall keep a copy of every contract so approved. [Bylaw 1231, 2019]",
    ],
    stood: { from: "2019-05-01", to: "2027-12-31" },
    basis: "TEST",
  },
  part: {
    key: "approval",
    speaksOf: "the vote before the contract was signed",
    notLookedAt: ["whether the Town Clerk kept a copy of the contract"],
  },
  laws: [
    {
      law: "town_contracts_act",
      citation: "Test Stat. § 4.9",
      title: "Contracts between public bodies",
      text: "A contract between a town and another public body needs no approval by the town's board.",
      printings: [],
      stood: { from: "2010-01-01", to: "2027-12-31" },
      basis: "TEST",
    },
  ],
  questions: [
    {
      question: "over_limit",
      asks: "Is the contract for more than £50,000?",
      quotes: [{ of: "rule", words: "a contract for more than £50,000" }],
      takes: {
        kind: "figure",
        stands: "over",
        limits: [{ from: null, limit: { value: "50000", sign: "+", precision: "exact", currency: "GBP" } }],
        // "Not to exceed" alone calls any sum so, an insurance's too.
        called: ["total price", "contract price", "pay a sum not to exceed", "pay a sum not exceeding"],
      },
      settledBy: [
        contract,
        {
          document: "officers_memorandum",
          calls: "the officer's memorandum to the Selectboard",
          holds: ["officer's memorandum"],
          fromBody: false,
          alone: false,
          ofOneAct: false,
          gives: "day",
        },
      ],
      several: "each",
      says: {
        yes: "The contract is for {{value}}. The rule covers those for more than {{limit}}.",
        no: "The contract is for {{value}}. The rule covers those for more than {{limit}}.",
        notKnown: "Whether the contract is for more than {{limit}} is not known.",
      },
      samples: [
        {
          words: "The total price of the works is £72,000.",
          reads: { figure: { value: "72000", sign: "+", precision: "exact", currency: "GBP" } },
        },
        {
          words: "The Town shall pay a sum not to exceed £48,000.",
          reads: { figure: { value: "48000", sign: "+", precision: "exact", currency: "GBP" } },
        },
        {
          words: "The total price is £48,000. With extras the Town shall pay a sum not to exceed £72,000.",
          reads: null,
        },
        { words: "The Supplier shall hold insurance for a sum not exceeding £1,000,000.", reads: null },
        { words: "The price is payable in two halves.", reads: null },
      ],
    },
    {
      question: "approved_first",
      asks: "Did the Selectboard approve the contract, by a vote at a public sitting, before it was signed?",
      quotes: [
        { of: "rule", words: "unless the Selectboard has first approved it by a vote at a public sitting" },
        { of: "rule", words: "No officer shall sign" },
      ],
      takes: {
        kind: "vote",
        carried,
        lost,
        once: false,
        share: null,
        test: beforeSigning,
        absence: {
          ...minuteBook,
          elsewise: putOff,
          keeper: { by: certificate, words: ["no vote was taken"] },
        },
      },
      settledBy: [{ ...minutes, alone: true, ofOneAct: false, gives: "day" }],
      several: "last",
      says: {
        yes: "The Selectboard approved the contract on {{day}}.",
        no: "The record shows no approval of the contract by the Selectboard before {{than}}.",
        notKnown: "Whether the Selectboard approved the contract before it was signed is not known.",
      },
      samples: [
        { words: "Item 7: contract with Dray and Sons, approved, 5 votes to 0.", reads: "yes" },
        { words: "Consent calendar, items 3 to 9: adopted, 5 votes to 0.", reads: "yes" },
        { words: "Item 7: contract with Dray and Sons, rejected, 2 votes to 3.", reads: "no" },
        { words: "Item 7: the contract with Dray and Sons was not approved.", reads: "no" },
        { words: "Consent calendar, item 7: contract with Dray and Sons.", reads: null },
        // What a contract is for can be anything, so words of it leave the passage unread, whatever else it says.
        { words: "Item 7: contract with Dray and Sons for the quay, approved, 5 votes to 0.", reads: null },
        { words: "Item 7: contract with Dray and Sons for the quay, rejected, 2 votes to 3.", reads: null },
      ],
    },
    {
      question: "named_in_order",
      asks: "Did an emergency order of the Selectboard name the contract before it was signed?",
      quotes: [
        { of: "rule", words: "a contract that an emergency order of the Selectboard named before it was signed" },
      ],
      takes: {
        kind: "done",
        words: ["emergency order"],
        // That none was made at one sitting undoes none made before, so "no emergency order" is no word of this.
        undoneBy: ["emergency order was revoked", "revoked", "revokes"],
        once: false,
        test: beforeSigning,
        absence: {
          ...minuteBook,
          // An item that tells of an ordinary vote on the contract, or of its being put off, tells of no order.
          elsewise: [...putOff, ...carried, ...lost, "no emergency order was made"],
          keeper: { by: certificate, words: ["no emergency order was made"] },
        },
      },
      settledBy: [
        {
          document: "emergency_order",
          calls: "the emergency order",
          holds: ["emergency order"],
          fromBody: false,
          alone: true,
          ofOneAct: false,
          gives: "day",
        },
        { ...minutes, alone: true, ofOneAct: false, gives: "day" },
      ],
      several: "last",
      says: {
        yes: "An emergency order of the Selectboard named the contract on {{day}}.",
        no: "The record shows no emergency order that named the contract before {{than}}.",
        notKnown: "Whether an emergency order named the contract before it was signed is not known.",
      },
      samples: [
        { words: "Emergency Order 4: the contract with Dray and Sons.", reads: "yes" },
        { words: "The emergency order was revoked.", reads: "no" },
        { words: "The order naming Dray and Sons was revoked.", reads: null },
        { words: "No emergency order was made.", reads: null },
        { words: "No emergency order was made for Dray and Sons.", reads: null },
        { words: "Emergency Order 4: the contract with Dray and Sons for the quay.", reads: null },
        { words: "The contract with Dray and Sons was urgent.", reads: null },
      ],
    },
    {
      question: "with_public_body",
      asks: "Is the other party to the contract a public body?",
      quotes: [{ of: { law: "town_contracts_act" }, words: "A contract between a town and another public body" }],
      takes: {
        kind: "named",
        yes: ["the supplier is a public body"],
        no: ["the supplier is a private company", "the supplier is a private person"],
      },
      settledBy: [contract],
      several: "each",
      says: {
        yes: "The contract names the other party as a public body.",
        no: "The contract names the other party as a private one.",
        notKnown: "Whether the other party is a public body is not known.",
      },
      samples: [
        { words: "The Supplier is a public body.", reads: "yes" },
        { words: "The Supplier is a public body of Marlow County.", reads: null },
        { words: "The Supplier is a private company.", reads: "no" },
        { words: "The Supplier is Dray and Sons.", reads: null },
      ],
    },
  ],
  covers: { question: "over_limit" },
  kept: { question: "approved_first" },
  excepted: [
    {
      exception: "emergency",
      quotes: [
        {
          of: "rule",
          words:
            "This section does not apply to a contract that an emergency order of the Selectboard named before it was signed.",
        },
      ],
      when: { question: "named_in_order" },
      by: null,
    },
    {
      exception: "between_public_bodies",
      quotes: [{ of: { law: "town_contracts_act" }, words: "needs no approval by the town's board" }],
      when: { question: "with_public_body" },
      by: "town_contracts_act",
    },
  ],
  parts: [
    {
      of: "rule",
      words:
        "No officer shall sign a contract for more than £50,000 unless the Selectboard has first approved it by a vote at a public sitting. ",
      is: "asked",
      by: ["over_limit", "approved_first"],
    },
    {
      of: "rule",
      words:
        "This section does not apply to a contract that an emergency order of the Selectboard named before it was signed. ",
      is: "asked",
      by: ["named_in_order", "emergency"],
    },
    {
      of: "rule",
      words: "The Town Clerk shall keep a copy of every contract so approved.",
      is: "not_looked_at",
      why: "It is a duty of the Town Clerk's once a contract is approved, and asks nothing of the signing.",
    },
    {
      of: { law: "town_contracts_act" },
      words: "A contract between a town and another public body needs no approval by the town's board.",
      is: "asked",
      by: ["with_public_body", "between_public_bodies"],
    },
  ],
  examples: [
    {
      says: "A contract for £72,000 with a private company, approved on 24 February and signed on 3 March.",
      reads: { over_limit: "yes", approved_first: "yes", named_in_order: "no", with_public_body: "no" },
      comes: "followed",
    },
    {
      says: "A contract for £72,000 with a private company, signed on 3 March with no vote and no order before it.",
      reads: { over_limit: "yes", approved_first: "no", named_in_order: "no", with_public_body: "no" },
      comes: "not_followed",
    },
    {
      says: "A contract for £48,000, signed with no vote.",
      reads: { over_limit: "no", approved_first: "no", named_in_order: "no", with_public_body: "no" },
      comes: "asked_nothing",
    },
    {
      says: "A contract for £72,000 that an emergency order named the day before, signed with no vote.",
      reads: { over_limit: "yes", approved_first: "no", named_in_order: "yes", with_public_body: "no" },
      comes: "asked_nothing",
    },
    {
      says: "A contract for £72,000 with Marlow County, signed with no vote and no order.",
      reads: { over_limit: "yes", approved_first: "no", named_in_order: "no", with_public_body: "yes" },
      comes: "asked_nothing",
    },
    {
      says: "A contract for £72,000 with a private company, named in a consent calendar whose adoption nobody laid.",
      reads: { over_limit: "yes", named_in_order: "no", with_public_body: "no" },
      comes: "undetermined",
    },
    {
      says: "A contract for £72,000 signed with no vote, on a day when the section was not in force.",
      reads: { over_limit: "yes", approved_first: "no", named_in_order: "no", with_public_body: "no" },
      stands: { in_force: "no" },
      comes: "asked_nothing",
    },
  ],
  writtenBy: "Ada Example",
  readings: [{ reader: "Ben Example", as: "member", organisation: null, on: "2026-09-01", version: 1 }],
  disputed: null,
  corrects: null,
};
