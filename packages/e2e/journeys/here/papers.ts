// The made-up papers of Port Ellery, the made-up town of the product's own test profile. The town, its officers, its
// suppliers and every name here are invented, and every address is under `.example`, which nobody can own. LibreOffice
// and poppler make the files, so they are as a member would have them.
//   node --no-warnings here/papers.ts
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { INFECTED } from "./helpers.ts";
import { PAPERS } from "./places.ts";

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

§ 21. Contracts over £50,000. No officer shall sign a contract for more than £50,000 unless the Selectboard has first approved it by a vote at a public sitting. This section does not apply to a contract that an emergency order of the Selectboard named before it was signed. The Town Clerk shall keep a copy of every contract so approved. [Bylaw 1231, 2019]

Adopted for the City of Port Ellery by its Selectboard on 1 May 2019`,
  },
  // What shows that the bylaw was in force on the day of the signing, and that the Harbour Master was under it then.
  "register-of-bylaws": {
    as: "docx",
    words: `
# Register of the Bylaws of the City of Port Ellery

Issued on 14 December 2026 by the Town Clerk

Bylaw No. 1231: Contracts. In force on 14 December 2026, as it was made.

The Harbour Master is an office of the City of Port Ellery.`,
  },
  "clerks-certificate": {
    as: "pdf",
    words: `
Office of the Town Clerk
14 December 2026

I certify that I have looked through the Selectboard's minute book for contract 2026-14 with Dray and Sons.

From 1 May 2017 to 1 September 2026 no vote was taken.

From 1 May 2017 to 1 September 2026 no emergency order was made.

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

/** The papers of the case (`case.ts`, and the walks that take them in hand), each thing that a screen cites on a line of its
 *  own. */
const OF_THE_CASE: typeof DOCUMENTS = {
  // Goes into an archive, and stands nowhere else.
  "contract-2026-14-signed": {
    as: "docx",
    words: `
# Contract No. 2026-14

Signed on 1 September 2026.

Between the City of Port Ellery (the Town) and Dray and Sons (the Supplier).

The Supplier shall replace the decking of Pier 7.

The total price of the works is £72,000.

The Supplier is a private company.

For the Town: Tobias Fenn, Harbour Master

For the Supplier: Wilf Dray`,
  },
  "certificate-2026-09-02": {
    as: "docx",
    words: `
2 September 2026.

I certify:

No vote was taken.

No emergency order was made.

Hester Lund, Town Clerk`,
  },
  "heard-at-the-harbour": {
    as: "docx",
    words: `
# What I was told at the harbour

The contract for the decking of Pier 7 was signed on 16 September 2026.`,
  },
  "told-of-the-decking": {
    as: "docx",
    words: `
# Told to us in confidence

The second load of boards for Pier 7 came a week late.`,
  },
  "response-harbour-master": {
    as: "docx",
    words: `
Port Ellery Harbour Office

To Ellery Watch

I contest your finding on contract 2026-14. The decking of Pier 7 was loose, and the works couldn't wait for a sitting of the Selectboard.

Tobias Fenn, Harbour Master`,
  },
  "letter-wilf-dray": {
    as: "docx",
    words: `
Wilf Dray

14 Capstan Street, Port Ellery

Telephone: 555 0142

To Ellery Watch

The works on Pier 7 began in time, and were done as the contract says.

Wilf Dray`,
  },
  "letter-of-a-lawyer": {
    as: "docx",
    words: `
Marrow and Pell, Lawyers

To Ellery Watch

We act for Dray and Sons. Take this down or we will sue.

Ida Marrow`,
  },
};
/** The papers that the seed doesn't hand in with the others: `case.ts` hands in some of them, and the first is for somebody
 *  outside to send. */
