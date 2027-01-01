// The made-up papers of Port Ellery, the made-up town of the product's own test profile. The town, its officers, its
// suppliers and every name here are invented, and every address is under `.example`, which nobody can own. LibreOffice
// and poppler make the files, so they are as a member would have them.
//   node --no-warnings here/papers.ts
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { INFECTED } from "./helpers.ts";
import { BRING_PLAIN, BRING_WORDS, BUDGET, fontsOfType1, LARGE, large, POTHOLE } from "./papers-to-bring.ts";
import { PAPERS, TO_BRING } from "./places.ts";

const page = (title: string, body: string): string =>
  `<html><head><meta charset="utf-8"><title>${title}</title></head><body style="font-family:'Liberation Serif'">${body}</body></html>`;
/** Paragraphs parted by an empty line; one that begins with `# ` is a heading. */
const text = (words: string): string =>
  words
    .trim()
    .split(/\n\s*\n/)
    .map((one) => (one.startsWith("# ") ? `<h2>${one.slice(2)}</h2>` : `<p>${one.replaceAll("\n", "<br>")}</p>`))
    .join("\n");

const BOARD = "The Selectboard of Port Ellery";
const minutes = (day: string, items: string): string => `
# Record of Proceedings

${BOARD}
Confirmed minutes of the sitting of ${day}, held in public at the Port Ellery Town Hall

The sitting opened at 7:00 pm.

In Attendance: Selectwoman Ilse Varga (in the chair), Selectman Osric Penhale, Selectman Bram Tolliver, Selectwoman Nell Achterberg

${items}

The sitting closed at 9:10 pm.

Confirmed by Hester Lund, Town Clerk
`;

