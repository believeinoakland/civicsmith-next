// The papers that a walker brings in by hand: the seed holds none of them. `papers.ts` makes them with the others, into a
// folder of their own (`TO_BRING`). `README.md` says which story takes which.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { INFECTED } from "./helpers.ts";
import type { Rows } from "./papers.ts";

const COURT = `
# In the Marlow County Court

Court file number MC-26-0142

Nell Orrin, plaintiff, against the City of Port Ellery, defendant`;

export const BRING_WORDS: Readonly<Record<string, { as: "pdf" | "docx"; words: string }>> = {
  // ---- story 1 ----
  "press-release-potholes": {
    as: "pdf",
    words: `
# Nine in ten potholes mended in time

City of Port Ellery
Press release of 2 December 2026

In 2026 the Town repaired 90% of potholes within 10 days after they were reported.

For more, ask the Town Clerk.`,
  },
  "invoice-marlow-rope-works": {
    as: "pdf",
    words: `
Marlow Rope Works
30 October 2026

To the City of Port Ellery

Contract No. 2025-31: mooring lines for 2026

Total: £4,125.50

Paid in full by the City of Port Ellery on 30 October 2026

Ada Brill`,
  },
  // ---- story 2 ----
  "second-order-MC-26-0142": {
    as: "pdf",
    words: `${COURT}

ORDER, entered on 14 December 2026

1. Until the hearing on 21 January 2027, Pier 7 shall not be closed unless notice was posted at its gate 14 days before.

2. The defendant, the City of Port Ellery, shall file with the court a list of every closing of Pier 7 since 1 January 2026 by 15 January 2027.

3. The plaintiff may reply to that list by 19 January 2027.

4. The power in clause 5 of Bylaw No. 1241 to lease a pier is not touched by this order.

Judge Leopold Strand`,
  },
  // ---- story 3 ----
  "our-letter-to-the-clerk": {
    as: "pdf",
    words: `
Ellery Watch
30 December 2026

To Hester Lund, Town Clerk

Please send us the list of which pothole in Tar Lane is mended first, for 2026.

Ann Teal`,
  },
  "fee-quote": {
    as: "pdf",
    words: `
Office of the Town Clerk
31 December 2026

To Ann Teal

We received your application of 30 December 2026 for the list of potholes in Tar Lane.

The fee for copying it is £45.00. We begin once it is paid.

Hester Lund, Town Clerk`,
  },
  // The seed's request went out on 2 November 2026; its answer came after the date for it.
  "late-reply-notices-of-closing": {
    as: "pdf",
    words: `
Office of the Town Clerk
21 December 2026

To Ann Teal

This answers your application of 2 November 2026 for every notice of closing for Pier 7 in 2026.

We looked in the files of the Harbour Office. No notice of closing was made in 2026.

Hester Lund, Town Clerk`,
  },
  // ---- story 4 ----
  "gate-keeper-statement": {
    as: "docx",
    words: `
# What the gate keeper wrote down

The gate of Pier 7 was locked on 3 August 2026 at 6:00 am. Nobody put up a sign.`,
  },
  "told-at-the-harbour-office": {
    as: "docx",
    words: `
# Told in confidence

Somebody who works at the Harbour Office told us that the key of Pier 7 was kept in the Harbour Master's own desk.`,
  },
};

/** The harbour's budget as it was adopted: its year is written otherwise than in the estimates, and one of its figures names
 *  nobody. */
export const BUDGET: Rows = [
  ["Service", "Ledger", "Paid to", "Year 2026-27"],
  ["Mooring lines", "210-04", "Marlow Rope Works", 4000],
  ["Decking of Pier 7", "210-04", "Dray and Sons", 72000],
  ["Harbour fair", "210-07", "", 9000],
  ["Total", "", "", "=SUM([.D2:.D4])"],
];

