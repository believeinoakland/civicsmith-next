// Draft 6. Statement of economic interests on taking office, 30 days: Cal. Gov. Code § 87202(a), for 2026 and from 2027.
// The act is a person's taking of an office, and its day the day they took it. It is about a named person, and the
// Commission's regulations weren't read: no outcome of it is to be stated before they are.
import type * as rq from "../../contract.ts";
import {
  all,
  any,
  asked,
  back,
  dayOf,
  daysAfter,
  done,
  either,
  FOUNDING,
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
  paper,
  parts,
  plain,
  READ_2026,
  rule,
  suspension,
  yes,
} from "./make.ts";
import { STATEMENT_2026, STATEMENT_2027, STATEMENT_OFFICES, STATEMENT_STATE_OFFICER } from "./texts.ts";

const OFFICES = "offices_named";
const STATE = "state_officers_instead";
const CITED = "Cal. Gov. Code § 87202(a)(2), (3)";
const CERTIFICATE = plain("certificate", "the certificate of election or appointment");
const RECORD = plain("commissions_record", "the Fair Political Practices Commission's record of filings", [], true);
/** The Commission has been the filing officer for these offices since 1 January 2026 (§ 87500(a)(2)). Who was before wasn't
 *  read, so its record alone may not show a yearly statement of December 2025, nor one handed to a clerk since. */
const BOTH_RECORDS = plain(
  "both_records",
  "the Commission's record and the city's or county's own list of statements filed, together",
  [],
  true,
);
const CLERKS_LIST = plain("clerks_list", "the city's or county's own list of statements filed", [], true);
/** Only as the certificate's own title has it: an office's bare name on a paper may be that of whoever signed it. */
const titled = (offices: readonly string[]) =>
  offices.flatMap((o) => [`certificate of election as ${o}`, `certificate of appointment as ${o}`]);
/** Of those that § 87200 names. A chief administrative officer isn't here: where a city has a manager too, whose filing
 *  officer theirs is isn't said (§ 87500(a)(2)). */
const LOCAL_OFFICES = titled([
  "mayor",
  "city manager",
  "city attorney",
  "city treasurer",
  "member of the city council",
  "member of the planning commission",
  "member of the board of supervisors",
  "district attorney",
  "county counsel",
  "county treasurer",
]);
const STATE_OFFICES = titled([
  "governor",
  "lieutenant governor",
  "attorney general",
  "secretary of state",
  "state treasurer",
  "member of the state assembly",
  "member of the state senate",
]);
const THIRTY = either(...daysAfter(30, dayOf("assumed"), CITED));
const FILED = ["assuming office statement filed", "assuming office statement was filed"];
const YEARLY = ["annual statement filed", "annual statement was filed"];

/** A list of statements filed names the person and the office; one of 60 days before may be that of (a)(4). The person by
 *  one word of the last name, since a list may write it first ("Example, Ada"), or the first name otherwise. */
const inList = (list: rq.Settling, elsewise: readonly string[], none: string) =>
  oneFile(list, {
    from: back(60, "days", dayOf("assumed")),
    elsewise,
    terms: [
      { term: "person", calls: "the person's last name, or one word of it", needed: true, most: 1 },
      { term: "office", calls: "the office's name", needed: true, most: 5 },
    ],
    samples: [
      { term: "person", words: "Example, Ada, Marlow Harbor Seat, statement filed 29 January 2027", as: "Example" },
      {
        term: "office",
        words: "Ada Example, Marlow Harbor Seat, statement filed 29 January 2027",
        as: "Marlow Harbor Seat",
      },
    ],
    keeper: {
      by: plain(`${list.document}_answer`, "the filing officer's written answer", [], true),
      words: [`no ${none} statement was filed`],
    },
  });
const filed = (
  question: string,
  asks: string,
  settledBy: readonly rq.SettlingInTurn[],
  list: rq.Settling,
  where: string,
) =>
  asked(
    question,
    asks,
    [rule("shall file the statement"), rule("within 30 days of assuming office")],
    done(FILED, {
      test: { stands: "on_or_before", than: THIRTY },
      absence: inList(list, YEARLY, "assuming office"),
    }),
    settledBy,
    [
      `The statement was filed ${where} on {{day}}. The last day was {{than}}.`,
      `No statement on taking office by {{than}} stands in {{record}}.`,
      `Whether the statement was filed ${where} within 30 days is not known.`,
    ],
    [yes("Assuming office statement filed 29 January 2027"), nothing("Candidate statement filed 29 January 2027")],
  );

