// Civicsmith's library: guides that ship with the release, each checked as this file loads, so that no release carries
// one that names no approver or no measured use, or whose text would be refused.
import type { LibraryGuide } from "../contract.ts";
import { documentKey, textRefusals } from "./judge.ts";
import { shows } from "./shapes.ts";

/** Lower-case words joined by hyphens, which no team's guide's id is. */
const LIBRARY_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const at = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(at.getTime()) && at.toISOString().startsWith(value);
}

/** The guides as a library, or throws, naming the first entry that may not be in one. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
export function libraryOf(entries: readonly LibraryGuide[]): readonly LibraryGuide[] {
  const ids = new Set<string>();
  const current = new Set<string>();
  for (const { id, body, approvedBy, measured, current: offered } of entries) {
    const defect = (what: string) => new TypeError(`guides: the library's guide ${id} ${what}`);
    if (!LIBRARY_ID.test(id)) throw defect("has an id of another form");
    if (ids.has(id)) throw defect("is there twice");
    ids.add(id);
    if (body.purpose !== "reading") throw defect("is no reading guide");
    const [refused] = textRefusals(body, { actionKinds: () => [], rules: null });
    if (refused !== undefined) throw defect(`has a text that is refused (${refused})`);
    if (!shows(approvedBy)) throw defect("names no approver");
    if (!shows(measured.summary) || !isDay(measured.on)) throw defect("names no measured use");
    const kind = documentKey(body.document);
    if (offered && current.has(kind)) throw defect("is a second current guide for its kind of document");
    if (offered) current.add(kind);
  }
  return Object.freeze([...entries]);
}

/** No guide has been approved yet, and none is invented here. */
export const CIVICSMITH_GUIDES: readonly LibraryGuide[] = libraryOf([]);
