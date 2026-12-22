// The roster suites' jurisdictions and documents. FIRST holds the roster words proposed for the first profile, each
// measured on the fixture documents; HARBOR is a made-up place in another vocabulary, so a test can show a reader
// following the jurisdiction it is given and nothing else; EMPTY holds no local words. Each names the language its
// documents are written in, whose words are the shared list's; NONE names none. The documents are real: rosters,
// charts and their look-alikes captured for the old roster reader, and copies of two corpora of staff directories and
// substance documents.
import type { CivicText } from "../contract.ts";
import { type Captured, fixture, flatten, jurisdictionOf } from "./support.ts";

const fact = (re: string, flags?: string, extra?: object) => ({
  pattern: flags ? { re, flags } : { re },
  basis: "TEST",
  ...(extra ?? {}),
});

const ENGLISH = { value: "en", basis: "TEST" };

export const FIRST = jurisdictionOf({
  language: ENGLISH,
  vocabulary: {
    roster_words: [
      fact("\\brosters?\\b", "i", { kind: "roster" }),
      fact("\\borgani[sz]ational\\s+chart\\b|\\borg\\.?\\s+chart\\b", "i", { kind: "chart" }),
    ],
    staff_titles: [
      fact(
        "(?:(?:Assistant|Deputy|Executive|Acting)\\s+)?(?:City Administrator|City Attorney|City Clerk(?: Staff)?|Director|Manager|Chief|Co-Chair|Vice Chair|Chair|Supervisor(?: I{1,3})?|Coordinator|Analyst(?: I{1,3})?|Inspector|Engineer|Custodian|Leader|Officer|Parliamentarian(?:\\(s\\))?|Accountant(?: I{1,3})?|Intern)",
      ),
    ],
    roster_headers: [
      fact("^(?:Full\\s+)?Name$", "i", { role: "name" }),
      fact("^(?:Job\\s+)?Title$|^Position$", "i", { role: "title" }),
      fact("^(?:Department|Division|Organi[sz]ation)$", "i", { role: "unit" }),
      fact("^Start(?:\\s+Date)?$", "i", { role: "start" }),
      fact("^End(?:\\s+Date)?$", "i", { role: "end" }),
      fact("^As\\s+of$", "i", { role: "as_of" }),
      fact("^Employee\\s+(?:ID|No\\.?|Number)$", "i", { role: "employee_id" }),
      fact("^(?:Phone|E-?mail|Address|Home\\s+Address)$", "i", { role: "contact" }),
    ],
  },
});

export const HARBOR = jurisdictionOf({
  language: ENGLISH,
  vocabulary: {
    roster_words: [
      fact("\\bregister of officers\\b", "i", { kind: "roster" }),
      fact("\\btable of organisation\\b", "i", { kind: "chart" }),
    ],
    staff_titles: [fact("Harbourmaster|Selectperson|Warden|Clerk of Works")],
    roster_headers: [
      fact("^Officer$", "i", { role: "name" }),
      fact("^Rank$", "i", { role: "title" }),
      fact("^Payroll No\\.?$", "i", { role: "employee_id" }),
      fact("^Telephone$", "i", { role: "contact" }),
    ],
  },
});

export const EMPTY = jurisdictionOf({ language: ENGLISH, vocabulary: {} });
export const NONE = jurisdictionOf({ vocabulary: {} });

type Doc = Captured & { readonly [k: string]: unknown };
export const ROSTER_DOCS: { documents: Record<string, Doc>; note: string } = fixture("roster/roster-documents.json");
export const FW20: { documents: Record<string, Doc> } = fixture("roster/fw20-staff-directory.json");
export const FW18: { documents: Record<string, Doc> } = fixture("roster/fw18-doctypes.json");

/** Every document the suites read, by a prefixed key: `r:` the roster corpus, `d:` the directories', `s:` the
 *  substance documents'. */
export function allDocs(): Record<string, Doc> {
  const out: Record<string, Doc> = {};
  for (const [k, v] of Object.entries(ROSTER_DOCS.documents)) out[`r:${k}`] = v;
  for (const [k, v] of Object.entries(FW20.documents)) out[`d:${k}`] = v;
  for (const [k, v] of Object.entries(FW18.documents)) out[`s:${k}`] = v;
  return out;
}

/** A document as a reader is handed it. */
export const docOf = (d: Captured): CivicText => flatten(d);
export const textOf = (d: Captured): string => (typeof d.text === "string" ? d.text : d.text.document);

/** The text of a budget volume of exactly `bytes`: tables of figures, headings that read like unit names, lines of
 *  title case and running prose, and no roster. */
export function budgetVolumeText(bytes: number): string {
  const block: string[] = [];
  for (let n = 0; n < 40; n++)
    block.push(
      n === 0
        ? "Section 4.2 Appropriations by Fund and Department for the Fiscal Year"
        : n === 1
          ? "Police Department   Public Works   General Purpose Fund   1,204"
          : n === 2
            ? "Alameda County Superior Court   Oakland Unified School District"
            : `${n}  Personnel services, contract services and supplies for the fiscal year are budgeted at ${(n * 7919) % 99991},${100 + n} dollars; see schedule ${n} of this volume for the detail of each line item.`,
    );
  const one = `${block.join("\n")}\n`;
  return one.repeat(Math.ceil(bytes / one.length)).slice(0, bytes);
}

/** The text of a real budget document's nine pages. */
export const budgetDocumentText = (): string =>
  (fixture("roster/budget-pages.json").pages as { text: string }[]).map((p) => p.text).join("\n");

/** A real document's text behind `lines` lines of preface. */
export function prefaced(key: string, lines: number): string {
  const preface: string[] = [];
  for (let n = 0; n < lines; n++)
    preface.push(
      n % 7 === 0
        ? `Chapter ${n / 7 + 1}: Policy and Budget Overview for the Fiscal Year`
        : `${n}. Revenue estimates, service levels and the fund balances are described in the schedules that follow this page ${n}.`,
    );
  const d = ROSTER_DOCS.documents[key];
  return `${preface.join("\n")}\n${d ? textOf(d) : ""}`;
}