export const APART: readonly string[] = [
  "response-harbour-master.docx",
  "heard-at-the-harbour.docx",
  "told-of-the-decking.docx",
  "letter-wilf-dray.docx",
  "letter-of-a-lawyer.docx",
  "house.jpg",
];
/** The archive that holds the signed contract, and the contract's name in it. */
export const CONTRACT_FILE = { archive: "clerks-contract-file.zip", contract: "contract-2026-14-signed.docx" } as const;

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
const ESTIMATES: readonly (readonly (string | number)[])[] = [
  ["Service", "Ledger", "Year 2025/26", "Year 2026/27", "Change"],
  ["Pier rents", "210-04", 54000, 48000, "=[.D2]-[.C2]"],
  ["Mooring fees", "210-04", 31000, 32500, "=[.D3]-[.C3]"],
  ["Grants", "210-07", 12000, 9000, "=[.D4]-[.C4]"],
  ["Total", "", "=SUM([.C2:.C4])", 91500, "=[.D5]-[.C5]"],
];
const cell = (value: string | number): string => {
  if (typeof value === "number") return `<table:table-cell office:value-type="float" office:value="${value}"/>`;
  if (value.startsWith("=")) return `<table:table-cell table:formula="of:${value}" office:value-type="float"/>`;
  return `<table:table-cell office:value-type="string"><text:p>${value}</text:p></table:table-cell>`;
};
const workbook = (rows: typeof ESTIMATES): string =>
  `<?xml version="1.0" encoding="UTF-8"?><office:document xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:of="urn:oasis:names:tc:opendocument:xmlns:of:1.2" office:version="1.2" office:mimetype="application/vnd.oasis.opendocument.spreadsheet"><office:body><office:spreadsheet><table:table table:name="Harbour">${rows
    .map((row) => `<table:table-row>${row.map(cell).join("")}</table:table-row>`)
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
const ofTheHarbour = (...lines: readonly string[]): string =>
  `<!doctype html>${page("Contract No. 2026-14", `<h1>Port Ellery Harbour Office</h1>${lines.map((line) => `<p>${line}</p>`).join("\n")}`)}`;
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
    "www.port-ellery.example/harbour/contract-2026-14": {
      type: HTML,
      first: ofTheHarbour("Contract No. 2026-14 with Dray and Sons, for the decking of Pier 7."),
      then: ofTheHarbour(
        "14 December 2026",
        "I cancel contract No. 2026-14 with Dray and Sons.",
        "Tobias Fenn, Harbour Master",
      ),
    },
    "www.port-ellery.example/": {
      type: HTML,
      first: `<!doctype html>${page("Port Ellery", `<h1>City of Port Ellery</h1><p><a href="/roads/potholes">Potholes</a></p>`)}`,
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

/** Another: the door of a house, with its address on a plate. */
const HOUSE = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#b98f6f"/><rect y="700" width="1200" height="100" fill="#7d7d78"/><rect x="450" y="220" width="300" height="480" fill="#2f4a3c"/><rect x="380" y="90" width="440" height="90" fill="#f4f1e6"/><text x="400" y="150" font-size="40" font-family="Liberation Sans">14 CAPSTAN STREET</text></svg>`;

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
  rmSync(PAPERS, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const office = (to: string, files: readonly string[]) =>
    execFileSync(
      "soffice",
      [`-env:UserInstallation=file://${work}/profile`, "--headless", "--convert-to", to, "--outdir", PAPERS, ...files],
      { stdio: "ignore" },
    );
  const put = (name: string, words: string | Uint8Array): string => {
    writeFileSync(join(work, name), words);
    return join(work, name);
  };
  const html = (as: string): string[] =>
    Object.entries({ ...DOCUMENTS, ...OF_THE_CASE })
      .filter(([, one]) => one.as === as)
      .map(([name, { words }]) => put(`${name}.html`, page(name, text(words))));
  office("pdf:writer_web_pdf_Export", html("pdf"));
  office("docx:MS Word 2007 XML", html("docx"));
  office("xlsx", [put("estimates-2026-27.fods", workbook(ESTIMATES))]);
  office("jpg", [put("pier-7-gate.svg", GATE), put("house.svg", HOUSE)]);
  // A scan is a picture of a page: drawn from the letter, and put on a page again with no text.
  const letter = join(PAPERS, "letter-of-the-harbour-master.pdf");
  const [wide, high] = [1240, 1754];
  const size = ["-scale-to-x", String(wide), "-scale-to-y", String(high)];
  execFileSync("pdftoppm", [...size, "-jpeg", "-singlefile", letter, join(work, "scan")]);
  writeFileSync(join(PAPERS, "letter-scanned.pdf"), scanOf(readFileSync(join(work, "scan.jpg")), wide, high));
  rmSync(letter);
  for (const [name, words] of Object.entries(PLAIN)) writeFileSync(join(PAPERS, name), words);
  const zipped = (archive: string, files: readonly string[]) =>
    execFileSync("python3", ["-I", "-m", "zipfile", "-c", archive, ...files], { cwd: PAPERS });
  zipped("clerks-bundle.zip", ["lease-pier-7.docx", "lease-pier-7-amendment.docx", "payments-2026.csv"]);
  // Its second file is empty, and its name holds somebody's address and telephone number.
  const address = "14 Capstan Street 555 0142.txt";
  writeFileSync(join(PAPERS, address), "");
  zipped(CONTRACT_FILE.archive, [CONTRACT_FILE.contract, address]);
  for (const one of [CONTRACT_FILE.contract, address]) rmSync(join(PAPERS, one));
  rmSync(work, { recursive: true });
}

if (import.meta.filename === process.argv[1]) {
  made();
  console.log(PAPERS);
}
