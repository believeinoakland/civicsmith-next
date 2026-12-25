// An organization chart. A chart is boxes joined by lines, and text extraction carries only the boxes' labels, in an
// order the page layout decides: so this reads units and posts as labels, a name beside a post only where one line
// holds exactly the post and one name, and a reporting pair only where the document's words state it. Reading a
// hierarchy from the order of labels would be a guess. It decides a chart by its box labels being its body (a floor,
// a least number naming a unit or post, and a share of lines) and being short; a document naming itself, with the
// jurisdiction's words, only as a roster is not a chart, and one naming itself a chart is raised to `certain`. It
// cannot see a chart whose boxes are an image, a chart whose labels are mostly prose, or, without the jurisdiction's
// staff titles, the posts.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type {
  ChartBox,
  CivicText,
  Comparison,
  OrgChartReading,
  OverLimit,
  RosterDetection,
  StatedReport,
  WordsLacking,
} from "../../contract.ts";
import { at, hasLanguage, type Keyed, languagePiece, wordsLacking } from "../shared.ts";
import {
  eachLine,
  isName,
  isUnitLine,
  type Line,
  leadingName,
  namedAs,
  removeSpans,
  rosterWordPatterns,
  rosterWords,
  type SelfLine,
  selfNamingLine,
  selfNamingLines,
  surnameFirstBeforeTitle,
  tellable,
  titlePatterns,
  titleSpans,
  wholeName,
  withoutContacts,
  withoutLongNumbers,
  wordCount,
} from "./lines.ts";
import {
  asOfOf,
  compareRows,
  holding,
  organizationOf,
  placedDate,
  placedLines,
  placedOrganization,
  textOver,
  type Untold,
} from "./staff-roster.ts";

// Measured with the first profile's words: the charts carry 23 to 756 box lines, of which 4 to 218 name a unit or a
// post; a list of names alone is not a chart.
export const CHART_FLOOR = 8;
export const CHART_MIN_LABELS = 3;
// Measured: the charts at 0.49 to 0.84 of their lines; the highest look-alike 0.30.
export const CHART_SHARE = 0.4;
// Measured: the charts' median line is 2 to 4 words.
export const CHART_SHORT = 5;

// A stated report, `<post> reports to <post>`, in the words of the jurisdiction's language.
const reportsOf = (j: Jurisdiction): RegExp =>
  new RegExp(`^(.+?)\\s+${languagePiece(j, "reports_to")}(.+?)[.;]?$`, "i");

interface Boxes {
  readonly lines: Line[];
  readonly count: number;
  readonly units: (Omit<ChartBox, "source"> & { offset: number })[];
  readonly posts: (Omit<ChartBox, "source"> & { offset: number })[];
  readonly pairs: (Omit<StatedReport, "source"> & { offset: number })[];
  readonly unread: Untold[];
  readonly named: number;
  readonly unitLines: Set<number>;
  readonly postLines: Set<number>;
  readonly wordHist: Map<number, number>;
  readonly self: SelfLine[];
}

// With `keep` false (detection) no line, unit or post is held: the counts, the numbers of the lines labelling a box,
// a histogram of word counts and the self-naming lines are all it keeps.
function readBoxes(raw: string, j: Jurisdiction, keep: boolean): Boxes {
  const titles = titlePatterns(j);
  const rw = rosterWords(j);
  const REPORTS = reportsOf(j);
  const selfPatterns = keep ? [] : rosterWordPatterns(j);
  const b: Boxes = {
    lines: [],
    count: 0,
    units: [],
    posts: [],
    pairs: [],
    unread: [],
    named: 0,
    unitLines: new Set(),
    postLines: new Set(),
    wordHist: new Map(),
    self: [],
  };
  let count = 0;
  let named = 0;
  eachLine(raw, (x) => {
    const n = count++;
    if (keep) b.lines.push(x);
    else {
      const w = wordCount(x.text);
      b.wordHist.set(w, (b.wordHist.get(w) ?? 0) + 1);
      const s = selfNamingLine(x, selfPatterns);
      if (s) b.self.push(s);
    }
    const { text } = withoutContacts(rw, keep ? withoutLongNumbers(x.text) : x.text, keep);
    if (!text) return;
    const rep = keep ? REPORTS.exec(text) : null;
    if (rep?.[1] && rep[2]) b.pairs.push({ from: rep[1].trim(), to: rep[2].trim(), offset: x.offset });
    // A line is told where its boxes, or a relation stated in words, give all its words.
    let isTold = !!rep;
    const ts = titleSpans(titles, text);
    const only = ts[0];
    if (only) {
      const beside = removeSpans(text, ts);
      const name = wholeName(rw, beside) ?? surnameFirstBeforeTitle(rw, text, ts);
      b.postLines.add(n);
      if (ts.length === 1 && name) {
        if (keep) b.posts.push({ label: only.text.trim(), name, offset: x.offset });
        return;
      }
      if (keep) for (const h of ts) b.posts.push({ label: h.text.trim(), offset: x.offset + h.index });
      if (!/[\p{L}\p{N}]/u.test(beside)) isTold = true;
    } else if (isName(rw, text)) {
      named++;
      if (keep) b.unread.push({ text, offset: x.offset });
      return;
    }
    // A unit's label ends in its kind; a line opening with a name and ending otherwise is a row, never a unit's box.
    const last = text
      .slice(text.lastIndexOf(" ") + 1)
      .replace(/[^\p{L}]/gu, "")
      .toLowerCase();
    if (isUnitLine(rw, text) && (rw.unitWord(last) || !leadingName(rw, text.replace(/^\d{1,3}[.)]?\s+/, "")))) {
      b.unitLines.add(n);
      if (keep) b.units.push({ label: text, offset: x.offset });
      isTold = true;
    }
    if (keep && !isTold) b.unread.push({ text: tellable(rw, titles, text), offset: x.offset });
  });
  return { ...b, count, named };
}