const s1 = suspension(
  "87202",
  "government code",
  ["Political Reform Act", "economic interests", "81000", "87200"],
  THIRTY,
);
const ordinary = {
  office: "yes",
  state_officer: "no",
  subject_to_confirmation: "no",
  same_office_before: "no",
  term_begun: "yes",
  filed: "yes",
  filed_with_the_clerk: "no",
  yearly_filed_before: "no",
  suspended: "no",
} as const;

const list = (id: string, text: string, stood: rq.LawText["stood"], basis: string): rq.RuleList => ({
  ...NOT_YET_READ,
  list: id,
  rule: {
    ...lawText("Cal. Gov. Code § 87202(a)", "Statement of economic interests on taking office", text, null),
    stood,
    basis,
  },
  laws: [
    { law: OFFICES, ...lawText("Cal. Gov. Code § 87200", "The offices", STATEMENT_OFFICES, "2012-09-27") },
    {
      law: STATE,
      ...lawText(
        "Cal. Gov. Code § 87202(b)",
        "State officers who take office in winter",
        STATEMENT_STATE_OFFICER,
        "2026-01-01",
      ),
    },
    s1.law,
  ],
  questions: [
    // 6.1
    asked(
      "office",
      "Is the office one that § 87200 names?",
      [
        rule("an office specified in Section 87200"),
        law(
          OFFICES,
          "mayors, city managers, city attorneys, city treasurers, chief administrative officers and members of city councils of cities",
        ),
        law(
          OFFICES,
          "members of the board of supervisors, district attorneys, county counsels, county treasurers, and chief administrative officers of counties",
        ),
        law(OFFICES, "members of planning commissions"),
        law(OFFICES, "other public officials who manage public investments"),
      ],
      named([...LOCAL_OFFICES, ...STATE_OFFICES]),
      [paper(CERTIFICATE)],
      [
        "The office is one that § 87200 names: “{{value}}”.",
        "The office is none that § 87200 names.",
        "Whether § 87200 reaches the office is not known.",
      ],
      [
        yes("Certificate of Election as Member of the City Council"),
        nothing("Certificate of Election as City Auditor"),
        nothing("The City Attorney"),
      ],
    ),
    // 6.1a
    asked(
      "state_officer",
      "Is it an elected state officer?",
      [law(STATE, "Every elected state officer")],
      named(STATE_OFFICES, LOCAL_OFFICES),
      [paper(CERTIFICATE)],
      [
        "The office is a state one: “{{value}}”.",
        "The office is a city's or a county's: “{{value}}”.",
        "Whether the office is an elected state one is not known.",
      ],
      [yes("Certificate of Election as Governor"), no("Certificate of Election as Member of the City Council")],
    ),
    open(
      "took_office_in_winter",
      "Did the state officer take office in December or January?",
      [law(STATE, "who assumes office during the month of December or January")],
      "form",
      ["in which month a day falls"],
      "In which month a state officer took office is not asked here.",
    ),
    // 6.2
    asked(
      "subject_to_confirmation",
      "Is the person subject to confirmation by the Senate or the Commission on Judicial Appointments?",
      [rule("who is subject to confirmation by the Commission on Judicial Appointments or the Senate")],
      named(
        ["subject to confirmation by the senate", "subject to confirmation by the commission on judicial appointments"],
        [
          "elected by the voters of the city",
          "elected by the voters of the county",
          "appointed by the city council",
          "appointed by the mayor",
          "appointed by the board of supervisors",
        ],
      ),
      [paper(FOUNDING)],
      [
        "The person is “{{value}}”.",
        "The person is not subject to such a confirmation: “{{value}}”.",
        "Whether the person is subject to confirmation is not known.",
      ],
      [no("Elected by the voters of the city"), yes("Subject to confirmation by the Senate")],
    ),
    open(
      "ten_days",
      "What of a person whose ten days run from the appointment or nomination?",
      [rule("no more than 10 days after the appointment or nomination")],
      "form",
      ["ten days from another day than that of taking office, which the draft leaves aside"],
      "The ten days of a person who must be confirmed are not asked here.",
    ),
    // 6.3
    asked(
      "assumed",
      "On what day did the person assume the office?",
      [rule("within 30 days of assuming office")],
      done(["took the oath of office", "was sworn in", "assumed office"], { once: true }),
      [paper(plain("oath", "the signed oath")), paper(MINUTES)],
      [
        "The person took office on {{day}}.",
        "The person took office on {{day}}.",
        "The day on which the person took office is not known.",
      ],
      [yes("Took the oath of office on 4 January 2027"), nothing("The oath is kept by the clerk.")],
    ),
    // 6.4
    asked(
      "same_office_before",
      "Did the person hold the same office the day before (re-elected)?",
      [rule("assuming office")],
      named(
        ["reelected", "re-elected", "incumbent", "second term"],
        ["newly elected", "newly appointed", "first term"],
      ),
      [paper(plain("list_of_members", "the body's list of members", [], true)), paper(CERTIFICATE)],
      [
        "The person held the same office before.",
        "The person did not hold the same office before.",
        "Whether the person held the same office the day before is not known.",
      ],
      [yes("Item 4: re-elected"), no("Item 4: newly elected")],
    ),
    // An oath may be taken weeks before the term begins.
    asked(
      "term_begun",
      "Had the term of office begun by the day of the oath?",
      [rule("within 30 days of assuming office")],
      {
        kind: "day",
        test: { stands: "on_or_before", than: dayOf("assumed") },
        called: ["term beginning", "term begins", "term began", "term of office begins", "term of office began"],
      },
      [paper(CERTIFICATE), paper(MINUTES), paper(FOUNDING)],
      [
        "The term began on {{day}}.",
        "The term began on {{day}}, after the oath.",
        "The day on which the term began is not known.",
      ],
      [{ words: "The term begins on 4 January 2027.", reads: { day: "2027-01-04" } }],
    ),
    open(
      "whether_assumed_then",
      "Does one assume office with a second term in it, or with an oath taken before the term begins?",
      [rule("assuming office")],
      "readings",
      [
        "each term is assumed anew, and with the oath",
        "one who stays in the office assumes none, and one who takes the oath early assumes it when the term begins",
      ],
      "Whether the person assumed the office on that day can be read in two ways.",
    ),
    // 6.5
    filed(
      "filed",
      "On what day was the statement filed with the Commission?",
      [paper(RECORD)],
      RECORD,
      "with the Commission",
    ),
    filed(
      "filed_with_the_clerk",
      "Was a statement handed to the city's or the county's clerk, or mailed, in time?",
      [
        paper(CLERKS_LIST),
        paper(plain("clerks_stamp", "the statement with the clerk's stamp")),
        paper(plain("postmark", "the postmark")),
      ],
      // Both: one mailed in time may stand in the Commission's record alone, by a later day.
      BOTH_RECORDS,
      "with the clerk",
    ),
    open(
      "paper_counts",
      "Does a statement on paper, or with a clerk, count as filed?",
      [rule("shall file the statement")],
      "readings",
      [
        "it counts as filed when it was handed in or mailed (§ 81007)",
        "only what goes into the Commission's electronic system counts as filed (§ 87500(a)(1))",
      ],
      "Whether a statement on paper or with a clerk counts as filed can be read in two ways.",
    ),
    // 6.6
    asked(
      "yearly_filed_before",
      "Did the person file a yearly statement for the same jurisdiction before taking office?",
      [rule("has filed, within 60 days prior to assuming office, a statement for the same jurisdiction")],
      done(YEARLY, {
        test: { stands: "before", than: dayOf("assumed") },
        absence: inList(BOTH_RECORDS, FILED, "annual"),
      }),
      [paper(RECORD), paper(CLERKS_LIST)],
      [
        "A yearly statement was filed on {{day}}.",
        "{{record}}, show no yearly statement in the 60 days before.",
        "Whether a yearly statement was filed before is not known.",
      ],
      [yes("Annual statement filed 1 December 2026")],
      "last",
    ),
    asked(
      "yearly_filed_in_60_days",
      "Was that in the 60 days before?",
      [rule("within 60 days prior to assuming office")],
      done(YEARLY, { test: { stands: "on_or_after", than: back(60, "days", dayOf("assumed")) } }),
      [paper(RECORD), paper(CLERKS_LIST)],
      [
        "The yearly statement was filed on {{day}}, no more than 60 days before.",
        "No yearly statement was filed in the 60 days before.",
        "Whether the yearly statement was filed in the 60 days before is not known.",
      ],
      [yes("Annual statement filed 1 December 2026")],
      "last",
    ),
    // "Asks nothing here": what the statement holds, another duty on the same paper.
    open(
      "the_rest",
      "Does the statement disclose what this text asks for?",
      [
        rule(
          "disclosing the person’s investments and the person’s interests in real property held on the date of assuming office",
        ),
      ],
      "form",
      ["whether the statement is whole and true"],
      "Whether the statement is whole and true is not asked here.",
    ),
    // S1
    s1.question,
  ],
  covers: all(
    is("office"),
    not(all(is("state_officer"), is("took_office_in_winter"))),
    any(not(is("subject_to_confirmation")), is("ten_days")),
    any(all(not(is("same_office_before")), is("term_begun")), is("whether_assumed_then")),
  ),
  kept: all(any(is("filed"), all(is("filed_with_the_clerk"), is("paper_counts"))), is("the_rest")),
  excepted: [
    {
      exception: "yearly_statement",
      quotes: [
        rule("The statement shall not be required if the person has filed, within 60 days prior to assuming office"),
      ],
      when: all(is("yearly_filed_before"), is("yearly_filed_in_60_days")),
      by: null,
    },
    s1.excepted,
  ],
  parts: [
    ...parts("rule", text, [
      ["(a) (1) A person who is elected", { by: ["office", "the_rest"] }],
      [
        "(2) A person who is elected",
        {
          by: ["assumed", "filed", "filed_with_the_clerk", "same_office_before", "term_begun", "whether_assumed_then"],
        },
      ],
      [
        "(3) A person who is appointed",
        { by: ["assumed", "filed", "filed_with_the_clerk", "subject_to_confirmation", "ten_days"] },
      ],
      [
        "(4) The statement shall not be required",
        { by: ["yearly_filed_before", "yearly_filed_in_60_days", "yearly_statement"] },
      ],
    ]),
    ...parts({ law: OFFICES }, STATEMENT_OFFICES, [["This article", { by: ["office"] }]]),
    ...parts({ law: STATE }, STATEMENT_STATE_OFFICER, [
      ["(b) Every elected state officer", { by: ["state_officer", "took_office_in_winter"] }],
      ["(1) The period covered", { nothing: "It says what the statement of such an officer covers." }],
    ]),
    ...s1.parts,
  ],
  examples: [
    {
      says: "A new council member takes the oath on 4 January 2027, and the Commission's record shows the statement filed on 29 January. What it discloses is not asked here.",
      reads: ordinary,
      comes: "undetermined",
    },
    {
      says: "The record shows none by 3 February, no earlier term, and no yearly statement since 5 November 2026.",
      reads: { ...ordinary, filed: "no" },
      comes: "not_followed",
    },
    {
      says: "None by 3 February, and a yearly statement for the City filed on 1 December 2026.",
      reads: { ...ordinary, filed: "no", yearly_filed_before: "yes", yearly_filed_in_60_days: "yes" },
      comes: "asked_nothing",
    },
    {
      says: "The person became City Auditor, an office that § 87200 doesn't name.",
      reads: {
        subject_to_confirmation: "no",
        same_office_before: "no",
        term_begun: "yes",
        filed: "no",
        suspended: "no",
      },
      comes: "undetermined",
    },
    {
      says: "Sworn in on 14 December 2026 for a term from 4 January 2027, and nothing filed 30 days after the oath.",
      reads: { ...ordinary, term_begun: "no", filed: "no" },
      comes: "undetermined",
    },
    {
      says: "A statement in time, but on paper with the clerk.",
      reads: { ...ordinary, filed: "no", filed_with_the_clerk: "yes" },
      comes: "undetermined",
    },
    {
      says: "None by 3 February, and an order of the Governor had suspended the section.",
      reads: { ...ordinary, filed: "no", suspended: "yes" },
      comes: "asked_nothing",
    },
  ],
  disputed:
    "Whether a second term in the same office, or an oath before the term begins, is “assuming office”; what the Commission's regulations, which weren't read, say of who manages public investments, of filing and of more time; whether § 8571 reaches this section.",
});

export const statementOnTakingOffice2026 = list(
  "ca-statement-on-taking-office-2026",
  STATEMENT_2026,
  { from: "2026-01-01", to: "2026-12-31" },
  READ_2026,
);
export const statementOnTakingOffice2027 = list(
  "ca-statement-on-taking-office-2027",
  STATEMENT_2027,
  { from: "2027-01-01", to: null },
  lawText("-", "-", "-", null).basis,
);
