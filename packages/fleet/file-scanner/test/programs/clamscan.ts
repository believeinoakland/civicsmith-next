// Stands for `clamscan`, which a build machine has none of: it prints clamscan's own lines for each file, chosen by the
// file's bytes, and notes the flags it was run with.
//   FOUND:<name>;   <path>: <name> FOUND                 LIMIT:<name>;    <path>: Heuristics.Limits.Exceeded.<name> FOUND
//   ENC:<type>;     <path>: Heuristics.Encrypted.<type> FOUND     HANG    nothing, ever
//   /Encrypt        as ENC:PDF, which ClamAV says of a PDF it cannot decrypt     no bytes    <path>: Empty file

import { appendFileSync, readFileSync } from "node:fs";

const args = process.argv.slice(2);
if (args.includes("--version")) {
  console.log("ClamAV 1.4.3/27800/Mon Oct  6 08:21:00 2026");
  process.exit(0);
}
const flags = args.filter((a) => a.startsWith("--"));
appendFileSync(process.env.PROGRAM_LOG as string, `${JSON.stringify(flags)}\n`);
for (const path of args.filter((a) => !a.startsWith("--"))) {
  const text = readFileSync(path, "latin1");
  if (text.includes("HANG")) await new Promise((resolve) => setTimeout(resolve, 60_000));
  if (text === "") console.log(`${path}: Empty file`);
  const said = [...text.matchAll(/(FOUND|LIMIT|ENC):([A-Za-z0-9.-]+);/g)].map(([, kind, name]) =>
    kind === "FOUND" ? name : `Heuristics.${kind === "LIMIT" ? "Limits.Exceeded" : "Encrypted"}.${name}`,
  );
  if (text.includes("/Encrypt")) said.push("Heuristics.Encrypted.PDF");
  for (const name of said) console.log(`${path}: ${name} FOUND`);
  if (said.length === 0 && text !== "") console.log(`${path}: OK`);
}