const DOCUMENTS: Readonly<Record<string, { as: "pdf" | "docx"; words: string }>> = {
  "minutes-2026-09-14": {
    as: "pdf",
    words: minutes(
      "14 September 2026",
      `Item 4. Matter: The lease of Pier 7

The Harbour Master reported that the rent of Pier 7 had been lowered on 2 January 2026. Selectwoman Achterberg asked which vote had approved the lower rent. The Harbour Master said that no vote had been taken.

Item 5. Matter: Contract No. 2026-14 with Dray and Sons, for the decking of Pier 7

It was proposed by Selectman Penhale, supported by Selectman Tolliver, that the matter be approved. The proposal was agreed.
For: Varga, Penhale, Tolliver
Against: Achterberg

The board approved contract 2026-14 with Dray and Sons for a total price of £72,000.`,
    ),
  },
  "lease-pier-7": {
    as: "docx",
    words: `
# Lease of Pier 7

This lease is made on 1 April 2024 between the City of Port Ellery (the Landlord) and Saltworks Boat Hire Ltd (the Tenant).

1. The Landlord lets Pier 7 to the Tenant for ten years from 1 April 2024.

2. The Tenant shall pay a rent of £18,000 a year, in equal parts on the first day of each quarter.

3. The rent may be lowered only by a vote of the Selectboard at a public sitting.

Signed for the Landlord by Tobias Fenn, Harbour Master
Signed for the Tenant by Corin Vale, Director`,
  },
  "lease-pier-7-amendment": {
    as: "docx",
    words: `
# First Amendment to the Lease of Pier 7

This amendment is made on 2 January 2026 between the City of Port Ellery and Saltworks Boat Hire Ltd.

1. In clause 2 of the lease of 1 April 2024, "£18,000 a year" is replaced by "£12,000 a year", from 1 January 2026.

2. All else in the lease stands as it was.

Signed for the Landlord by Tobias Fenn, Harbour Master
Signed for the Tenant by Corin Vale, Director`,
  },
  "contract-2026-14": {
    as: "pdf",
    words: `
# Contract No. 2026-14

Between the City of Port Ellery (the Town) and Dray and Sons (the Supplier).

1. The Supplier shall replace the decking of Pier 7.

2. The total price of the works is £72,000.

3. The works shall be finished by 30 November 2026.

Signed on 1 September 2026
For the Town: Tobias Fenn, Harbour Master
For the Supplier: Wilf Dray`,
  },
  // A contract with its award, whose lines were paid at more than was promised.
  "contract-2025-31": {
    as: "pdf",
    words: `
# Contract No. 2025-31

Between the City of Port Ellery (the Town) and Marlow Rope Works (the Supplier).

Awarded by the Selectboard on 8 December 2025

1. The Supplier shall deliver the mooring lines for 2026.

2. The total price is £4,000.00.

For the Town: Tobias Fenn, Harbour Master
For the Supplier: Ada Brill`,
  },
  // Another man of the Harbour Master's name.
  "letter-kettle-lane-signs": {
    as: "pdf",
    words: `
Kettle Lane Signs, a private company
2 October 2026

To the Town Clerk

We put up the new signs at the gate of Pier 7 today. Our bill for £840.00 is with this letter.

Since our names are the same: I have nothing to do with the Harbour Office.

Tobias Fenn
Director of Kettle Lane Signs since 1 May 2021`,
  },
  "standing-order-14-26": {
    as: "pdf",
    words: `
HARBOUR STANDING ORDER
Order No. 14/26
Concerning: Closing a pier to the public
In force from: 1 April 2026
Replaces: 3/19
Authority: Bylaw No. 1241
Owner: Harbour Master
Review by: 1 April 2028

1. The Harbour Master shall not close a pier for more than 7 days unless notice has been posted at its gate for 14 days.

2. The Harbour Master may close a pier at once where there is danger to life.

3. Each closing shall be reported to the Selectboard within 10 business days.`,
  },
  "minutes-2026-03-09": {
    as: "pdf",
    words: minutes(
      "9 March 2026",
      `Item 3. Matter: Harbour Standing Order 14/26, on closing a pier to the public

It was proposed by Selectwoman Achterberg, supported by Selectman Tolliver, that the matter be adopted. The proposal was agreed.
For: Varga, Penhale, Tolliver, Achterberg

The board adopted Harbour Standing Order 14/26, in force from 1 April 2026.`,
    ),
  },
  "minutes-2026-11-09": {
    as: "pdf",
    words: minutes(
      "9 November 2026",
      `Item 6. Matter: Harbour Standing Order 14/26

It was proposed by Selectman Penhale, supported by Selectwoman Varga, that the matter be revoked. The proposal was agreed.
For: Varga, Penhale, Tolliver
Against: Achterberg

The board revoked Harbour Standing Order 14/26 from 10 November 2026.`,
    ),
  },
  "complaint-MC-26-0142": {
    as: "pdf",
    words: `
# In the Marlow County Court

Court file number MC-26-0142

Nell Orrin, plaintiff, against the City of Port Ellery, defendant

COMPLAINT, filed on 5 October 2026

1. The plaintiff sells fish at the gate of Pier 7.

2. On 3 August 2026 the Harbour Master closed Pier 7. No notice was posted at its gate.

3. The pier stayed closed for 21 days.

4. The plaintiff asks the court to order that the pier not be closed again without notice.`,
  },
  "order-MC-26-0142": {
    as: "pdf",
    words: `
# In the Marlow County Court

Court file number MC-26-0142

Nell Orrin, plaintiff, against the City of Port Ellery, defendant

ORDER, entered on 16 November 2026

1. The defendant shall file its answer to the complaint by 7 December 2026.

2. The defendant shall give the plaintiff its notices of closing for 2026 by 18 December 2026.

3. The motion for an order against closing the pier is set for a hearing on 21 January 2027.

Judge Leopold Strand`,
  },
  // The words of the made-up place's own list for this section, so that Civicsmith can look an act up against it.
  "bylaw-1231": {
    as: "docx",
    words: `
# Bylaw No. 1231: Contracts

In force from 1 May 2019

§ 21. Contracts over £50,000. No officer shall sign a contract for more than £50,000 unless the Selectboard has first approved it by a vote at a public sitting. This section does not apply to a contract that an emergency order of the Selectboard named before it was signed. The Town Clerk shall keep a copy of every contract so approved. [Bylaw 1231, 2019]`,
  },
  "clerks-certificate": {
    as: "pdf",
    words: `
Office of the Town Clerk
14 December 2026

I certify that I have looked through the Selectboard's minute book from 1 May 2017 to 1 September 2026 for contract 2026-14 with Dray and Sons. No vote was taken on it before 1 September 2026, and no emergency order was made that names it.

Hester Lund, Town Clerk`,
  },
  "bylaw-1241": {
    as: "docx",
    words: `
# Bylaw No. 1241: The Piers

THE BOARD ENACTS:

Clause 4. In this bylaw "pier" means a structure of the Town at which a vessel is moored.

Clause 5. The Harbour Master may lease a pier for up to ten years, except as provided in clause 5(a).

Clause 5(a). The rent of a leased pier shall not be lowered without a vote of the Selectboard at a public sitting.

Clause 6. The Harbour Master shall publish every lease of a pier within 30 days after it is signed.

Adopted by the Selectboard on 6 May 2019`,
  },
  "reply-refusing-letter": {
    as: "pdf",
    words: `
Office of the Town Clerk
26 November 2026

To Ann Teal

We refuse your application of 9 November 2026 for the letters between the Harbour Master and Saltworks Boat Hire Ltd. They are private to the tenant.

You may ask for an internal review within 30 days after the day of this notice.

Hester Lund, Town Clerk`,
  },
  "letter-of-the-harbour-master": {
    as: "pdf",
    words: `
Port Ellery Harbour Office
12 August 2026

To Hester Lund, Town Clerk

I closed Pier 7 on 3 August because the decking was loose. No notice was posted at the gate. I will report the closing to the Selectboard at its September sitting.

Tobias Fenn
Harbour Master`,
  },
};

