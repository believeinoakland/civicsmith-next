// Run as a child of roster-cost.test.ts: builds a budget volume's text of the size given (no roster in it), holds it,
// and runs both detectors on it, between BEGIN and END marks when asked, printing each answer as JSON on the last line.
import { detectOrgChart, detectStaffRoster } from "../contract.ts";
import { budgetVolumeText, FIRST } from "./roster-views.ts";

const bytes = Number(process.argv[2]);
const marked = process.argv[3] === "marked";
for (const f of [detectStaffRoster, detectOrgChart]) f({ text: budgetVolumeText(65536) }, FIRST);
const text = budgetVolumeText(bytes);
const out: Record<string, boolean> = {};
for (const [key, f] of [
  ["staff_roster", detectStaffRoster],
  ["org_chart", detectOrgChart],
] as const) {
  if (marked) console.log(`BEGIN ${key}`);
  const r = f({ text }, FIRST);
  if (marked) console.log(`END ${key}`);
  out[key] = r.match;
}
console.log(JSON.stringify({ chars: text.length, lines: text.split("\n").length - 1, answers: out }));
