// Fixtures: two made-up jurisdictions, Port Alder and Lakemont, as test profiles in the jurisdictions' shape, differing
// in every fact a content type reads; documents written in Port Alder's vocabulary; HTML captures; and the captured
// corpora the module is measured on (real published documents, kept as provenance, never as a place in code).

import { readFileSync } from "node:fs";
import {
  bodyLevels,
  combine,
  documentWordUses,
  get,
  list,
  type ProfileId,
  type View,
  validate,
} from "@civicsmith/found-jurisdictions";

/** The made-up places say their practice is every body's. */
export const EVERY_LEVEL = [...bodyLevels];

const p = (re: string, flags?: string) => (flags ? { re, flags } : { re });

/** The words the made-up places' clerks write, and the language they write in: those of the first held profile, whose
 *  documents the made-up ones were written after, each with the test basis. A register word names the first profile's
 *  systems, which the made-up places do not hold, so those are left out. */
export const CLERKS: Record<string, object[]> = (() => {
  const first = get("oakland-alameda" as ProfileId) as unknown as { vocabulary: Record<string, object[]> };
  const out: Record<string, object[]> = {};
  for (const key of Object.keys(documentWordUses))
    if (key !== "register_words" && first.vocabulary[key])
      out[key] = first.vocabulary[key].map((e) => ({ ...e, basis: "TEST" }));
  return out;
})();
const ENGLISH = { value: "en", basis: "TEST" };
const fact = (pattern: object, extra?: object) => ({ pattern, basis: "TEST", ...(extra || {}) });

/** Port Alder's code's section form, unlike the first profile's: `<chapter>-<section>`
 *  numbers, `(a)` then `(i)` subsections. */
export const PA_SECTIONS = {
  pac: { number: p("\\d{1,2}-\\d{2}"), separators: "-", markers: ["paren_letter", "roman"] },
};

export const PORT_ALDER = {
  id: "port-alder-test",
  name: "Port Alder (test)",
  covers: ["Town of Port Alder"],
  test: true,
  spaces: {
    enactment: {
      label: "Port Alder bylaws and orders",
      forms: [{ form: "serial", pattern: p("^0*(\\d{3,4})$"), normal: [{ group: 1 }], basis: "TEST" }],
      kinds: [
        { kind: "bylaw", prefix: p("bylaw\\s+(?:no\\.?\\s*)?", "i"), basis: "TEST" },
        { kind: "order", prefix: p("order\\s+(?:no\\.?\\s*)?", "i"), basis: "TEST" },
      ],
    },
  },
  systems: [{ origin: "pa-records", name: "Port Alder records", hosts: ["records.portalder.test"], basis: "TEST" }],
  language: ENGLISH,
  vocabulary: {
    ...CLERKS,
    furniture: [fact(p("^Town of Port Alder$")), fact(p("^Office of the Town Recorder$")), fact(p("^View Record$"))],
    bodies: [fact(p("(Harbor Commission|Select Board|Committee)\\s*$", "i"))],
    member_titles: [fact(p("^Selectperson"))],
    enactment_markers: [fact(p("T\\.B\\.S\\."))],
    codes: [
      {
        key: "pac",
        label: "P.A.C.",
        pattern: p("P\\.A\\.C\\.|Port Alder Code"),
        sections: PA_SECTIONS.pac,
        basis: "TEST",
      },
    ],
    file_numbers: [{ pattern: p("PA-\\d{3}"), system: "pa-records", basis: "TEST" }],
    report_titles: [fact(p("^MEMO TO THE (?:BOARD|COMMISSION)\\b"))],
    report_sections: [
      fact(p("^RECOMMENDATION\\b")),
      fact(p("^SUMMARY\\b")),
      fact(p("^COST\\b")),
      fact(p("^HISTORY\\b")),
      fact(p("^NEXT STEPS\\b")),
    ],
    recommendation_openers: [fact(p("The Manager advises that", "i"))],
    template_blanks: [fact(p("SPONSOR: \\[NAME\\]"))],
  },
  practice: { minutes_due_days: { value: 10, bodies: EVERY_LEVEL, basis: "TEST" } },
};

