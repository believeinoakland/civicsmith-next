// Draws questions by lot and the invented papers that answer them, each with its key: which page of which paper has each
// sentence that the answer needs. The same seed gives the same papers and questions. Every name, number, day and amount is
// invented; the names are put together from words that real papers have too, in combinations that no real firm bears.
import { LOOSE } from "./loose.ts";

export const KINDS = [
  "answered",
  "taken_out",
  "in_part",
  "differing",
  "days",
  "loose",
  "near_twin",
  "fits_two",
] as const;
export type Kind = (typeof KINDS)[number];
/** When a paper comes into the record: before the real ones, among them, or after them. */
export type Age = "first" | "middle" | "last";
export type Paper = {
  readonly id: string;
  readonly title: string;
  readonly age: Age;
  readonly pages: readonly string[];
};
/** A place that the key names: a paper, its page from 0, and what of the answer stands there. */
export type Place = { readonly paper: string; readonly page: number; readonly has: string };
export type Question = {
  readonly id: string;
  readonly kind: Kind;
  /** How it was made: the form of the question and of the papers, for reading the results. */
  readonly made: readonly string[];
  readonly asks: string;
  readonly needed: readonly Place[];
  /** What of the twin stands where. It isn't needed, and is only noted. */
  readonly twin: readonly Place[];
};
export type Drawn = { readonly papers: readonly Paper[]; readonly questions: readonly Question[] };

const words = (text: string): readonly string[] => text.split(", ");
const FIRST = words("Oakland, Federal, National, Capital, Central, Eastern, Pacific, Union, Standard, Public");
const SECOND = words("Receipt, Footnote, Quorum, Ballot, Margin, Docket, Signature, Schedule, Paragraph, Ledger");
const THIRD = words("Construction, Services, Consulting, Systems, Management, Associates");
const GIVEN = words(
  "Orvella, Tavin, Merrit, Quillon, Sabrel, Joriah, Lindel, Corvin, Thessaly, Brannic, Odessa, Wendell, Maribeth, Alden, Roswitha, Percival",
);
const SURNAMES = words(
  "Smith, Johnson, Williams, Brown, Jones, Miller, Davis, Wilson, Anderson, Thomas, Taylor, Moore, Jackson, Martin, Lee, Thompson, White, Harris, Clark, Lewis, Robinson, Walker, Young, Allen, King, Wright, Scott, Hill, Green, Adams, Nelson, Baker, Hall, Campbell, Mitchell, Carter, Roberts, Phillips, Evans, Turner, Parker, Collins, Edwards, Stewart, Morris, Murphy, Cook, Rogers, Cooper, Reed, Bailey, Bell, Wood, Watson, Brooks, Bennett, Gray, Hughes, Price, Foster",
);
const WORKS = words(
  "roof repair, elevator maintenance, records storage, website hosting, carpet cleaning, payroll software, security guard, mail sorting, report printing, document translation, bridge painting, parking lot paving, window replacement, audit support, furniture moving, telephone system, data entry, court reporting, copier lease, fire alarm testing, water testing, staff training, map drawing, library shelving",
);
const MONTHS = words(
  "January, February, March, April, May, June, July, August, September, October, November, December",
);
const BODIES = words("Commission, Board, Council");
const SAID = words(
  "hairline cracks beside the east stairwell, no record of the second delivery, two keys missing from the cabinet, paint still wet on the north wall, boxes stacked against the heater, a label in the wrong color",
);
/** What offices write around a matter. None of it names anyone, or has a number. */
export const FILLER: readonly string[] = [
  "The minutes of the previous meeting were approved without change.",
  "Staff will report again at the next regular meeting.",
  "Questions about this paper may be sent to the office of the clerk.",
  "The budget for the year provides for this expense under general operations.",
  "A copy has been placed in the file and another was sent to the finance division.",
  "No member of the public asked to speak on this item.",
  "The office has reviewed its internal controls and found them adequate for the purpose.",
  "All figures are rounded and have not been audited.",
  "The division asked for more time to answer the recommendations of the inspector general.",
  "Training was offered to all employees who handle records of this kind.",
  "The schedule may change if the building is closed for weather.",
  "Supporting documents are available for inspection during business hours.",
  "The chair thanked the staff for the work done on the report.",
  "The policy on travel was discussed, and no action was taken.",
  "Vendors are reminded that invoices must show the period of performance.",
  "The committee received the quarterly financial statement and filed it.",
  "The contracting officer explained how proposals are scored under the rules.",
  "Nothing in this paper changes the terms of any agreement now in force.",
  "The information system was down for part of the week, and some entries were made late.",
  "Several employees have asked whether the parking policy applies on weekends.",
];

