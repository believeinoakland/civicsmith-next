// A meeting calendar: a list of meetings, each with a date, a body, a status, and documents due at knowable times
// relative to it. Written from a measured vendor calendar page whose visible range is relative to now ("This Month"):
// a week later meetings have scrolled out of the window, and a membership diff would report them removed, the heaviest
// signal there is. So an absence is a delisting only when the meeting's own date is inside the window the new capture
// shows. And a meeting past its date with no minutes is a fact about the body with a date attached, not a gap.

import { evaluateRule, localDay } from "@civicsmith/found-civil-time";
import { systemOf } from "@civicsmith/found-id-spaces";
import { type BodyLevel, bodyLevel, bodyLevels, type View } from "@civicsmith/found-jurisdictions";
import type { Assessment, Change, Connection, ContentType, Entity, Reading, Signal } from "../../../contract.ts";
import { bySeverity, change, isMeaningful, worstSignificance } from "../../changes.ts";
import { unescapeHtml } from "../../stack/digests.ts";
import { diffEntities, entity, intactCount, referential, temporal } from "../entities.ts";
import {
  allUses,
  languageRegex,
  practiceValue,
  section,
  usePiece,
  useRegex,
  type WordNeeds,
  wordsLacking,
} from "../vocab.ts";
import { counted, spend } from "../windows.ts";

interface CalendarWindow {
  readonly named: string | null;
  readonly relative: boolean;
  readonly from: number | null;
  readonly to: number | null;
}

type MinutesDue =
  | { readonly due: string; readonly unit: "days" | "business_days"; readonly amount: number; readonly zone: string }
  | { readonly due: null; readonly why: "no_practice" | "period_not_counted" };

// The levels of the bodies whose meetings the system at that address publishes, as the profiles say; none where they
// don't. Most of the bodies a calendar lists are committees that no profile names.
function publishedFor(view: View, address: string | null | undefined): readonly BodyLevel[] {
  if (!address) return [];
  const { origin } = systemOf({ view, conflicts: [] }, [address]);
  if (origin === null) return [];
  const systems = (Array.isArray(view.systems) ? view.systems : []) as readonly {
    readonly origin?: unknown;
    readonly bodies?: unknown;
  }[];
  const said = systems.filter((one) => one.origin === origin).map(({ bodies }) => bodies);
  return bodyLevels.filter((level) => said.some((bodies) => Array.isArray(bodies) && bodies.includes(level)));
}

// Whether a practice of the bodies of some levels is the practice of the body that met: by its own level where a profile
// names it, else by those of the bodies whose meetings the calendar's system publishes.
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:8ghvb1 — Undetermined is a first-class answer
function isPracticeOf(
  view: View,
  bodies: readonly BodyLevel[] | null,
  body: string | null,
  published: readonly BodyLevel[],
): boolean {
  if (bodies === null) return false;
  const level = body === null ? null : bodyLevel(view, body);
  if (level !== null) return bodies.includes(level);
  const may = published.length ? published : bodyLevels;
  return may.every((one) => bodies.includes(one));
}

// When minutes of a meeting held on `day` are due: the jurisdiction's practice period, counted by civil-time the way
// the profile states it (business days on its own weekend and closures, else calendar days) from the meeting's day in
// the profile's zone. A threshold for raising a question, never for asserting a violation; with none stated for the body
// that met, no date.
function minutesDue(view: View, day: string, body: string | null, published: readonly BodyLevel[]): MinutesDue {
  const p = practiceValue(view, "minutes_due_days");
  if (!p || !isPracticeOf(view, p.bodies, body, published)) return { due: null, why: "no_practice" };
  const entry = section(view, "practice")?.minutes_due_days as { closures?: unknown } | undefined;
  const closures = entry && typeof entry.closures === "string" ? entry.closures : null;
  const count = p.count === "business" ? "business" : "calendar";
  const tz = section(view, "time_zone");
  const zone = tz && typeof tz.value === "string" ? tz.value : "UTC";
  const rule = {
    rule: "minutes_due_days",
    units: "days",
    amount: p.value,
    count,
    direction: "forward",
    basis: p.basis,
    starts: "act",
    ...(closures ? { closures } : {}),
  };
  const r = evaluateRule({
    rule,
    anchor: { value: day, precision: "day", zone },
    jurisdiction: { view, conflicts: [] },
    level: "unknown",
  });
  if (!("due" in r) || !r.due) return { due: null, why: "period_not_counted" };
  // An uncertain due is the body's latest candidate: lateness is raised only after it.
  const d = "candidates" in r.due ? r.due.candidates[r.due.candidates.length - 1] : r.due;
  if (!d) return { due: null, why: "period_not_counted" };
  return {
    due: String(d.value).slice(0, 10),
    unit: count === "business" ? "business_days" : "days",
    amount: p.value,
    zone,
  };
}

