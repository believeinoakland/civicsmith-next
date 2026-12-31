// Reading the security tally: a period's level against the team's own usual, its hours and its countries, for
// administrators; the figures of whole hours, for the team's log tools; and the item that tells administrators once
// that the level became high.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemHold,
  type ItemKind,
  registerItemProducer,
} from "@civicsmith/kernel-notice";
import type { ForeignCode, PackageOps } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import * as args from "./args.ts";
import { Credentials } from "./credentials.ts";
import { provide, type Unprovided } from "./declare.ts";
import { securityPeriod } from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { ATTEMPT_COUNTS, ATTEMPT_PLACES, PACKAGE_NAME } from "./tables.ts";
import { HOUR, hourOf, KEPT_DAYS, PERIOD_DAYS, USUAL_DAYS } from "./tally.ts";
import { registerApprovals, registerBrowsers } from "./told.ts";

const KINDS: readonly C.AttemptKind[] = ["signin", "credential", "rate", "handover", "through"];

/** The kinds only what is given `attemptCounter` counts. */
const ELSEWHERE: readonly C.AttemptKind[] = ["credential", "handover"];

/** An hour is unusual when at least so many attempts were counted in it, and more than so many times its usual, or more
 *  than that many where its usual is none. */
const UNUSUAL_LEAST = 10;
const UNUSUAL_TIMES = 5;

const startOf = (hour: number): Instant => instantAt(hour * HOUR, "second");

const counted = (cr: Credentials): readonly C.AttemptKind[] =>
  KINDS.filter((kind) => cr.countedElsewhere || !ELSEWHERE.includes(kind));

type Figures = Record<C.AttemptKind | "total", number>;
const none = (): Figures => ({ signin: 0, credential: 0, rate: 0, handover: 0, through: 0, total: 0 });

function plus(sum: Figures, one: C.AttemptFigures): void {
  for (const key of [...KINDS, "total"] as const) sum[key] += one[key];
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  const upper = sorted[middle] ?? 0;
  return sorted.length % 2 === 1 ? upper : ((sorted[middle - 1] ?? 0) + upper) / 2;
}

/** The counts of the hours from one up to another, each hour's by kind, and what they say of an hour. */
class Tally {
  readonly #byHour = new Map<number, Figures>();

  constructor(cr: Credentials, from: number, to: number) {
    for (const row of cr.rows(
      sql`SELECT kind, hour, SUM(count) AS n FROM ${ATTEMPT_COUNTS} WHERE hour >= ${from} AND hour < ${to}
        GROUP BY kind, hour`,
    )) {
      const hour = Number(row.hour);
      const held = this.#byHour.get(hour) ?? none();
      held[row.kind as C.AttemptKind] += Number(row.n);
      held.total += Number(row.n);
      this.#byHour.set(hour, held);
    }
  }

  at(hour: number): C.AttemptFigures {
    return this.#byHour.get(hour) ?? none();
  }

  // The median of the same hour of the day over the days before, a day with no count standing at none.
  usual(hour: number): C.AttemptFigures {
    const days = Array.from({ length: USUAL_DAYS }, (_, day) => this.at(hour - (day + 1) * 24));
    const usual = none();
    for (const key of [...KINDS, "total"] as const) usual[key] = median(days.map((one) => one[key]));
    return usual;
  }

  unusual(hour: number): boolean {
    const { total } = this.at(hour);
    if (total < UNUSUAL_LEAST) return false;
    return total > UNUSUAL_TIMES * (this.usual(hour).total || 1);
  }

  /** Whether attempts are above the usual as the hour goes on: in it, or in the one before it. */
  goesOn(hour: number): boolean {
    return this.unusual(hour) || this.unusual(hour - 1);
  }

  // Whether the level of the day ending with the hour is high: attempts are above the usual then or in the hour before,
  // or one got through that day.
  // canon:a2kr29 — When the team's security level becomes high, administrators are told once, as Noticed
  high(hour: number): boolean {
    for (let back = 0; back < 24; back++) if (this.at(hour - back).through > 0) return true;
    return this.goesOn(hour);
  }
}