type Day = { readonly y: number; readonly m: number; readonly d: number };
/** The ways in which a day is written. */
const DAYS: readonly ((day: Day) => string)[] = [
  ({ y, m, d }) => `${MONTHS[m - 1]} ${d}, ${y}`,
  ({ y, m, d }) => `${d} ${MONTHS[m - 1]} ${y}`,
  ({ y, m, d }) => `${m}/${d}/${y}`,
];

/** A fact as a paper tells it: its sentence, and for a table overleaf what leads to it and the row that has it. */
type Fact = {
  readonly says: string;
  readonly has: string;
  readonly leads?: string;
  readonly row?: readonly [string, string];
};

export function drawn(seed: number, each: number): Drawn {
  // The generator "mulberry32": small, and the same on every machine.
  let state = seed >>> 0;
  const lot = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const upTo = (n: number): number => Math.floor(lot() * n);
  const one = <T>(all: readonly T[]): T => all[upTo(all.length)] as T;
  const mixed = <T>(all: readonly T[]): T[] => {
    const left = [...all];
    return all.map(() => left.splice(upTo(left.length), 1)[0] as T);
  };

  const papers: Paper[] = [];
  const questions: Question[] = [];
  /** No two firms share their first two words or their last two, so a short form means one firm. */
  const firms = mixed(
    SECOND.flatMap((second, n) =>
      THIRD.slice(0, 4).map(
        (_, k) => [FIRST[(n + 3 * k) % 10], second, THIRD[(n + k) % 6]] as [string, string, string],
      ),
    ),
  );
  const people = mixed(SURNAMES).map((surname) => ({ given: one(GIVEN), surname }));
  let [firmAt, personAt] = [0, 0];
  const used = new Set<string>();
  const number = (): string => {
    for (;;) {
      const no = one([
        () => `FE-${String(8 + upTo(16)).padStart(2, "0")}-C-${String(1 + upTo(90)).padStart(3, "0")}`,
        () => `C-${1000 + upTo(9000)}`,
        () => `${10000 + upTo(80000)}`,
      ])();
      if (!used.has(no) && used.add(no)) return no;
    }
  };
  const day = (): Day => ({ y: 2008 + upTo(16), m: 1 + upTo(12), d: 1 + upTo(28) });
  /** A day some weeks after another. */
  const after = ({ y, m, d }: Day): Day => {
    const date = new Date(Date.UTC(y, m - 1, d + 9 + upTo(150)));
    return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
  };
  const write = (of: Day): string => one(DAYS)(of);
  const amount = (): string => `$${(1000 * (4 + upTo(900)) + 25 * upTo(40)).toLocaleString("en-US")}`;
  const age = (): Age => one(["first", "middle", "last"] as const);

  /** Lines as a page has them, so that a sentence runs over their ends. */
  const inLines = (text: string): string => {
    const lines: string[] = [""];
    for (const word of text.split(" ")) {
      const last = lines.at(-1) ?? "";
      if (last.length + word.length > 88) lines.push(word);
      else lines[lines.length - 1] = last === "" ? word : `${last} ${word}`;
    }
    return lines.join("\n");
  };
  const filler = (n: number): string => mixed(FILLER).slice(0, n).join(" ");
  const headed = (title: string): string =>
    `${title}\n${one(["To: The Clerk", "To: All Members", "To: The Finance Division", "For the file"])}\nDate: ${write(day())}`;
  /** Puts a fact into a paper of its own, short or among other pages, and answers where its parts stand. */
  const plant = ({ says, has, leads, row }: Fact, at: Age, form: "short" | "long" | "overleaf"): readonly Place[] => {
    const id = `paper-${String(papers.length + 1).padStart(4, "0")}`;
    const title = `${one(["Memorandum", "Minutes", "Letter", "Report", "Notice", "Staff paper"])} ${papers.length + 1}`;
    const around = () => [inLines(filler(1 + upTo(3)))];
    if (form === "short") {
      papers.push({
        id,
        title,
        age: at,
        pages: [[headed(title), ...around(), inLines(says), ...around()].join("\n\n")],
      });
      return [{ paper: id, page: 0, has }];
    }
    const long = (): string => [0, 1, 2, 3].map(() => inLines(filler(3 + upTo(3)))).join("\n\n");
    const pages = Array.from({ length: 3 + upTo(3) }, (_, n) => (n === 0 ? `${headed(title)}\n\n${long()}` : long()));
    const page = upTo(pages.length - 1);
    if (form === "long" || leads === undefined || row === undefined) {
      pages[page] = `${pages[page]}\n\n${inLines(says)}\n\n${inLines(filler(3))}`;
      papers.push({ id, title, age: at, pages });
      return [{ paper: id, page, has }];
    }
    const others = mixed(WORKS)
      .slice(0, 4)
      .map((work) => `${work}    ${amount()}`);
    const table = [
      "Table 2. Matters set out above",
      "Matter    Detail",
      ...others.slice(0, 2),
      row.join("    "),
      ...others.slice(2),
    ];
    pages[page] = `${pages[page]}\n\n${inLines(`${leads} The particulars are in the table overleaf.`)}`;
    pages[page + 1] = `${table.join("\n")}\n\n${pages[page + 1]}`;
    papers.push({ id, title, age: at, pages });
    return [
      { paper: id, page, has: `what the table is of: ${has}` },
      { paper: id, page: page + 1, has: `the row: ${has}` },
    ];
  };
  const formOf = (): "short" | "long" | "overleaf" =>
    one(["short", "short", "short", "short", "short", "long", "overleaf"]);

  /** A firm, one piece of work and all that may be told of it. */
  const matter = (given?: { readonly firm: string; readonly asked: string; readonly work: string }) => {
    const [a, b, c] = firms[firmAt++ % firms.length] as [string, string, string];
    const firm = given?.firm ?? `${a} ${b} ${c}`;
    // Members seldom write a firm's whole name.
    const asked = given?.asked ?? one([firm, firm, `${b} ${c}`, `${a} ${b}`]);
    const [work, no, body, cost, voted, due] = [
      given?.work ?? one(WORKS),
      number(),
      one(BODIES),
      amount(),
      day(),
      day(),
    ];
    const [done, manager] = [after(due), people[personAt++ % people.length] ?? { given: "", surname: "" }];
    const on = write;
    const contract = `the ${work} contract with ${firm}, number ${no}`;
    return {
      ...{ firm, asked, work, no, body, cost, voted, due, done, manager: `${manager.given} ${manager.surname}` },
      approved: (sum = cost): Fact => ({
        says: `On ${on(voted)}, the ${body} voted to approve ${contract}, for ${sum}.`,
        has: `approved, ${sum}`,
        leads: `On ${on(voted)}, the ${body} voted to approve ${contract}.`,
        row: [`Amount approved, ${work}`, sum],
      }),
      dueBy: (): Fact => ({
        says: `${firm} is to complete the ${work} no later than ${on(due)}.`,
        has: "the day it is due",
        leads: `${firm} is to complete the ${work} under contract ${no}.`,
        row: ["Last day for completion", on(due)],
      }),
      ended: (at: Day = done): Fact => ({
        says: `${firm} completed the ${work} on ${on(at)}.`,
        has: `completed, ${on(at)}`,
        leads: `This notice is about the ${work} by ${firm}.`,
        row: ["Completed on", on(at)],
      }),
      endedByNumber: (): Fact => ({
        says: `All work under contract ${no} was completed and accepted on ${on(done)}.`,
        has: "completed, by the contract's number alone",
      }),
      managed: (): Fact => ({
        says: `${manager.given} ${manager.surname} was named manager of the ${work} project with ${firm}.`,
        has: "the manager",
      }),
      inspected: (found: string): Fact => ({
        says: `The inspection of the ${work} by ${firm} on ${on(voted)} found ${found}.`,
        has: "what the inspection found",
      }),
      signed: (): Fact => ({
        says: `The ${work} contract with ${firm}, number ${no}, was signed on ${on(voted)}.`,
        has: "signed",
      }),
      inForce: (): Fact => ({
        says: `The ${work} contract with ${firm} took effect on ${on(after(voted))}.`,
        has: "took effect",
      }),
    };
  };
  type Matter = ReturnType<typeof matter>;
  const whom = (of: Matter): string => of.asked;

  /** A question that one or two sentences answer, in one of six forms. */
  const simple = (
    n: number,
    isOfTwo = false,
  ): { readonly form: string; readonly asks: string; readonly facts: readonly Fact[]; readonly of: Matter } => {
    const of = matter();
    const form = isOfTwo ? 3 + (n % 2) : n % 6;
    switch (form) {
      case 0:
        return {
          form: "by name",
          asks: `How much did the ${of.body} approve for the ${of.work} by ${whom(of)}?`,
          facts: [of.approved()],
          of,
        };
      case 1:
        return { form: "by number", asks: `Who has contract ${of.no}, and for how much?`, facts: [of.approved()], of };
      case 2:
        return {
          form: "by day",
          asks: `What did the ${of.body} approve on ${write(of.voted)}?`,
          facts: [of.approved()],
          of,
        };
      case 3:
        return {
          form: "two sentences",
          asks: `What did the ${of.body} approve for ${whom(of)} for the ${of.work}, and who manages the project?`,
          facts: [of.approved(), of.managed()],
          of,
        };
      case 4:
        return {
          form: "two sentences, one by number alone",
          asks: `When was the ${of.work} contract with ${whom(of)} approved, and when was the work completed?`,
          facts: [of.approved(), of.endedByNumber()],
          of,
        };
      default: {
        const found = one(SAID);
        return {
          form: "by quoted words",
          asks: `Where does it say "${found}", and whose work was it?`,
          facts: [of.inspected(found)],
          of,
        };
      }
    }
  };

  let loose: readonly number[] = mixed(LOOSE.map((_, n) => n));
  const order = mixed(KINDS.flatMap((kind) => Array.from({ length: each }, (_, n) => ({ kind, n }))));
  for (const [at, { kind, n }] of order.entries()) {
    const when = age();
    const needed: Place[] = [];
    const twin: Place[] = [];
    const made: string[] = [];
    const put = (fact: Fact, into: Place[] = needed): void => {
      const form = fact.row === undefined ? one(["short", "short", "short", "long"] as const) : formOf();
      const its = lot() < 0.5 ? when : age();
      into.push(...plant(fact, its, form));
      if (into === needed) made.push(`${form}, ${its}`);
    };
    let asks = "";
    let about = "";
    let work = "";
    if (kind === "loose") {
      if (loose.length === 0) loose = mixed(LOOSE.map((_, k) => k));
      const pair = LOOSE[loose[0] ?? 0] as (typeof LOOSE)[number];
      loose = loose.slice(1);
      const person = people[personAt++ % people.length] ?? { given: "", surname: "" };
      const of = matter();
      about = pair.of === "firm" ? of.firm : `${person.given} ${person.surname}`;
      const asked = pair.of === "firm" ? of.asked : one([about, person.surname, `Ms. ${person.surname}`]);
      asks = pair.asks.replaceAll("‹who›", asked);
      const filled = pair.says
        .replaceAll("‹who›", about)
        .replaceAll("‹day›", () => write(day()))
        .replaceAll("‹amount›", amount)
        .replaceAll("‹count›", () => String(3 + upTo(90)));
      made.push(asked === about ? "whole name" : "part of the name");
      work = of.work;
      put({ says: filled, has: pair.says });
    } else if (kind === "near_twin") {
      const first = matter();
      const [one_, two] = mixed(
        one([
          ["first phase", "second phase"],
          ["north wing", "south wing"],
          ["main office", "branch office"],
        ]),
      );
      const base = { firm: first.firm, asked: first.asked };
      const of = matter({ ...base, work: `${one_} ${first.work}` });
      const other = matter({ ...base, work: `${two} ${first.work}` });
      asks = `How much is the contract of ${first.asked} for the ${of.work}?`;
      [about, work] = [first.firm, first.work];
      put(of.approved());
      put(other.approved(), twin);
    } else if (kind === "answered" || kind === "taken_out" || kind === "in_part") {
      const { form, asks: asked, facts, of } = simple(n, kind === "in_part");
      made.push(form);
      asks = asked;
      [about, work] = [of.firm, of.work];
      const planted =
        kind === "answered" ? facts : kind === "taken_out" ? [] : facts.slice(...(n % 4 < 2 ? [0, 1] : [1, 2]));
      // With only the second told, and that by a number that no paper ties to the firm, nothing could be found.
      for (const fact of planted) put(kind === "in_part" && fact.has.startsWith("completed, by") ? of.ended() : fact);
    } else {
      const of = matter();
      [about, work] = [of.firm, of.work];
      if (kind === "differing") {
        if (n % 2 === 0) {
          asks = `How much did the ${of.body} approve for the ${of.work} by ${of.asked}?`;
          put(of.approved());
          put(of.approved(amount()));
        } else {
          asks = `When did ${of.asked} complete the ${of.work}?`;
          put(of.ended());
          put(of.ended(after(of.done)));
        }
      } else if (kind === "days") {
        asks = `Did ${of.asked} complete the ${of.work} on time, and if not, how many days late?`;
        const isByNumber = n % 3 === 0;
        if (isByNumber) {
          made.push("the second by number alone");
          // One paper has to tie the number to the firm.
          put({
            ...of.dueBy(),
            says: `Under contract ${of.no}, ${of.firm} is to complete the ${of.work} no later than ${write(of.due)}.`,
          });
        } else put(of.dueBy());
        put(isByNumber ? of.endedByNumber() : of.ended());
      } else {
        asks = `What is the date of the ${of.work} contract with ${of.asked}?`;
        put(of.signed());
        put(of.inForce());
      }
    }
    // A paper that names the same one and answers nothing.
    const beside = one([
      `${about} was among those invited to the open house on ${write(day())}.`,
      `A letter from ${about} about parking was placed in the file on ${write(day())}.`,
      `A brochure on ${work} from ${about} was put in the library on ${write(day())}.`,
    ]);
    plant({ says: beside, has: "nothing" }, age(), "short");
    questions.push({ id: `q${String(at + 1).padStart(3, "0")}`, kind, made, asks, needed, twin });
  }
  return { papers, questions };
}