// What lies inside the page's `<main>`, or the whole text when it holds none; found without trying every `<main`.
function insideMain(raw: string): string {
  const open = /<main\b/i.exec(raw);
  if (!open) return raw;
  const gt = raw.indexOf(">", open.index + open[0].length);
  if (gt < 0) return raw;
  const close = /<\/main>/gi;
  close.lastIndex = gt + 1;
  let last = -1;
  for (let c = close.exec(raw); c !== null; c = close.exec(raw)) last = c.index;
  return last < 0 ? raw : raw.slice(gt + 1, last);
}

// The table rows, `<tr ...>` to the next `</tr>`, one at a time; a tag opening after the last `>` never ends.
function* rowsOf(scope: string): Generator<string> {
  const lastGt = scope.lastIndexOf(">");
  if (lastGt < 0) return;
  const head = scope.slice(0, lastGt + 1);
  const open = /<tr\b[^>]*>/gi;
  const close = /<\/tr>/gi;
  for (let at = 0; ; ) {
    open.lastIndex = at;
    const o = open.exec(head);
    if (!o) return;
    close.lastIndex = o.index + o[0].length;
    const c = close.exec(scope);
    if (!c) return;
    at = c.index + c[0].length;
    yield scope.slice(o.index, at);
  }
}

const parseDate = (s: string): number | null => {
  const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s ?? ""));
  if (!m) return null;
  return Date.UTC(Number(m[3]), Number(m[1]) - 1, Number(m[2]));
};
const iso = (t: number | null): string | null =>
  t === null || Number.isNaN(t) ? null : new Date(t).toISOString().slice(0, 10);

const DOC_KINDS: Readonly<Record<string, "agenda" | "minutes" | "packet">> = {
  A: "agenda",
  M: "minutes",
  AADA: "agenda",
  MADA: "minutes",
  IC: "packet",
};

const windowOf = (r: Reading): CalendarWindow =>
  (r.window as CalendarWindow | undefined) ?? { named: null, relative: true, from: null, to: null };
const str = (v: unknown): string | null => (typeof v === "string" ? v : null);
// The jurisdiction's calendar words: the range control's label, the document columns' heads, and the status words.
const W = "calendar_words";
// What it reads by: lacking any of it, it answers its code and reads nothing.
const NEEDS: WordNeeds = { keys: { calendar_words: allUses(W) }, language: true };
// A status word standing as a word in a line.
const wordIn = (re: RegExp | null, s: string): boolean =>
  !!re && new RegExp(`\\b(?:${re.source})\\b`, re.flags).test(s);