export const LAKEMONT = {
  id: "lakemont-test",
  name: "Lakemont (test)",
  covers: ["City of Lakemont"],
  test: true,
  spaces: {
    enactment: {
      label: "Lakemont ordinances",
      forms: [{ form: "serial", pattern: p("^(L\\d{3})$", "i"), normal: [{ group: 1, upper: true }], basis: "TEST" }],
      kinds: [{ kind: "ordinance", prefix: p("ordinance\\s+(?:no\\.?\\s*)?", "i"), basis: "TEST" }],
    },
  },
  systems: [{ origin: "lk-records", name: "Lakemont records", hosts: ["records.lakemont.test"], basis: "TEST" }],
  language: ENGLISH,
  vocabulary: {
    ...CLERKS,
    furniture: [fact(p("^City of Lakemont$"))],
    bodies: [fact(p("Lakemont Council\\s*$", "i"))],
    member_titles: [fact(p("^Alderman"))],
    codes: [{ key: "lmc", label: "L.M.C.", pattern: p("L\\.M\\.C\\."), basis: "TEST" }],
    file_numbers: [{ pattern: p("LK\\d{5}"), system: "lk-records", basis: "TEST" }],
    report_titles: [fact(p("^COUNCIL BRIEFING\\b"))],
    report_sections: [
      fact(p("^RECOMMENDATION\\b")),
      fact(p("^CONTEXT\\b")),
      fact(p("^BUDGET\\b")),
      fact(p("^RISKS\\b")),
    ],
    recommendation_openers: [fact(p("Officers propose that", "i"))],
  },
  practice: { minutes_due_days: { value: 30, bodies: EVERY_LEVEL, basis: "TEST" } },
};

/** The jurisdictions' combination of these profiles, each validated first. */
export function view(...profiles: object[]): View {
  for (const pr of profiles) {
    const v = validate(pr);
    if (!v.ok) throw new Error(`fixture profile is invalid: ${JSON.stringify(v.errors)}`);
  }
  const r = combine(profiles as never);
  if (!r.ok) throw new Error(`fixture views do not combine: ${JSON.stringify(r.errors)}`);
  return r.view;
}

/** A profile with its codes' section forms replaced; null removes a code's forms. */
export function withCodeSections(profile: typeof PORT_ALDER, sections: Record<string, object | null>): object {
  const out = structuredClone(profile) as { vocabulary: { codes: { key: string; sections?: object }[] } };
  out.vocabulary.codes = out.vocabulary.codes.map((c) => {
    if (!Object.hasOwn(sections, c.key)) return c;
    const { sections: _drop, ...rest } = c;
    const s = sections[c.key];
    return s ? { ...rest, sections: s } : rest;
  });
  return out;
}

const combined = (ids: string[]): View => {
  const r = combine(ids as never);
  if (!r.ok) throw new Error("fixture views do not combine");
  return r.view;
};
/** No local fact is known: a profile holding only the language its documents are written in and the words its clerks
 *  write, and no place's spaces, systems, bodies or forms. */
export const EMPTY: View = view({
  id: "words-only-test",
  name: "Words only (test)",
  covers: ["Nowhere"],
  test: true,
  language: ENGLISH,
  vocabulary: CLERKS,
});
/** No profile at all: not even the words a document is written in. */
export const NONE: View = combined([]);
/** Every non-test held profile, passed explicitly. */
export const HELD: View = combined(
  list()
    .filter((x) => !x.test)
    .map((x) => x.id),
);
/** The held test profile, whose policy series and header labels differ from the first profile's in every field. */
export const PE: View = combined(
  list()
    .filter((x) => x.test)
    .map((x) => x.id),
);
export const PA: View = view(PORT_ALDER);
export const LK: View = view(LAKEMONT);

/** An agenda: file numbers alone on their lines, item blocks, a masthead on every
 *  page, the jurisdiction's furniture between pages. */
export const PA_AGENDA = [
  "Tuesday, March 3, 2026",
  "Harbor Commission",
  "Agenda - FINAL",
  "Roll Call",
  "1",
  "Call To Order And Welcome",
  "PA-101",
  "Subject:",
  "Dock Fee Schedule",
  "From:",
  "Harbor Master",
  "Recommendation: Adopt the dock fee schedule for the season",
  "2.1",
  "PA-102",
  "Page 1",
  "Town of Port Alder",
  "Tuesday, March 3, 2026",
  "Agenda - FINAL",
  "Subject:",
  "Mooring Permits",
  "From:",
  "Selectperson Reyes",
  "Recommendation: Receive the report",
  "2.2",
  "PA-103",
  "Page 2",
  "Town of Port Alder",
  "Agenda - FINAL",
  "PA-101",
].join("\n");