const PAYMENTS = [
  ["Date", "Supplier", "Supplier number", "Contract number", "Ledger", "Nominal", "Sum", "For"],
  ["2026-09-04", "Dray and Sons", "S-00412", "2026-14", "210-04", "A-5310", "36000.00", "Pier 7 decking, first half"],
  ["2026-11-27", "Dray and Sons", "S-00412", "2026-14", "210-04", "A-5310", "36000.00", "Pier 7 decking, second half"],
  ["2026-12-04", "Dray and Sons", "S-00412", "2026-14", "210-04", "A-5310", "9500.00", "Pier 7 decking, extras"],
  ["2026-10-02", "Kettle Lane Signs", "S-00077", "", "210-04", "A-5330", "840.00", "Gate signs"],
  ["2026-10-30", "Marlow Rope Works", "S-00151", "2025-31", "210-04", "A-5320", "4125.50", "Mooring lines"],
];
/** 200 reports of potholes: 124 mended within the ten days that the town promises, 76 later. */
const REPORTS = [
  ["Report", "Street", "Reported", "Mended", "Days"],
  ...Array.from({ length: 200 }, (_, at) => {
    const days = at % 50 < 31 ? 2 + (at % 9) : 12 + (at % 40);
    const from = Date.UTC(2026, 0, 5) + at * 86_400_000;
    const day = (time: number): string => new Date(time).toISOString().slice(0, 10);
    const street = ["Ropewalk", "Tar Lane", "Capstan Street", "Bollard Row"][at % 4] ?? "";
    return [`R-${String(at + 1).padStart(4, "0")}`, street, day(from), day(from + days * 86_400_000), String(days)];
  }),
];
const CONFIDENCE = [
  ["Day", "Who told us", "What they saw"],
  ["2026-08-05", "a harbour hand", "The gate was locked and nothing was posted on it."],
  ["2026-08-19", "a harbour hand", "The Harbour Master said that the clerk was not to be told."],
];
const csv = (rows: readonly (readonly string[])[]): string =>
  `${rows.map((row) => row.map((cell) => (/[",]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell)).join(",")).join("\r\n")}\r\n`;

/** The harbour's estimates, a workbook whose totals are formulas; one total was typed in and is wrong. */
export type Rows = readonly (readonly (string | number)[])[];
const ESTIMATES: Rows = [
  ["Service", "Ledger", "Year 2025/26", "Year 2026/27", "Change"],
  ["Pier rents", "210-04", 54000, 48000, "=[.D2]-[.C2]"],
  ["Mooring fees", "210-04", 31000, 32500, "=[.D3]-[.C3]"],
  ["Grants", "210-07", 12000, 9000, "=[.D4]-[.C4]"],
  ["Total", "", "=SUM([.C2:.C4])", 91500, "=[.D5]-[.C5]"],
];
const cellOf = (value: string | number): string => {
  if (typeof value === "number") return `<table:table-cell office:value-type="float" office:value="${value}"/>`;
  if (value.startsWith("=")) return `<table:table-cell table:formula="of:${value}" office:value-type="float"/>`;
  return `<table:table-cell office:value-type="string"><text:p>${value}</text:p></table:table-cell>`;
};
const workbook = (rows: Rows): string =>
  `<?xml version="1.0" encoding="UTF-8"?><office:document xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:of="urn:oasis:names:tc:opendocument:xmlns:of:1.2" office:version="1.2" office:mimetype="application/vnd.oasis.opendocument.spreadsheet"><office:body><office:spreadsheet><table:table table:name="Harbour">${rows
    .map((row) => `<table:table-row>${row.map(cellOf).join("")}</table:table-row>`)
    .join("")}</table:table></office:spreadsheet></office:body></office:document>`;