export const meetingCalendar: ContentType = counted({
  key: "meeting_calendar",
  version: 2,
  // A list: what matters is which meetings are on it and whether each still says what it said.
  watching: "membership",
  detect(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { match: false, confidence: "none", why: lacking };
    const t = String(ctx.text ?? "");
    const signals: Signal[] = [];
    spend(t.length * 3);
    // The pattern holds no character an entity stands for, so the text needs no unescaped copy.
    const links = /MeetingDetail\.aspx\?ID=/i.test(t);
    if (links) signals.push({ code: "meeting_detail_links" });
    const loc = String(ctx.locator ?? "");
    // The vendor's page name, or a word the jurisdiction's own calendar addresses carry.
    if (/\bCalendar\.aspx/i.test(loc) || useRegex(ctx.view, W, "address_word")?.test(loc))
      signals.push({ code: "calendar_address" });
    // The range control by its element id, or by the label the jurisdiction's system prints on it; the document
    // columns by the words its system heads them with.
    if (/lstYears_Input/i.test(t) || useRegex(ctx.view, W, "date_range")?.test(t))
      signals.push({ code: "date_range_control" });
    const column = usePiece(ctx.view, W, "document_column");
    if (new RegExp(`>\\s*${column}\\s*<`, "i").test(t)) signals.push({ code: "agenda_minutes_columns" });
    // A page listing meetings by id is a meeting calendar whatever it is called.
    if (links && signals.length >= 2) return { match: true, confidence: "certain", signals };
    if (signals.length >= 2) return { match: true, confidence: "likely", signals };
    return { match: false, confidence: "none" };
  },
  // Every entity is emitted with no source: an HTML page's element reference has no producer, the unescaped and
  // narrowed text's offsets are not the ones the locator answers, and a calendar arrives as a bare decoded string.
  parse(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { entities: [], why: lacking };
    const raw = unescapeHtml(String(ctx.text ?? ""));
    const scope = insideMain(raw);
    // The window: from the range control's own value where the page states it, else from the dates present.
    const named = /lstYears_Input"[^>]*\bvalue="([^"]*)"/i.exec(raw);
    spend(scope.length);
    // The first and last dates as they are met; a date that is not a number makes both ends not a number.
    let first: number | null = null;
    let last: number | null = null;
    let nan = false;
    for (const d of scope.matchAll(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/g)) {
      const t = parseDate(d[0]);
      if (t === null) continue;
      if (Number.isNaN(t)) nan = true;
      if (first === null || t < first) first = t;
      if (last === null || t > last) last = t;
    }
    const namedValue = named?.[1];
    const window: CalendarWindow = {
      named: namedValue !== undefined ? namedValue.trim() : null,
      relative: namedValue !== undefined ? !!languageRegex(ctx.view, "relative_periods", "i")?.test(namedValue) : true,
      from: first === null ? null : nan ? Number.NaN : first,
      to: last === null ? null : nan ? Number.NaN : last,
    };
    const entities: Entity[] = [];
    // The status the vendor writes into a meeting's title, in the jurisdiction's words.
    const cancelled = useRegex(ctx.view, W, "cancelled");
    const rescheduled = useRegex(ctx.view, W, "rescheduled");
    const statusWords = new RegExp(
      `[\\s-]*\\b(?:${usePiece(ctx.view, W, "cancelled")}|${usePiece(ctx.view, W, "rescheduled")})\\b[\\s-]*`,
      "gi",
    );
    for (const row of rowsOf(scope)) {
      const id = /MeetingDetail\.aspx\?ID=(\d+)/i.exec(row);
      if (!id) continue;
      const flat = row
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      const docs: Partial<Record<"agenda" | "minutes" | "packet", string>> = {};
      for (const d of row.match(/View\.ashx\?M=([A-Za-z]+)&ID=(\d+)[^"'\s]*/gi) ?? []) {
        const c = /M=([A-Za-z]+)&ID=(\d+)/i.exec(d);
        // The accessible variants are the same document in another form.
        const kind = c ? DOC_KINDS[(c[1] ?? "").toUpperCase()] : undefined;
        if (c && kind && !docs[kind]) docs[kind] = c[2] ?? "";
      }
      const when = parseDate(flat);
      // The body is the text before the date; the vendor writes the status into the title, so it is stripped out or a
      // cancellation would also read as a rename.
      const body = (flat.split(/\d{1,2}\/\d{1,2}\/\d{4}/)[0] ?? "")
        .replace(/^[*\s]+/, "")
        .replace(statusWords, " ")
        .trim();
      entities.push(
        entity(id[1] ?? "", "meeting", flat.slice(0, 160), {
          body,
          date: iso(when),
          status: wordIn(cancelled, flat) ? "cancelled" : wordIn(rescheduled, flat) ? "rescheduled" : "scheduled",
          agenda: docs.agenda ?? null,
          minutes: docs.minutes ?? null,
        }),
      );
    }
    return { entities, window, at: ctx.at ?? null, publishedFor: publishedFor(ctx.view, ctx.locator) };
  },
  assess(a, b): Assessment {
    // A read that found nothing is a failed reader, never an emptied calendar.
    if (!a.entities.length || !b.entities.length)
      return { meaningful: null, significance: null, changes: [], confirmed: null, why: "calendar_unread" };
    const d = diffEntities(a.entities, b.entities);
    const changes: Change[] = [];
    const w = windowOf(b);
    const inWindow = (dateIso: unknown): boolean | null => {
      if (typeof dateIso !== "string" || !dateIso || w.from === null || w.to === null) return null;
      const t = Date.parse(`${dateIso}T00:00:00Z`);
      return t >= w.from && t <= w.to;
    };
    // Gone: a delisting only when the meeting's date is inside the range the new capture shows.
    let scrolled = 0;
    for (const e of d.gone) {
      const within = inWindow(e.facts.date);
      if (within === false) {
        scrolled++;
        continue;
      }
      changes.push(change(within === null ? "possibly_delisted" : "delisted", { key: e.key, label: e.label }));
    }
    for (const alt of d.altered) {
      const f = new Map(alt.moved.map((m) => [m.fact, m]));
      const status = f.get("status");
      if (status) {
        const now = status.now;
        changes.push(
          change(now === "cancelled" ? "cancelled" : now === "rescheduled" ? "rescheduled" : "status_changed", {
            key: alt.entity.key,
            label: alt.entity.label,
            was: status.was,
            now,
          }),
        );
      }
      const date = f.get("date");
      if (date)
        changes.push(change("moved", { key: alt.entity.key, label: alt.entity.label, was: date.was, now: date.now }));
      const body = f.get("body");
      if (body) changes.push(change("renamed", { key: alt.entity.key, was: body.was, now: body.now }));
      // A document appearing is the normal course; one disappearing or swapped is the quiet substitution.
      for (const kind of ["agenda", "minutes"] as const) {
        const m = f.get(kind);
        if (!m) continue;
        const { was, now } = m;
        if (!was && now)
          changes.push(change(`${kind}_published`, { key: alt.entity.key, label: alt.entity.label, document: now }));
        else if (was && !now)
          changes.push(change(`${kind}_withdrawn`, { key: alt.entity.key, label: alt.entity.label }));
        else changes.push(change(`${kind}_replaced`, { key: alt.entity.key, label: alt.entity.label, was, now }));
      }
    }
    for (const e of d.appeared) changes.push(change("scheduled", { key: e.key, label: e.label }));
    const sorted = bySeverity(changes);
    // The confirmation half, kept even when something changed: on a calendar most of it did not.
    const intact = intactCount(a.entities, b.entities);
    return {
      meaningful: isMeaningful(sorted),
      significance: worstSignificance(sorted),
      changes: sorted,
      confirmed: intact ? { entries: b.entities.length, intact, window: w.named, scrolledOut: scrolled } : null,
      why: sorted.length || scrolled ? "calendar_changes" : "calendar_unchanged",
      scrolledOut: scrolled,
      appeared: d.appeared.length,
    };
  },
  connections(_a, b, ctx): Connection[] {
    const out: Connection[] = [];
    const now = Date.parse(ctx.now);
    const published = Array.isArray(b.publishedFor) ? (b.publishedFor as readonly BodyLevel[]) : [];
    for (const m of b.entities) {
      const self = `meeting:${m.key}`;
      const agenda = str(m.facts.agenda);
      const minutes = str(m.facts.minutes);
      const body = str(m.facts.body);
      const date = str(m.facts.date);
      // Referential: a document belongs to a meeting, and a meeting to a body.
      if (agenda) out.push(referential(`document:${agenda}`, self, "is_the_agenda_for"));
      if (minutes) out.push(referential(`document:${minutes}`, self, "is_the_minutes_of"));
      if (body) out.push(referential(self, `body:${body}`, "held_by"));
      // Temporal: its most useful form is an expected thing that has not arrived.
      const when = date ? Date.parse(`${date}T00:00:00Z`) : null;
      if (when === null || !date) continue;
      if (m.facts.status === "cancelled") continue;
      if (minutes) out.push(temporal(self, `document:${minutes}`, "minutes_published_after", { at: date }));
      else if (when < now) {
        const due = minutesDue(ctx.view, date, body, published);
        const today =
          due.due !== null ? localDay(new Date(now).toISOString().replace(/\.\d{3}Z$/, "Z"), due.zone) : null;
        out.push(
          temporal(self, null, "minutes_not_yet_published", {
            at: date,
            expectedBy: due.due,
            why:
              due.due === null
                ? due.why === "no_practice"
                  ? "minutes_due_no_practice"
                  : "minutes_due_uncounted"
                : typeof today === "string" && today > due.due
                  ? "minutes_overdue"
                  : "minutes_not_yet_due",
          }),
        );
      }
      if (!agenda && when > now)
        out.push(
          temporal(self, null, "agenda_not_yet_published", { at: date, expectedBy: date, why: "meeting_upcoming" }),
        );
    }
    return out;
  },
});