/** Minutes: masthead at page rate, a motion with its vote, a roster, the frame. */
export const PA_MINUTES = [
  "Wednesday, March 4, 2026",
  "Harbor Commission",
  "Meeting Minutes - DRAFT",
  "The Harbor Commission Convened At 6:30 P.M.",
  "Ana Reyes, Bo Chen, and Cy Diaz",
  "Present",
  "3 -",
  "Dee Park",
  "Excused",
  "1 -",
  "3.1",
  "Subject:",
  "Dock Fee Schedule",
  "From:",
  "Harbor Master",
  "PA-101",
  "A motion was made by Ana Reyes, seconded by Bo Chen, that this matter be Approved. The motion carried by the following vote:",
  "Aye:",
  "Ana Reyes, Bo Chen, and Cy Diaz",
  "3 -",
  "Excused:",
  "Dee Park",
  "1 -",
  "Page 1",
  "Town of Port Alder",
  "Wednesday, March 4, 2026",
  "Harbor Commission",
  "Meeting Minutes - DRAFT",
  "3.2",
  "Subject:",
  "Mooring Permits",
  "PA-103",
  "This Informational Report be Received and Filed.",
  "Page 2",
  "Town of Port Alder",
  "Wednesday, March 4, 2026",
  "Harbor Commission",
  "Meeting Minutes - DRAFT",
  "There Being No Further Business, The Harbor Commission Adjourned The Meeting At 7:02 P.M.",
].join("\n");

/** A staff memo in the Port Alder template, citing a bylaw, the code and a file. */
export const PA_REPORT = [
  "MEMO TO THE BOARD",
  "TO: Select Board FROM: Town Manager SUBJECT: Mooring Fees DATE: March 1, 2026",
  "RECOMMENDATION",
  "Adopt Bylaw No. 2041 T.B.S. amending P.A.C. Section 4.12 to set mooring fees.",
  "SUMMARY",
  "The fees were last set by Order No. 1990, under file PA-117.",
  "COST",
  "None to the general fund.",
  "HISTORY",
  "See P.A.C. Section 4.12 and Bylaw No. 2041.",
  "Respectfully submitted,",
  "Town Manager",
].join("\n");

/** A bylaw: body above its own blank caption, recitals, the operative voice. */
export const PA_BYLAW = [
  "HARBOR COMMISSION",
  "BYLAW NO. ____ T.B.S.",
  "SPONSOR: [NAME]",
  "A BYLAW AMENDING THE TOWN CODE CHAPTER 4 TO SET MOORING FEES FOR THE TOWN HARBOR.",
  "WHEREAS, Order No. 1990 set the mooring fees; and",
  "WHEREAS, the fees no longer cover the harbor's costs; and",
  "NOW, THEREFORE, THE HARBOR COMMISSION DOES ORDAIN AS FOLLOWS:",
  "SECTION 1. P.A.C. Section 4.12 is hereby amended to read as set out below.",
].join("\n");

/** A directory: six addresses at one domain, a title line naming it. */
export const PA_DIRECTORY = [
  "Harbor Staff Directory",
  "Ana Reyes, Harbor Master  areyes@portalder.test  555-201-0001",
  "Bo Chen, Deputy  bchen@portalder.test  555-201-0002",
  "Cy Diaz, Clerk  cdiaz@portalder.test  555-201-0003",
  "Dee Park, Warden  dpark@portalder.test  555-201-0004",
  "Eli Moss, Ranger  emoss@portalder.test  555-201-0005",
  "Fay Lin, Engineer  flin@portalder.test  555-201-0006",
].join("\n");

/** A section of Port Alder's code, as its codifier would serve it. */
export const PA_CODE = [
  "4-12 Mooring fees.",
  "(a)",
  '"Mooring" means the berthing of a vessel at a town float.',
  "(b)",
  "Fees are set by order of the Harbor Commission, except as provided in 4-14.",
  "(i)",
  "A vessel under ten feet pays no fee.",
  "(ii)",
  "This section does not apply to town vessels.",
  "(Bylaw 2041, 2026)",
].join("\n");

/* ---- HTML captures, for the layered pipeline ---- */

const vs = (v: string): string => `<input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="${v}" />`;

/** A meeting calendar served by ASP.NET WebForms (CERTAIN), in the record vendor's
 *  page shape; `rows` are [id, body, "M/D/YYYY", status?, agendaId?, minutesId?]. */