export const BRING_PLAIN: Readonly<Record<string, string>> = {
  "empty.txt": "",
  "second-invoice-infected.txt": `Second invoice of Dray and Sons, £1,200.\n\n${INFECTED}\n`,
  // By somebody outside, at the doorbell.
  "knock-decking.txt": "The new boards of Pier 7 were laid on Friday, 20 November 2026.\n",
  "knock-boats.txt": "Two boats were tied up at Pier 7 while it was closed.\n",
  // In the archive.
  "ropes.txt": "Ropes in the store on 1 October 2026: 14 long, 6 short.\n",
  "gate-hours.txt": "The gates of the piers are open from 6:00 am to 9:00 pm.\n",
  // For the day after, by another member than the one who asked.
  "potholes-a-day-later.txt":
    "Somebody who lives in Tar Lane counted 11 potholes there on 30 December 2026. The oldest was reported on 21 July 2026.\n",
};

/** One that goes up in three parts, so that it can be broken off: a recording, by name, of a low tone and nothing else. */
export const LARGE = "recording-at-the-gate.wav";
export function large(): Uint8Array {
  const [rate, seconds] = [16_000, 600];
  const sound = Buffer.alloc(44 + rate * seconds * 2);
  sound.write("RIFF", 0);
  sound.writeUInt32LE(sound.length - 8, 4);
  sound.write("WAVEfmt ", 8);
  sound.writeUInt32LE(16, 16);
  sound.writeUInt16LE(1, 20);
  sound.writeUInt16LE(1, 22);
  sound.writeUInt32LE(rate, 24);
  sound.writeUInt32LE(rate * 2, 28);
  sound.writeUInt16LE(2, 32);
  sound.writeUInt16LE(16, 34);
  sound.write("data", 36);
  sound.writeUInt32LE(sound.length - 44, 40);
  for (let at = 0; at < rate * seconds; at++)
    sound.writeInt16LE(Math.round(3000 * Math.sin((at * 2 * Math.PI * 110) / rate)), 44 + at * 2);
  return sound;
}

/** A photo, as far as a program can draw one: a hole in a road, with nobody in it. */
export const POTHOLE = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="1200" height="900" fill="#77797c"/><rect y="0" width="1200" height="120" fill="#a8b59a"/><ellipse cx="620" cy="560" rx="250" ry="120" fill="#3a3835"/><ellipse cx="640" cy="580" rx="180" ry="76" fill="#25323a"/><rect x="90" y="30" width="300" height="74" fill="#f2f2ea"/><text x="112" y="84" font-size="46" font-family="Liberation Sans">TAR LANE</text></svg>`;

/** A PDF whose letters are Type 1, which LibreOffice never writes: Charter, as this machine's X11 has it. */
export function fontsOfType1(work: string, into: string): void {
  const script = join(work, "type1.py");
  writeFileSync(
    script,
    `import sys
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfgen.canvas import Canvas
at = "/usr/share/fonts/X11/Type1/c0648bt_"
face = pdfmetrics.EmbeddedType1Face(at + ".afm", at + ".pfb")
pdfmetrics.registerTypeFace(face)
pdfmetrics.registerFont(pdfmetrics.Font("Charter", face.name, "WinAnsiEncoding"))
page = Canvas(sys.argv[1], pagesize=(595, 842), invariant=1)
page.setTitle("Letter about the gate")
page.setFont("Charter", 13)
for n, line in enumerate([
    "Nell Orrin",
    "22 Bollard Row, Port Ellery",
    "",
    "4 August 2026",
    "",
    "To the Harbour Master",
    "",
    "I came to sell fish at the gate of Pier 7 yesterday, and it was locked.",
    "No notice was posted at the gate.",
    "",
    "Nell Orrin",
]):
    page.drawString(72, 760 - 24 * n, line)
page.save()
`,
  );
  execFileSync("python3", ["-I", script, join(into, "letter-nell-orrin.pdf")]);
}