/** A period judged: from its first hour up to the one after its last; or `period_malformed`. */
function periodOf(
  now: number,
  { from, to }: { readonly from: Instant; readonly to: Instant },
): Outcome<{ readonly from: number; readonly to: number }, C.PeriodMalformed> {
  const [begins, ends] = [Date.parse(from), Date.parse(to)];
  const period = { from: hourOf(begins), to: Math.ceil(ends / HOUR) };
  const present = hourOf(now);
  const sound =
    begins < ends &&
    ends - begins <= SECURITY_PERIOD_DAYS * 24 * HOUR &&
    period.from >= present - PERIOD_DAYS * 24 &&
    period.to <= present + 1;
  return sound ? accept(period) : refuse("period_malformed");
}

export const SECURITY_PERIOD_DAYS = 31;

// The period's counts by country, most first, and how many have none. One that has waited its hour is read as placed,
// as the next count made will place it.
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
function countriesOf(cr: Credentials, from: number, to: number): Pick<C.SecurityPicture, "countries" | "unplaced"> {
  const placed = new Map<string, number>();
  const add = (row: Row, by: number): void => {
    placed.set(String(row.country), (placed.get(String(row.country)) ?? 0) + by);
  };
  for (const row of cr.rows(
    sql`SELECT country, SUM(count) AS n FROM ${ATTEMPT_COUNTS} WHERE hour >= ${from} AND hour < ${to} GROUP BY country`,
  ))
    add(row, Number(row.n));
  for (const row of cr.rows(
    sql`SELECT country, COUNT(*) AS n FROM ${ATTEMPT_PLACES} WHERE country IS NOT NULL AND at <= ${cr.ahead(-HOUR)}
      AND hour >= ${from} AND hour < ${to} GROUP BY country`,
  )) {
    add(row, Number(row.n));
    add({ country: "" }, -Number(row.n));
  }
  const unplaced = placed.get("") ?? 0;
  placed.delete("");
  const countries = [...placed]
    .map(([country, count]) => ({ country: country as C.SecurityPicture["countries"][number]["country"], count }))
    .sort((a, b) => b.count - a.count || (a.country < b.country ? -1 : 1));
  return { countries, unplaced };
}

// canon:pe24m0 — Security
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export function provideSecurity(cr: Credentials, ops: PackageOps): Unprovided | null {
  return provide(ops, securityPeriod, args.periodArgs, (ctx, asked) => {
    const admin = cr.administrator(ctx);
    if (!admin.ok) return admin;
    const now = cr.clock.now();
    const period = periodOf(now, asked);
    if (!period.ok) return period;
    const { from, to } = period.value;
    const tally = new Tally(cr, from - USUAL_DAYS * 24, to);
    const hours: C.SecurityHour[] = [];
    const counts = none();
    const usual = none();
    let busiest: C.SecurityHour | null = null;
    let since: number | null = null;
    for (let hour = from; hour < to; hour++) {
      const one = { hour: startOf(hour), counts: tally.at(hour), usual: tally.usual(hour) };
      hours.push(one);
      plus(counts, one.counts);
      plus(usual, one.usual);
      if (one.counts.total > (busiest?.counts.total ?? 0)) busiest = one;
      if (since === null && (one.counts.through > 0 || tally.unusual(hour))) since = hour;
    }
    const present = hourOf(now);
    const goesOn = [present - 1, present].some((hour) => hour >= from && hour < to && tally.unusual(hour));
    return accept({
      from: startOf(from),
      to: startOf(to),
      level: counts.through > 0 || goesOn ? "high" : since === null ? "ordinary" : "raised",
      since: since === null ? null : startOf(since),
      counted: counted(cr),
      hours,
      totals: { counts, usual, busiest: busiest?.hour ?? null },
      ...countriesOf(cr, from, to),
    });
  });
}

// ---- the log tools' figures ----

// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export function attemptFigures(root: C.CredentialsRoot): C.AttemptFiguresReader {
  const cr = Credentials.of(root);
  return async (from, to) => {
    const hours = [Math.ceil(Date.parse(from) / HOUR), Math.ceil(Date.parse(to) / HOUR)] as const;
    if (!(hours[0] < hours[1]) || hours[0] < hourOf(cr.clock.now()) - KEPT_DAYS * 24) return null;
    try {
      const found = none();
      for (const row of cr.rows(
        sql`SELECT kind, SUM(count) AS n FROM ${ATTEMPT_COUNTS} WHERE hour >= ${hours[0]} AND hour < ${hours[1]}
          GROUP BY kind`,
      ))
        found[row.kind as C.AttemptKind] = Number(row.n);
      return Object.fromEntries(counted(cr).map((kind) => [kind, found[kind]]));
    } catch {
      return null;
    }
  };
}

// ---- what administrators are told ----