export function calendarHtml(rows: (string | null)[][], { state = "abc", range = "This Month" } = {}): string {
  const tr = rows
    .map(
      ([id, body, date, status, ag, mi]) =>
        `<tr><td><a href="MeetingDetail.aspx?ID=${id}&amp;GUID=x">${body}${status ? " - " + status : ""}</a></td>` +
        `<td>${date}</td>` +
        `<td>${ag ? `<a href="View.ashx?M=A&amp;ID=${ag}">Agenda</a>` : "Not available"}</td>` +
        `<td>${mi ? `<a href="View.ashx?M=M&amp;ID=${mi}">Minutes</a>` : "Not available"}</td></tr>`,
    )
    .join("\n");
  return `<html><head><title>Calendar</title></head><body><form id="aspnetForm">${vs(state)}
<div id="ctl00_divTop">site header</div>
<main id="mainContent" role="main">
<input id="ctl00_lstYears_Input" value="${range}" />
<table>${tr}</table>
</main></form></body></html>`;
}

/** A client-rendered shell: an empty mount point, a framework marker, no prose. */
export function shellHtml(stamp = "1"): string {
  return (
    `<html><head><script src="/app.${stamp}.js"></script></head><body>` +
    `<div id="root"></div><script>window.__INITIAL_STATE__={}</script>` +
    "<!--" +
    "x".repeat(2400) +
    "-->" +
    `</body></html>`
  );
}

export const PE_POLICY = [
  "PORT ELLERY HARBOUR AUTHORITY",
  "HARBOUR STANDING ORDER",
  "Order No. 07/24",
  "Concerning: Mooring in the Inner Basin",
  "In force from: 3 March 2025",
  "Replaces: HSO 4/19",
  "Authority: Harbour Act s. 12",
  "Owner: Deputy Harbour Master",
  "Review by: XX March 26",
  "Reviewed every: 1 year",
  "Page 1 of 2",
  "I. PURPOSE",
  "This order sets out how vessels moor in the inner basin.",
  "II. APPLICABILITY",
  "This order applies to all vessels over 12 metres and to their masters.",
  "III. DEFINITIONS",
  "A. Inner Basin – the water inside the north breakwater.",
  "B. Master – the person in command of a vessel.",
  "IV. PROCEDURES",
  "Responsible Party Action",
  "Master 1. Request a berth no later than 24 hours before arrival.",
  "2. Report any damage within three (3) business days.",
  "Harbour Office 1. Confirm the berth.",
  "2. Inspect moorings annually.",
  "V. RECORDS",
  "A. The Harbour Office keeps each request for two years.",
].join("\n");

const json = (f: string): any => JSON.parse(readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8"));

/** Real published documents, as a text producer gave them. */
export const PUBLISHED: Record<string, { text: unknown }> = json("published-documents.json").documents;
export const DIRECTORIES: Record<string, { text: unknown }> = json("published-directories.json").documents;
export const CODIFIER = json("codifier.json");
export const POLICIES = json("policies.json");
export const ANSWERS = json("policies-answers.json").answers;
export const FRESH = json("policies-fresh.json");
export const FRESH_ANSWERS = json("policies-fresh-answers.json").answers;

// ---- the codifier's captures, as a text producer gives them ----

const decodeEntities = (s: string): string =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(Number.parseInt(n, 16)));
const clean = (h: string): string =>
  decodeEntities(h.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

/** A served document's paragraphs: its title, then one per HTML paragraph or table row, tags removed. */
export function paragraphsOf(doc: { Title: string; Content?: string }): { text: string; cls: string }[] {
  const out = [{ text: clean(doc.Title), cls: "title" }];
  for (const part of String(doc.Content ?? "").split(/(?=<p\b|<tr\b)|<\/p>|<\/tr>/i)) {
    const tag = /^<(?:p|tr)\b([^>]*)>/i.exec(part);
    const cls = tag ? /\bclass="([^"]*)"/.exec(tag[1] ?? "") : null;
    const text = clean(part);
    if (text) out.push({ text, cls: cls ? (cls[1] ?? "") : "" });
  }
  return out;
}

/** The text a reader is given for one served document: a document string and its paragraphs. */
export function textOf(doc: { Title: string; Content?: string }): {
  document: string;
  paragraphs: { para: number; text: string }[];
} {
  const ps = paragraphsOf(doc);
  return { document: ps.map((p) => p.text).join("\n"), paragraphs: ps.map((p, i) => ({ para: i, text: p.text })) };
}

/** Every served document of the codifier's captures, with its capture. */
export function servedDocuments(): { capture: any; doc: any }[] {
  const out: { capture: any; doc: any }[] = [];
  for (const c of CODIFIER.captures) for (const d of c.docs) out.push({ capture: c, doc: d });
  return out;
}
export const CODIFIER_ANSWERS = json("codifier-answers.json").documents;
export const SECTION_ANSWERS = json("policies-answers.json").sections;