// The lower middle of numbers given as a histogram.
function medianOf(hist: Map<number, number>, total: number): number {
  if (!total) return 0;
  const want = Math.floor((total - 1) / 2);
  let seen = 0;
  for (const v of [...hist.keys()].sort((a, b) => a - b)) {
    seen += hist.get(v) ?? 0;
    if (seen > want) return v;
  }
  return 0;
}

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export function detectOrgChart(document: CivicText, j: Jurisdiction): RosterDetection {
  const over = textOver(document);
  if (over) return { match: false, ...over };
  if (!hasLanguage(j)) return { match: false, code: "no_language", lines: 0 };
  const b = readBoxes(String(document?.text ?? ""), j, false);
  const no = (code: Extract<RosterDetection, { code: string; lines: number }>["code"]): RosterDetection => ({
    match: false,
    code,
    lines: b.count,
  });
  if (!b.count) return no("no_text");
  const posts = [...b.postLines].filter((i) => !b.unitLines.has(i)).length;
  const labelled = b.unitLines.size + posts;
  const boxes = labelled + b.named;
  if (labelled < CHART_MIN_LABELS || boxes < CHART_FLOOR) return no("below_floor");
  if (boxes / b.count < CHART_SHARE) return no("below_share");
  if (medianOf(b.wordHist, b.count) > CHART_SHORT) return no("lines_long");
  const n = namedAs(b.self, "chart");
  if (n.onlyOther) return no("named_other_kind");
  const first = n.as[0];
  return {
    match: true,
    confidence: first ? "certain" : "likely",
    lines: b.count,
    named: b.named,
    selfNamed: first ? first.text.slice(0, 80) : null,
  };
}

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export function readOrgChart(document: CivicText, j: Jurisdiction): OrgChartReading | OverLimit | WordsLacking {
  const over = textOver(document);
  if (over) return over;
  if (!hasLanguage(j)) return wordsLacking("no_language");
  const b = readBoxes(String(document?.text ?? ""), j, true);
  const self = selfNamingLines(b.lines, rosterWordPatterns(j));
  const locate = document?.locate;
  const place = <T extends { offset: number }>({ offset, ...r }: T) => ({ ...r, source: at(locate, offset) });
  return {
    units: b.units.map(place),
    posts: b.posts.map(place),
    reportsTo: b.pairs.map(place),
    unread: placedLines(b.unread, locate),
    asOf: placedDate(asOfOf(b.lines, self, j), locate),
    organization: placedOrganization(organizationOf(b.lines, self, j), locate),
    at: typeof document?.at === "string" ? document.at : null,
  };
}

// A chart's boxes keyed by label, a post with the names beside it. `other` is the reading compared: where a line left
// unread here holds all the words of a post and of a name that stands beside it there, that line stands for the name.
function boxEntities(r: OrgChartReading, other: OrgChartReading): Keyed[] {
  const held = holding((r?.unread ?? []).map((x) => x.line));
  const by = new Map<string, Set<string> | null>();
  for (const u of r?.units ?? []) if (!by.has(`unit:${u.label}`)) by.set(`unit:${u.label}`, null);
  for (const p of r?.posts ?? []) {
    const k = `post:${p.label}`;
    const names = by.get(k) ?? new Set<string>();
    if (p.name) names.add(p.name);
    by.set(k, names);
  }
  for (const p of other?.posts ?? []) {
    const names = by.get(`post:${p.label}`);
    if (names && p.name && !names.has(p.name)) for (const x of held(`${p.label} ${p.name}`)) names.add(x);
  }
  return [...by].map(([key, names]) => ({
    key,
    facts: names ? { holders: [...names].sort().join(" | ") || null } : {},
  }));
}

// canon:k96jgc — Following watches and captures, and never says what a change means
export function compareOrgCharts(before: OrgChartReading, after: OrgChartReading): Comparison {
  const held = holding((after?.unread ?? []).map((x) => x.line));
  return compareRows(
    boxEntities(before, after),
    boxEntities(after, before),
    (key) => held(key.replace(/^(?:unit|post):/, "")).length > 0,
  );
}
