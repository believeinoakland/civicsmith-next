// Stub content types for testing the registry, the reading entry and the layered assessment apart from the built-in
// types: test readers written from the fixtures beside them, reading only through the contract's helpers.

import {
  type Assessment,
  type Change,
  type Connection,
  type ContentRegistry,
  type ContentType,
  change,
  contentRegistry,
  diffEntities,
  type Entity,
  entity,
  furnitureRecurs,
  inProse,
  isMeaningful,
  practiceValue,
  type Recognisers,
  readAgain,
  referential,
  selfNaming,
  stackRegistry,
  temporal,
  vocabPatterns,
  vocabRegex,
  vocabulary,
  worstSignificance,
} from "../contract.ts";

const ROW =
  /<tr><td><a href="MeetingDetail\.aspx\?ID=(\d+)[^"]*">([^<]*?)(?: - ([A-Z]+))?<\/a><\/td><td>([^<]*)<\/td><td>(?:<a href="View\.ashx\?M=A&amp;ID=(\d+)">)?[^<]*(?:<\/a>)?<\/td><td>(?:<a href="View\.ashx\?M=M&amp;ID=(\d+)">)?/g;
const isoOf = (mdy: string): string => {
  const [m, d, y] = mdy.split("/").map(Number);
  return new Date(Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1)).toISOString().slice(0, 10);
};

export const stubMeetings: ContentType = {
  key: "stub_meetings",
  version: 1,
  watching: "membership",
  detect: (ctx) =>
    ctx.text.includes('id="ctl00_lstYears_Input"')
      ? { match: true, confidence: "certain", signals: [{ code: "date_range_control" }] }
      : { match: false, confidence: "none" },
  parse(ctx) {
    const entities: Entity[] = [];
    for (const m of ctx.text.matchAll(ROW))
      entities.push(
        entity(`meeting:${m[1]}`, "meeting", m[2] ?? null, {
          body: m[2] ?? "",
          date: isoOf(m[4] ?? ""),
          status: m[3] ?? "scheduled",
          agenda: m[5] ?? null,
          minutes: m[6] ?? null,
        }),
      );
    return { entities, meetings: entities.length };
  },
  assess(a, b): Assessment {
    if (!a.entities.length || !b.entities.length)
      return { meaningful: null, significance: null, changes: [], confirmed: null, why: "calendar_unread" };
    const d = diffEntities(a.entities, b.entities);
    const changes: Change[] = [];
    for (const g of d.gone) changes.push(change("delisted", { entity: g.key }));
    for (const n of d.appeared) changes.push(change("scheduled", { entity: n.key }));
    for (const x of d.altered)
      for (const mv of x.moved) {
        if (mv.fact === "status" && mv.now === "CANCELLED") changes.push(change("cancelled", { entity: x.entity.key }));
        else if (mv.fact === "body") changes.push(change("renamed", { entity: x.entity.key }));
        else if (mv.fact === "agenda") changes.push(change("agenda_published", { entity: x.entity.key }));
        else changes.push(change("status_changed", { entity: x.entity.key }));
      }
    const intact = d.beforeCount - d.gone.length - d.altered.length;
    return {
      meaningful: isMeaningful(changes),
      significance: worstSignificance(changes),
      changes,
      confirmed: intact > 0 ? { entries: d.beforeCount, intact } : null,
      why: changes.length ? "calendar_changes" : "calendar_unchanged",
    };
  },
  connections(_a, b, ctx): Connection[] {
    const out: Connection[] = [];
    const due = practiceValue(ctx.view, "minutes_due_days");
    for (const e of b.entities) {
      const date = String(e.facts.date);
      out.push(referential(e.key, `body:${e.facts.body}`, "held_by"));
      if (e.facts.agenda) out.push(referential(`agenda:${e.facts.agenda}`, e.key, "is_the_agenda_for"));
      if (e.facts.minutes) {
        out.push(referential(`minutes:${e.facts.minutes}`, e.key, "is_the_minutes_of"));
        out.push(temporal(e.key, `minutes:${e.facts.minutes}`, "minutes_published_after", { at: date }));
      } else if (date < ctx.now.slice(0, 10)) {
        const by = due ? new Date(Date.parse(date) + due.value * 864e5).toISOString().slice(0, 10) : null;
        out.push(
          temporal(e.key, null, "minutes_not_yet_published", {
            at: date,
            expectedBy: by,
            why: due ? "minutes_not_yet_due" : "minutes_due_no_practice",
          }),
        );
      } else if (!e.facts.agenda)
        out.push(temporal(e.key, null, "agenda_not_yet_published", { at: date, why: "meeting_upcoming" }));
    }
    return out;
  },
};