const mail = (subject: string, day: string, words: string): string =>
  [
    "From: Hester Lund <clerk@port-ellery.example>",
    "To: Ann Teal <ann@ellery-watch.example>",
    `Subject: ${subject}`,
    `Date: ${day}`,
    `Message-ID: <${subject.toLowerCase().replaceAll(/[^a-z]+/g, "-")}@port-ellery.example>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    words.trim(),
    "",
  ].join("\r\n");

const PLAIN: Readonly<Record<string, string>> = {
  "payments-2026.csv": csv(PAYMENTS),
  "pothole-reports-2026.csv": csv(REPORTS),
  "told-in-confidence.csv": csv(CONFIDENCE),
  "invoice-infected.txt": `Invoice of Dray and Sons, £9,500.\n\n${INFECTED}\n`,
  "reply-with-records.eml": mail(
    "Your application for records of 2 November",
    "Mon, 16 Nov 2026 10:12:00 -0400",
    `Dear Ann Teal,

We received your application for records on 2 November 2026. The notices of closing for Pier 7 in 2026 are none: no notice was made.

Hester Lund, Town Clerk`,
  ),
  "reply-refusing.eml": mail(
    "Notice of refusal, your application of 9 November",
    "Thu, 26 Nov 2026 15:40:00 -0400",
    `Dear Ann Teal,

We refuse your application for the letters between the Harbour Master and Saltworks Boat Hire Ltd. They are private to the tenant.

You may ask for an internal review within 30 days after the day of this notice.

Hester Lund, Town Clerk`,
  ),
};

const potholes = (share: string, day: string): string =>
  `<!doctype html>${page(
    "Potholes",
    `<h1>Potholes</h1><p>The Town mends a pothole within 10 days after it is reported.</p>
<p>In 2026, ${share} of potholes were repaired in time.</p><p>This page was last changed on ${day}.</p>`,
  )}`;
const closings = (days: string, notice: string): string =>
  `<!doctype html>${page(
    "Closings",
    `<h1>Closings of the piers in 2026</h1><p>Pier 7 was closed on 3 August 2026 and stayed closed for ${days}.</p><p>${notice}</p>`,
  )}`;
const HTML = "text/html; charset=utf-8";
/** The town's website, by host and path; `then` is what a page says once it was changed. */
export const SITE: Readonly<Record<string, { readonly type: string; readonly first: string; readonly then?: string }>> =
  {
    "www.port-ellery.example/roads/potholes": {
      type: HTML,
      first: potholes("90%", "1 December 2026"),
      then: potholes("62%", "30 December 2026"),
    },
    "www.port-ellery.example/harbour/closings": {
      type: HTML,
      first: closings("21 days", "Notice was not posted."),
      then: closings("14 days", "Notice was posted at the gate."),
    },
    "www.port-ellery.example/": {
      type: HTML,
      first: `<!doctype html>${page("Port Ellery", `<h1>City of Port Ellery</h1><p><a href="/roads/potholes">Potholes</a></p><p><a href="/roads/works">Works on the roads</a></p>`)}`,
    },
    "www.port-ellery.example/roads/works": {
      type: HTML,
      first: `<!doctype html>${page(
        "Works on the roads",
        `<h1>Works on the roads in 2026</h1><p>In 2026, 50 potholes were reported in Tar Lane.</p>
<p>The list of which pothole is mended first is kept by the Town Clerk, and is given on request.</p>`,
      )}`,
    },
    "minutes.port-ellery.example/entry/914": {
      type: HTML,
      first: `<!doctype html>${page("Record of Proceedings, 14 September 2026", text(DOCUMENTS["minutes-2026-09-14"]?.words ?? ""))}`,
    },
    "minutes.port-ellery.example/robots.txt": { type: "text/plain", first: "User-agent: *\nAllow: /\n" },
    "www.port-ellery.example/robots.txt": { type: "text/plain", first: "User-agent: *\nAllow: /\n" },
  };

export const TYPES: Readonly<Record<string, string>> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv",
  txt: "text/plain",
  eml: "message/rfc822",
  jpg: "image/jpeg",
  zip: "application/zip",
  html: "text/html",
};

/** A photo, as far as a program can draw one: the gate of a pier, with nobody in it. */
const GATE = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#9fb4c4"/><rect y="560" width="1200" height="240" fill="#6b5a45"/>${Array.from(
  { length: 12 },
  (_, at) => `<rect x="${220 + at * 64}" y="240" width="26" height="380" fill="#3d3d3d"/>`,
).join(
  "",
)}<rect x="200" y="300" width="800" height="26" fill="#3d3d3d"/><rect x="480" y="340" width="240" height="120" fill="#e8e2d0"/><text x="516" y="414" font-size="48" font-family="Liberation Sans">PIER 7</text></svg>`;

/** A PDF of one page that holds a picture and nothing else. */
function scanOf(picture: Uint8Array, wide: number, high: number): Uint8Array {
  const drawn = "q 595 0 0 842 0 0 cm /P Do Q";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /P 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${drawn.length} >>\nstream\n${drawn}\nendstream`,
    Buffer.concat([
      Buffer.from(
        `<< /Type /XObject /Subtype /Image /Width ${wide} /Height ${high} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${picture.length} >>\nstream\n`,
      ),
      picture,
      Buffer.from("\nendstream"),
    ]),
  ];
  const pieces = [Buffer.from("%PDF-1.4\n")];
  const at: number[] = [];
  const length = (): number => pieces.reduce((sum, piece) => sum + piece.length, 0);
  for (const [index, one] of objects.entries()) {
    at.push(length());
    pieces.push(Buffer.from(`${index + 1} 0 obj\n`), Buffer.from(one as string), Buffer.from("\nendobj\n"));
  }
  const table = length();
  const rows = at.map((one) => `${String(one).padStart(10, "0")} 00000 n \n`).join("");
  pieces.push(
    Buffer.from(
      `xref\n0 6\n0000000000 65535 f \n${rows}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`,
    ),
  );
  return Buffer.concat(pieces);
}

function made(): void {
  const work = join(PAPERS, "work");
  for (const folder of [PAPERS, TO_BRING]) rmSync(folder, { recursive: true, force: true });
  mkdirSync(TO_BRING, { recursive: true });
  mkdirSync(work, { recursive: true });
  const office = (to: string, files: readonly string[], into = PAPERS) =>
    execFileSync(
      "soffice",
      [`-env:UserInstallation=file://${work}/profile`, "--headless", "--convert-to", to, "--outdir", into, ...files],
      { stdio: "ignore" },
    );
  const put = (name: string, words: string | Uint8Array): string => {
    writeFileSync(join(work, name), words);
    return join(work, name);
  };
  const html = (as: string, of = DOCUMENTS): string[] =>
    Object.entries(of)
      .filter(([, one]) => one.as === as)
      .map(([name, { words }]) => put(`${name}.html`, page(name, text(words))));
  office("pdf:writer_web_pdf_Export", html("pdf"));
  office("docx:MS Word 2007 XML", html("docx"));
  office("xlsx", [put("estimates-2026-27.fods", workbook(ESTIMATES))]);
  office("jpg", [put("pier-7-gate.svg", GATE)]);
  // A scan is a picture of a page: drawn from the letter, and put on a page again with no text.
  const letter = join(PAPERS, "letter-of-the-harbour-master.pdf");
  const [wide, high] = [1240, 1754];
  const size = ["-scale-to-x", String(wide), "-scale-to-y", String(high)];
  execFileSync("pdftoppm", [...size, "-jpeg", "-singlefile", letter, join(work, "scan")]);
  writeFileSync(join(PAPERS, "letter-scanned.pdf"), scanOf(readFileSync(join(work, "scan.jpg")), wide, high));
  rmSync(letter);
  for (const [name, words] of Object.entries(PLAIN)) writeFileSync(join(PAPERS, name), words);
  const bundle = ["lease-pier-7.docx", "lease-pier-7-amendment.docx", "payments-2026.csv"];
  execFileSync("python3", ["-I", "-m", "zipfile", "-c", "clerks-bundle.zip", ...bundle.map((one) => basename(one))], {
    cwd: PAPERS,
  });
  // ---- what each walker brings in by hand ----
  office("pdf:writer_web_pdf_Export", html("pdf", BRING_WORDS), TO_BRING);
  office("docx:MS Word 2007 XML", html("docx", BRING_WORDS), TO_BRING);
  office("xlsx", [put("budget-2026-27.fods", workbook(BUDGET))], TO_BRING);
  office("jpg", [put("pothole-tar-lane.svg", POTHOLE)], TO_BRING);
  for (const [name, words] of Object.entries(BRING_PLAIN)) writeFileSync(join(TO_BRING, name), words);
  writeFileSync(join(TO_BRING, LARGE), large());
  const zipped = ["ropes.txt", "gate-hours.txt"];
  execFileSync("python3", ["-I", "-m", "zipfile", "-c", "from-the-harbour-office.zip", ...zipped], { cwd: TO_BRING });
  for (const one of zipped) rmSync(join(TO_BRING, one));
  fontsOfType1(work, TO_BRING);
  rmSync(work, { recursive: true });
}

if (import.meta.filename === process.argv[1]) {
  made();
  console.log(`${PAPERS}\n${TO_BRING}`);
}