/** How many days after a high level ended it is still told, so that one that rose and fell overnight is not missed. */
const TOLD_DAYS = 7;

/** Declares one of credentials' kinds of item, a Noticed one about the installation, which no project sets aside. */
function declared<Code extends string>(name: string, id: string, says: readonly Code[]): ItemKind<Code> {
  const kind = declareItemKind<Code>({
    owner: PACKAGE_NAME,
    name,
    id,
    class: "noticed",
    setAside: false,
    aboutBody: false,
    machineWork: false,
    says,
  });
  if (!kind.ok) throw new TypeError(`credentials: its kind of item is refused (${kind.code})`);
  return kind.value;
}

// canon:a2kr29 — When the team's security level becomes high, administrators are told once, as Noticed
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export const SECURITY_ITEMS: C.SecurityItemKinds = Object.freeze([
  declared<C.SecurityItemCode>("security_level_high", "security-1", [
    "level_high",
    "above_usual",
    "got_through",
    "since_before_counts",
  ]),
  declared<C.KeyItemCode>("signing_key_approved", "security-2", ["key_approved", "if_not_meant"]),
  declared<C.BrowserItemCode>("browser_not_seen_before", "security-3", [
    "new_browser",
    "new_phone",
    "new_tablet",
    "new_computer",
    "if_not_you",
  ]),
] as const);

/** A run of hours in each of which the level was high, its last not over for longer than it is told. `known` is false
 *  where it began before any count a read may take, so its first hour cannot be said. */
type Episode = { readonly first: number; readonly last: number; readonly known: boolean };

function episodesOf(tally: Tally, present: number): readonly Episode[] {
  const oldest = present - PERIOD_DAYS * 24;
  const found: Episode[] = [];
  for (let hour = present; hour > present - TOLD_DAYS * 24; hour--) {
    if (!tally.high(hour)) continue;
    const last = hour;
    while (hour > oldest && tally.high(hour - 1)) hour--;
    found.push({ first: hour, last, known: hour > oldest });
  }
  return found;
}

function itemOf(tally: Tally, present: number, { first, last, known }: Episode): Item<C.SecurityItemCode> {
  const counts = none();
  for (let hour = first; hour <= last; hour++) plus(counts, tally.at(hour));
  const key = known ? startOf(first) : "since_before_counts";
  const values = {
    since: known ? startOf(first) : null,
    until: last === present ? null : startOf(last + 1),
    attempts: counts.total,
    through: counts.through,
  };
  return {
    kind: SECURITY_ITEMS[0],
    key,
    subject: { kind: "security_level", id: key, title: null },
    instances: [],
    case: "installation",
    summary: { code: "level_high", values },
    detail: { code: counts.through > 0 ? "got_through" : "above_usual", values },
    basis: { rests: [{ kind: "security_level", id: key }], derivation: null },
    door: null,
    options: [{ op: securityPeriod as unknown as Item["options"][number]["op"], on: null }],
    raised: known ? { at: startOf(first) } : { at: null, why: "since_before_counts" },
    deadline: null,
    addressed: [{ to: "administrators" }],
  };
}

// canon:a2kr29 — When the team's security level becomes high, administrators are told once, as Noticed
export function registerSecurityItems(
  root: C.CredentialsRoot,
  items: ItemHold,
): ReturnType<typeof C.registerSecurityItems> {
  const cr = Credentials.of(root);
  const [level, approved, browser] = SECURITY_ITEMS;
  const registered = registerItemProducer(items, {
    name: "security_level",
    raises: [level],
    read: async (ctx, after, limit) => {
      if (!cr.administrator(ctx).ok) return accept({ items: [], next: null });
      const present = hourOf(cr.clock.now());
      const tally = new Tally(cr, present - KEPT_DAYS * 24, present + 1);
      const all = episodesOf(tally, present).map((episode) => itemOf(tally, present, episode));
      const from = after === null ? 0 : all.findIndex((item) => item.key === after) + 1;
      if (after !== null && from === 0) return refuse("position_unknown" as ForeignCode);
      const page = all.slice(from, from + limit);
      return accept({ items: page, next: from + limit < all.length ? (page.at(-1)?.key ?? null) : null });
    },
  });
  if (!registered.ok) return registered;
  const approvals = registerApprovals(cr, items, approved);
  if (!approvals.ok) return approvals;
  const browsers = registerBrowsers(cr, items, browser);
  return browsers.ok ? accept([registered.value, approvals.value, browsers.value]) : browsers;
}