const ITEMS_WORD = /^ITEMS\b/;
export const stubItems: ContentType = {
  key: "stub_items",
  version: 1,
  watching: "membership",
  detect(ctx) {
    const titles = vocabPatterns(ctx.view, "report_titles");
    const mast = ctx.text.split(/\r?\n/).filter((l) => titles.some((re) => re.test(l.trim()))).length;
    if (mast >= furnitureRecurs)
      return { match: true, confidence: "certain", signals: [{ code: "self_named_furniture", count: mast }] };
    if (selfNaming(ctx.text, ITEMS_WORD) > 0)
      return { match: true, confidence: "likely", signals: [{ code: "self_named_once", count: 1 }] };
    return { match: false, confidence: "none" };
  },
  parse(ctx) {
    const shapes = vocabulary(ctx.view, "file_numbers")
      .map((e) => vocabRegex(e.pattern, inProse, "g"))
      .filter((r): r is RegExp => r !== null);
    if (!shapes.length) return { entities: [], also: ctx.alsoSatisfies(), referencesWhy: "no_file_number_form" };
    const byKey = new Map<string, Entity>();
    const hits: RegExpExecArray[] = [];
    for (const re of shapes) for (const m of ctx.text.matchAll(re)) hits.push(m);
    hits.sort((x, y) => x.index - y.index);
    for (const m of hits) {
      const src = ctx.locate(m.index);
      const held = byKey.get(m[0]);
      if (held) readAgain(held, src);
      else byKey.set(m[0], entity(m[0], "item", m[0], { file: m[0] }, src));
    }
    return { entities: [...byKey.values()], also: ctx.alsoSatisfies() };
  },
  assess(a, b): Assessment {
    if (!a.entities.length || !b.entities.length)
      return { meaningful: null, significance: null, changes: [], confirmed: null, why: "agenda_unread" };
    const d = diffEntities(a.entities, b.entities);
    const changes = [
      ...d.gone.map((g) => change("item_pulled", { entity: g.key })),
      ...d.appeared.map((n) => change("item_added", { entity: n.key })),
    ];
    return {
      meaningful: isMeaningful(changes),
      significance: worstSignificance(changes),
      changes,
      confirmed: null,
      why: changes.length ? "agenda_changes" : "agenda_unchanged",
    };
  },
};

export const stubFallback: ContentType = {
  key: "stub_fallback",
  version: 1,
  fallback: true,
  watching: "substance",
  detect: () => ({ match: false, confidence: "none" }),
  parse: () => ({ entities: [] }),
  assess() {
    const changes = [change("substance_changed")];
    return {
      meaningful: isMeaningful(changes),
      significance: worstSignificance(changes),
      changes,
      confirmed: null,
      why: "substance_changed_undescribed",
    };
  },
};

/** A content registry holding the three stubs, the readers then the fallback, and any more given. */
export function stubRegistry(...more: ContentType[]): ContentRegistry {
  const r = contentRegistry();
  for (const t of [stubMeetings, stubItems, stubFallback, ...more]) r.register(t);
  return r;
}

export const withStubs = (...more: ContentType[]): Recognisers => ({
  stacks: stackRegistry(),
  types: stubRegistry(...more),
});

/** Three pages of filed items, each opening with Port Alder's masthead; PA-101 read on the first and third. */
export const PA_ITEMS_PAGES = [
  { page: 0, text: "MEMO TO THE BOARD\nTown of Port Alder\nDock fees, file PA-101\nMooring permits, file PA-102" },
  { page: 1, text: "MEMO TO THE BOARD\nTown of Port Alder\nHarbor lights, file PA-103" },
  { page: 2, text: "MEMO TO THE BOARD\nTown of Port Alder\nContinued: PA-101" },
];
export const PA_ITEMS = PA_ITEMS_PAGES.map((p) => p.text).join("\n");
