// The combiner: reads a team's active profiles, in order, as one view.
import type {
  Combination,
  CombineFault,
  CombineMemo,
  Conflict,
  ConflictCode,
  GuideState,
  Profile,
  ProfileId,
  View,
} from "../contract.ts";
import { apart, isObj, isTimeZone, listKey, localeKey, memberTypeKey, officesKey, own, type Raw } from "./checks.ts";
import { copy, deepFreeze, get } from "./held.ts";
import { addressingKey } from "./legislative.ts";
import { bodyLevels, idSpaces, languageWordKinds, vocabularyKeys } from "./lists.ts";
import { townFacts, townNames } from "./localities.ts";
import { registerLists } from "./registers.ts";
import { validate } from "./validate.ts";

// A deadline's fields that hold one value under its rule and what it applies to; its citations are joined instead.
const deadlineOneValue: readonly string[] = [
  "bodies",
  "units",
  "amount",
  "count",
  "direction",
  "starts",
  "starter",
  "roll",
  "closures",
  "computation",
  "extension",
  "amended",
  "tolling",
  "start_delay",
  "observed",
  "office_closures",
  "applies_on",
  "due_at",
  "owed_by",
  "consequence",
  "defends",
  "status",
  "label",
];

function normalDeadline(d: Raw) {
  if (!own(d, "days") || own(d, "units")) return d;
  const { days, ...rest } = d;
  return { ...rest, units: "days", amount: days };
}

// The sections whose entries hold one value per key, with each entry's key.
const onePerKey: [string, (e: Raw) => string][] = [
  ["computation", (e: Raw) => e.key],
  ["law_ranks", (e: Raw) => `${e.kind}\u0000${e.level}`],
  ["proceeding_flows", (e: Raw) => e.kind],
  ["lawful_demands", (e: Raw) => e.kind],

  ["legal_facts", (e: Raw) => e.key],
  ["procedure_guides", (e: Raw) => e.kind],
];

// Each town under the first name it was given by, any two that share a name together: a name given to two towns is one
// the profiles disagree on.
function townKeys(form: Raw, towns: readonly Raw[]): (e: Raw) => string {
  const namesOf = townNames(form);
  const leads = new Map<string, string>();
  const leadOf = (name: string): string => {
    const lead = leads.get(name) ?? name;
    return lead === name ? name : leadOf(lead);
  };
  for (const town of towns) {
    const [first, ...others] = namesOf(town).map(leadOf);
    if (first !== undefined)
      for (const other of others) if (leadOf(other) !== leadOf(first)) leads.set(leadOf(other), leadOf(first));
  }
  return (town) => leadOf(namesOf(town)[0] ?? "");
}

// A key for "equal in everything but basis, confirm-by date and profile". Object keys are sorted, so the order a profile writes its
// fields in never makes two equal entries differ.
function canon(v: Raw): string {
  if (Array.isArray(v)) return `[${v.map(canon).join(",")}]`;
  if (isObj(v))
    return `{${Object.keys(v)
      .sort()
      .filter((k: Raw) => k !== "basis" && k !== "confirm_by" && k !== "profile" && k !== "bases")
      .map((k: Raw) => `${JSON.stringify(k)}:${canon(v[k])}`)
      .join(",")}}`;
  return JSON.stringify(v);
}

// The whole value, basis included, with object keys sorted.
function stable(v: Raw): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (isObj(v))
    return `{${Object.keys(v)
      .sort()
      .map((k: Raw) => `${JSON.stringify(k)}:${stable(v[k])}`)
      .join(",")}}`;
  return JSON.stringify(v);
}
// One giver's basis, with the date it set to confirm the fact by when it set one, so a view's time rule keeps every
// giver's horizon.
// canon:rvfa3c — A time rule is due for re-reading 12 months after its source was last read, or earlier on a researcher's date
const basisOf = (profile: Raw, basis: Raw, fact: Raw) =>
  isObj(fact) && own(fact, "confirm_by") ? { profile, basis, confirm_by: fact.confirm_by } : { profile, basis };
const tag = (e: Raw, profile: Raw) => ({ ...copy(e), profile, bases: [basisOf(profile, e.basis, e)] });

// Unions entries in order; one equal to an earlier entry is kept once, carrying both bases.
function union(into: Raw, entries: Raw, profile: Raw) {
  for (const e of entries || []) {
    const k = canon(e);
    const at = into.find((x: Raw) => x.__k === k);
    if (at) {
      if (!at.bases.some((b: Raw) => b.profile === profile && b.basis === e.basis && b.confirm_by === e.confirm_by))
        at.bases.push(basisOf(profile, e.basis, e));
    } else into.push(Object.assign(tag(e, profile), { __k: k }));
  }
}
const strip = (arr: Raw) =>
  arr.map((e: Raw) => {
    const { __k, ...rest } = e;
    return rest;
  });

// A one-value fact that carries its own basis, kept as its first giver wrote it and tagged with every giver's basis.
const keep = (given: Raw) => ({
  ...copy(given[0].value),
  profile: given[0].profile,
  bases: given.map((g: Raw) => basisOf(g.profile, g.basis, g.value)),
});

// Whether every giver gives the same value.
function agree(given: Raw) {
  const ks = [...new Set(given.map((g: Raw) => canon(g.value)))];
  return ks.length <= 1;
}

// The fiscal years as one: of each body named, and of whoever isn't (`*`); and of each level that a profile gives an
// entry of its own, compared with what the others say of that level, by such an entry or by their `*`. The `*` that is
// kept leaves such a level out, so no level's year stands twice.
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
function fiscalYears(profiles: readonly Raw[], conflict: (at: string, values: Raw) => void): Raw[] {
  const given: Raw[] = profiles.flatMap((p: Raw) =>
    (p.fiscal_year || []).map((e: Raw) => ({ profile: p.id, value: e, basis: e.basis })),
  );
  const kept: Raw[] = [];
  for (const body of new Set(given.filter((g: Raw) => own(g.value, "body")).map((g: Raw) => g.value.body))) {
    const its = given.filter((g: Raw) => g.value.body === body);
    if (agree(its)) kept.push(keep(its));
    else conflict(`fiscal_year[${body}]`, its);
  }
  const every = kept.find((e: Raw) => e.body === "*");
  for (const level of bodyLevels) {
    const its = given.filter((g: Raw) => g.value.level === level);
    if (!its.length) continue;
    const all = given.filter((g: Raw) => its.includes(g) || (g.value.body === "*" && g.value.bodies.includes(level)));
    const years = all.map((g: Raw) => (({ body, bodies, level: _, ...year }) => ({ value: year }))(g.value));
    if (agree(years)) kept.push({ ...keep(its), bases: all.map((g: Raw) => basisOf(g.profile, g.basis, g.value)) });
    else conflict(`fiscal_year[${level}]`, all);
    if (every) every.bodies = every.bodies.filter((one: Raw) => one !== level);
  }
  return kept;
}

/** Combines the active profiles in order into one view, reporting each one-value fact the profiles disagree on. */
export function combine(
  entries: readonly (ProfileId | Profile)[],
  memo: CombineMemo | undefined = undefined,
): Combination {
  if (!Array.isArray(entries)) return { ok: false, errors: [{ at: null, code: "not_a_list", errors: [] }] };
  // A caller's list is read once into a plain array; one that cannot be read (a throwing proxy) is refused here, so
  // an exception from the merge itself is always this package's defect.
  let items: unknown[];
  try {
    items = Array.from(entries);
  } catch {
    return { ok: false, errors: [{ at: null, code: "not_a_list", errors: [] }] };
  }
  // Only a list of held ids is memoized: its answer depends on the ids alone, while a profile object given by the
  // caller could differ under the same id. The memo keeps a frozen copy and every caller gets its own copy back, so
  // no caller's change reaches another's answer.
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  if (memo === undefined || !items.every((x: unknown) => typeof x === "string")) return combineInner(items);
  const ids = Object.freeze(items as ProfileId[]);
  const kept = memo.get(ids);
  if (kept !== undefined) return copy(kept) as Combination;
  const made = combineInner(items);
  memo.set(ids, deepFreeze(copy(made) as Combination));
  return made;
}

/** The team's governing zone: its own when that is a zone, else the combined view's, else null. Never throws. */
export function governingZone(
  profileIds: readonly ProfileId[],
  teamZone: string | null,
  // A default keeps the function's length at its two required parameters, as callers that check arity expect.
  memo: CombineMemo | undefined = undefined,
): string | null {
  if (isTimeZone(teamZone)) return teamZone;
  if (!Array.isArray(profileIds)) return null;
  // As in `combine`, a list that cannot be read is answered, not thrown.
  let ids: ProfileId[];
  try {
    ids = Array.from(profileIds);
  } catch {
    return null;
  }
  if (ids.length === 0) return null;
  const r = combine(ids, memo);
  const v: unknown = r.ok ? (r.view.time_zone as Raw)?.value : null;
  return isTimeZone(v) ? v : null;
}

function combineInner(entries: readonly unknown[]): Combination {
  const errors: CombineFault[] = [];
  const profiles: Raw[] = [];
  const seen = new Map<string, Raw>();
  entries.forEach((item: unknown, i: number) => {
    let p: Raw;
    if (typeof item === "string") {
      p = get(item as ProfileId);
      if (!p) {
        errors.push({ at: i, code: "unknown_profile", errors: [] });
        return;
      }
    } else {
      const v = validate(item);
      if (!v.ok) {
        errors.push({ at: i, code: "invalid_profile", errors: v.errors });
        return;
      }
      p = copy(item);
    }
    // Two different profiles under one id could not be told apart in the view's tags, so that is refused rather
    // than one of them chosen.
    if (seen.has(p.id)) {
      if (stable(seen.get(p.id)) !== stable(p)) errors.push({ at: i, code: "invalid_profile", errors: [] });
      return;
    }
    seen.set(p.id, p);
    profiles.push(p);
  });
  if (errors.length) return { ok: false, errors };
  return { ok: true, ...merge(profiles) };
}

// Lists are unioned; a fact that holds one value is kept only when the profiles agree, and otherwise withheld and
// reported, so a missing fact reads as undetermined rather than as one profile's choice.
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
function merge(profiles: Raw[]): { view: View; conflicts: Conflict[] } {
  const conflicts: Conflict[] = [];
  const conflict = (at: string, values: Raw): void => {
    conflicts.push({ code: (/^[a-z_]+/.exec(at)?.[0] ?? at) as ConflictCode, at, values });
  };
  const view: Raw = {
    id: profiles.map((p: Raw) => p.id).join("+"),
    name: profiles.map((p: Raw) => p.name).join("; "),
    covers: [...new Set(profiles.flatMap((p: Raw) => p.covers))],
    test: profiles.some((p: Raw) => p.test === true),
    profiles: profiles.map((p: Raw) => p.id),
  };
  const has = (sec: Raw) => profiles.some((p: Raw) => own(p, sec));

  if (has("spaces")) {
    view.spaces = {};
    for (const space of idSpaces) {
      const givers = profiles.filter((p: Raw) => p.spaces && p.spaces[space]);
      if (!givers.length) continue;
      const s: Raw = { label: [...new Set(givers.map((p: Raw) => p.spaces[space].label))].join("; "), forms: [] };
      const byForm = new Map<Raw, Raw>();
      for (const p of givers)
        for (const f of p.spaces[space].forms || []) {
          if (!byForm.has(f.form)) byForm.set(f.form, []);
          byForm.get(f.form).push({ profile: p.id, value: f });
        }
      for (const [form, given] of byForm) {
        const vals: Raw[] = given.map((g: Raw) => ({
          profile: g.profile,
          value: (({ basis, ...rest }) => rest)(g.value),
          basis: g.value.basis,
        }));
        if (!agree(vals)) {
          conflict(`spaces.${space}.forms[${form}]`, vals);
          continue;
        }
        const merged: Raw[] = [];
        for (const g of given) union(merged, [g.value], g.profile);
        s.forms.push(...strip(merged));
      }
      if (space === "enactment" && givers.some((p: Raw) => own(p.spaces[space], "kinds"))) {
        const kinds: Raw[] = [];
        for (const p of givers)
          union(
            kinds,
            (p.spaces[space].kinds || []).map((k: Raw) => (({ floor, ...rest }) => rest)(k)),
            p.id,
          );
        const floors = new Map<Raw, Raw>();
        for (const p of givers)
          for (const k of p.spaces[space].kinds || [])
            if (k.floor) {
              if (!floors.has(k.kind)) floors.set(k.kind, []);
              floors
                .get(k.kind)
                .push({ profile: p.id, value: (({ basis, ...rest }) => rest)(k.floor), basis: k.floor.basis });
            }
        for (const [kind, given] of floors) {
          if (!agree(given)) {
            conflict(`spaces.enactment.kinds[${kind}].floor`, given);
            continue;
          }
          const floor: Raw = {
            ...given[0].value,
            basis: given[0].basis,
            profile: given[0].profile,
            bases: given.map((g: Raw) => ({ profile: g.profile, basis: g.basis })),
          };
          for (const k of kinds) if (k.kind === kind) k.floor = copy(floor);
        }
        s.kinds = strip(kinds);
      }
      // Whether the jurisdiction publishes identifiers in the space holds one value, so profiles that disagree on it
      // leave it withheld.
      const marks = givers
        .filter((p: Raw) => own(p.spaces[space], "publication"))
        .map((p: Raw) => ({
          profile: p.id,
          value: (({ basis, ...rest }) => rest)(p.spaces[space].publication),
          basis: p.spaces[space].publication.basis,
        }));
      if (marks.length) {
        if (agree(marks)) s.publication = { ...keep(marks), basis: marks[0]?.basis };
        else conflict(`spaces.${space}.publication`, marks);
      }
      view.spaces[space] = s;
    }
  }

  // A host and path name one system, or none: an address where profiles disagree names no system.
  if (has("systems") || has("mixed_hosts")) {
    const systems: Raw[] = [];
    for (const p of profiles) union(systems, p.systems || [], p.id);
    const mixed: Raw[] = [];
    for (const p of profiles) union(mixed, p.mixed_hosts || [], p.id);
    const pathKey = (s: Raw) => (s.path ? canon(s.path) : "");
    const byHostPath = new Map<Raw, Raw>();
    for (const s of systems)
      for (const h of s.hosts) {
        const k = `${h}\u0000${pathKey(s)}`;
        if (!byHostPath.has(k)) byHostPath.set(k, []);
        byHostPath.get(k).push(s);
      }
    const withheld = new Set<Raw>();
    for (const [k, ss] of byHostPath) {
      const origins = [...new Set(ss.map((s: Raw) => s.origin))];
      if (origins.length < 2) continue;
      const [host] = k.split("\u0000");
      withheld.add(k);
      conflict(
        `systems[host=${host}${ss[0].path ? ` path=${ss[0].path.re}` : ""}]`,
        ss.flatMap((s: Raw) => s.bases.map((b: Raw) => ({ profile: b.profile, value: s.origin, basis: b.basis }))),
      );
    }
    const mixedWithheld = new Set<Raw>();
    for (const m of mixed) {
      const k = `${m.host}\u0000`;

      const others = (byHostPath.get(k) || []).filter((s: Raw) => !s.path);
      if (!others.length) continue;
      withheld.add(k);
      mixedWithheld.add(m.host);
      conflict(`mixed_hosts[${m.host}]`, [
        ...m.bases.map((b: Raw) => ({ profile: b.profile, value: "mixed", basis: b.basis })),
        ...others.flatMap((s: Raw) =>
          s.bases.map((b: Raw) => ({ profile: b.profile, value: s.origin, basis: b.basis })),
        ),
      ]);
    }
    // An origin's records are asked for in one way: where profiles differ, the systems stand and the way is withheld.
    const ways = new Map<Raw, Raw[]>();
    for (const p of profiles)
      for (const s of p.systems || [])
        if (s.legislative) {
          const given = ways.get(s.origin) ?? [];
          given.push({ profile: p.id, value: s.legislative, basis: s.legislative.basis });
          ways.set(s.origin, given);
        }
    const waysWithheld = new Set<Raw>();
    for (const [origin, given] of ways) {
      if (new Set(given.map((g) => addressingKey(g.value))).size < 2) continue;
      waysWithheld.add(origin);
      conflict(
        `systems[${origin}].legislative`,
        given.map((g) => ({ ...g, value: { interface: g.value.interface, client: g.value.client } })),
      );
    }
    if (has("systems"))
      view.systems = strip(systems)
        .map((s: Raw) => {
          if (!waysWithheld.has(s.origin)) return s;
          const { legislative: _, ...rest } = s;
          return rest;
        })
        .map((s: Raw) => ({ ...s, hosts: s.hosts.filter((h: Raw) => !withheld.has(`${h}\u0000${pathKey(s)}`)) }))
        .filter((s: Raw) => s.hosts.length);
    if (has("mixed_hosts")) view.mixed_hosts = strip(mixed).filter((m: Raw) => !mixedWithheld.has(m.host));
  }

  if (has("crosswalks")) {
    const x: Raw[] = [];
    for (const p of profiles) union(x, p.crosswalks, p.id);
    view.crosswalks = strip(x);
  }

  if (has("vocabulary")) {
    view.vocabulary = {};
    for (const key of vocabularyKeys) {
      if (!profiles.some((p: Raw) => p.vocabulary && own(p.vocabulary, key))) continue;
      const v: Raw[] = [];
      for (const p of profiles) union(v, p.vocabulary && p.vocabulary[key], p.id);

      if (key === "member_types")
        for (const k of [...new Set(v.map(memberTypeKey))]) {
          const given: Raw[] = v.filter((e: Raw) => memberTypeKey(e) === k);
          if (given.length < 2) continue;
          const { member_type: t, organisation: o } = given[0];
          conflict(
            `vocabulary.member_types[${t}${o ? `/${o}` : ""}]`,
            given.flatMap((e: Raw) =>
              e.bases.map((b: Raw) => ({ profile: b.profile, value: e.capacity, basis: b.basis })),
            ),
          );
          for (const e of given) v.splice(v.indexOf(e), 1);
        }
      view.vocabulary[key] = strip(v);
    }
  }

  if (has("practice")) {
    view.practice = {};

    // A count a profile does not state is compared as unstated, never read as calendar days, so a profile silent on
    // it never agrees with one that states it.
    // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
    const given: Raw[] = profiles
      .filter((p: Raw) => p.practice && p.practice.minutes_due_days)
      .map((p: Raw) => ({
        profile: p.id,
        value: p.practice.minutes_due_days.value,
        bodies: p.practice.minutes_due_days.bodies,
        count: p.practice.minutes_due_days.count ?? null,
        closures: p.practice.minutes_due_days.closures,
        written: p.practice.minutes_due_days,
        basis: p.practice.minutes_due_days.basis,
      }));
    if (given.length && agree(given.map((g: Raw) => ({ value: [g.value, g.bodies, g.count, g.closures ?? null] }))))
      view.practice.minutes_due_days = {
        value: given[0].value,
        bodies: [...given[0].bodies],
        ...(own(given[0].written, "count") ? { count: given[0].count } : {}),
        ...(own(given[0].written, "closures") ? { closures: given[0].closures } : {}),
        basis: given[0].basis,
        profile: given[0].profile,
        bases: given.map((g: Raw) => basisOf(g.profile, g.basis, g.written)),
      };
    else if (given.length)
      conflict(
        "practice.minutes_due_days",
        given.map(({ written, count, ...g }: Raw) => (count === null ? g : { ...g, count })),
      );
  }

  if (has("locale")) {
    const given: Raw[] = profiles
      .filter((p: Raw) => p.locale)
      .map((p: Raw) => ({ profile: p.id, value: p.locale.value, basis: p.locale.basis }));
    if (agree(given))
      view.locale = {
        value: given[0].value,
        basis: given[0].basis,
        profile: given[0].profile,
        bases: given.map((g: Raw) => ({ profile: g.profile, basis: g.basis })),
      };
    else conflict("locale", given);
  }

  // The language, like the locale, holds one value; the words a profile adds to it are unioned by kind.
  if (has("language")) {
    const given: Raw[] = profiles
      .filter((p: Raw) => p.language)
      .map((p: Raw) => ({ profile: p.id, value: p.language.value, basis: p.language.basis }));
    if (agree(given))
      view.language = {
        value: given[0].value,
        basis: given[0].basis,
        profile: given[0].profile,
        bases: given.map((g: Raw) => ({ profile: g.profile, basis: g.basis })),
      };
    else conflict("language", given);
  }
  if (has("language_words")) {
    view.language_words = {};
    for (const kind of languageWordKinds) {
      if (!profiles.some((p: Raw) => p.language_words && own(p.language_words, kind))) continue;
      const v: Raw[] = [];
      for (const p of profiles) union(v, p.language_words && p.language_words[kind], p.id);
      view.language_words[kind] = strip(v);
    }
  }

  if (has("time_zone")) {
    const given: Raw[] = profiles
      .filter((p: Raw) => p.time_zone)
      .map((p: Raw) => ({ profile: p.id, value: p.time_zone, basis: p.time_zone.basis }));
    if (agree(given)) view.time_zone = keep(given);
    else conflict("time_zone", given);
  }

  for (const sec of ["search_terms", "legal_organisations", "phrasings", "rule_lists"])
    if (has(sec)) {
      const v: Raw[] = [];
      for (const p of profiles) union(v, p[sec], p.id);
      view[sec] = strip(v);
    }

  if (has("records_help")) {
    const given: Raw[] = profiles
      .filter((p: Raw) => p.records_help)
      .map((p: Raw) => ({ profile: p.id, value: p.records_help, basis: p.records_help.basis }));
    if (agree(given)) view.records_help = keep(given);
    else conflict("records_help", given);
  }

  if (has("forums")) {
    const v: Raw[] = [];
    for (const p of profiles) union(v, p.forums, p.id);
    view.forums = strip(v);
  }
  if (has("pointers")) {
    const v: Raw[] = [];
    const hoursOf = new Map<Raw, Raw>();
    for (const p of profiles)
      for (const x of p.pointers || []) {
        union(v, [x], p.id);
        if (!own(x, "hours")) continue;
        const k = canon(x);
        if (!hoursOf.has(k)) hoursOf.set(k, []);
        hoursOf.get(k).push({ profile: p.id, value: x.hours, basis: x.hours.basis });
      }
    for (const e of v) if (hoursOf.has(e.__k)) e.hours = keep(hoursOf.get(e.__k));
    view.pointers = strip(v);
  }

  if (has("records_laws")) {
    const v: Raw[] = [];
    const byName: Raw = {
      binds: new Map<Raw, Raw>(),
      stages: new Map<Raw, Raw>(),
      requesters: new Map<Raw, Raw>(),
      response: new Map<Raw, Raw>(),
    };
    const isFact = (f: string) => f === "binds" || f === "requesters";
    for (const p of profiles)
      for (const l of p.records_laws || []) {
        const { binds, stages, requesters, response, ...rest } = l;
        union(v, [rest], p.id);
        for (const f of Object.keys(byName))
          if (own(l, f)) {
            if (!byName[f].has(l.name)) byName[f].set(l.name, []);
            byName[f].get(l.name).push({ profile: p.id, value: l[f], basis: isFact(f) ? l[f].basis : l.basis });
          }
      }
    for (const [f, m] of Object.entries(byName) as [string, Map<Raw, Raw>][])
      for (const [name, given] of m) {
        if (!agree(given)) {
          conflict(`records_laws[${name}].${f}`, given);
          continue;
        }
        for (const l of v) if (l.name === name) l[f] = isFact(f) ? keep(given) : copy(given[0].value);
      }
    view.records_laws = strip(v);
  }

  // A document family that profiles disagree on is dropped whole, so no profile's reading of its citations is chosen;
  // a level or sector withheld leaves its entry without that field.
  if (has("standard_sources")) {
    const given: Raw[] = profiles.flatMap((p: Raw) =>
      (p.standard_sources || []).map((e: Raw) => ({ profile: p.id, e: copy(e) })),
    );
    const one: [(e: Raw) => string | null, [string, (e: Raw) => unknown, (e: Raw) => void][], boolean][] = [
      [
        (e: Raw) => (isObj(e.series) ? `${e.key}\u0000${e.series.key}` : null),
        [
          [
            "series.label",
            (e: Raw) => e.series.label,
            (e: Raw) => {
              delete e.series.label;
            },
          ],
          [
            "cite",
            (e: Raw) => e.cite,
            (e: Raw) => {
              delete e.cite;
            },
          ],
          [
            "normal",
            (e: Raw) => e.normal ?? null,
            (e: Raw) => {
              delete e.normal;
            },
          ],
        ],
        true,
      ],
      [
        (e: Raw) => `${e.source}\u0000${e.issuer}`,
        [
          [
            "level",
            (e: Raw) => e.level ?? null,
            (e: Raw) => {
              delete e.level;
            },
          ],

          [
            "sector",
            (e: Raw) => e.sector ?? (own(e, "level") ? "government" : null),
            (e: Raw) => {
              delete e.sector;
            },
          ],
          [
            "publication",
            (e: Raw) => (isObj(e.publication) ? e.publication.published : null),
            (e: Raw) => {
              delete e.publication;
            },
          ],
        ],
        false,
      ],
    ];
    for (const [keyOf, facts, family] of one) {
      const groups = new Map<Raw, Raw>();
      for (const g of given) {
        const k = keyOf(g.e);
        if (k === null) continue;
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(g);
      }
      for (const [k, gs] of groups) {
        if (new Set(gs.map((g: Raw) => g.profile)).size < 2) continue;
        for (const [f, read, drop] of facts) {
          const vals: Raw[] = gs.map((g: Raw) => ({ profile: g.profile, value: read(g.e), basis: g.e.basis }));
          if (agree(vals)) continue;
          conflict(`standard_sources[${k.replace("\u0000", "/")}].${f}`, vals);
          for (const g of gs) drop(g.e);
          if (family) for (const g of gs) g.dropped = true;
        }
      }
    }
    const v: Raw[] = [];
    for (const g of given) if (!g.dropped) union(v, [g.e], g.profile);
    view.standard_sources = strip(v);
  }

  if (has("counterparties")) {
    const v: Raw[] = [];
    const marks = new Map<Raw, Raw>();
    const hoursOf = new Map<Raw, Raw>();
    const zones = new Map<Raw, Raw>();
    const named: Raw = { ids: new Map<Raw, Raw>(), within: new Map<Raw, Raw>(), organisation: new Map<Raw, Raw>() };
    const push = (m: Raw, k: Raw, g: Raw) => {
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(g);
    };
    for (const p of profiles)
      for (const c of p.counterparties || []) {
        const { oversight, hours, time_zone, ids, within, organisation, ...rest } = c;
        union(v, [rest], p.id);
        const k = `${c.role}\u0000${c.body}`;
        if (own(c, "oversight")) push(marks, k, { profile: p.id, value: oversight, basis: c.basis });
        if (own(c, "hours")) push(hoursOf, k, { profile: p.id, value: hours, basis: hours.basis });
        if (own(c, "time_zone")) push(zones, k, { profile: p.id, value: time_zone, basis: time_zone.basis });
        for (const f of Object.keys(named))
          if (own(c, f)) push(named[f], k, { profile: p.id, value: c[f], basis: c.basis });
      }
    const each = (k: Raw, fn: Raw) => {
      const [role, body] = k.split("\u0000");
      for (const c of v) if (c.role === role && c.body === body) fn(c);
    };
    for (const [k, given] of marks) {
      if (agree(given)) {
        each(k, (c: Raw) => {
          c.oversight = given[0].value;
        });
        continue;
      }
      const [role, body] = k.split("\u0000");
      conflict(`counterparties[${role}/${body}].oversight`, given);
    }
    for (const [k, given] of hoursOf) {
      if (agree(given)) {
        each(k, (c: Raw) => {
          c.hours = keep(given);
        });
        continue;
      }
      const [role, body] = k.split("\u0000");
      conflict(`counterparties[${role}/${body}].hours`, given);
    }
    for (const [k, given] of zones) {
      if (agree(given)) {
        each(k, (c: Raw) => {
          c.time_zone = keep(given);
        });
        continue;
      }
      const [role, body] = k.split("\u0000");
      conflict(`counterparties[${role}/${body}].time_zone`, given);
    }
    for (const [f, m] of Object.entries(named) as [string, Map<Raw, Raw>][])
      for (const [k, given] of m) {
        if (agree(given)) {
          each(k, (c: Raw) => {
            c[f] = copy(given[0].value);
          });
          continue;
        }
        const [role, body] = k.split("\u0000");
        conflict(`counterparties[${role}/${body}].${f}`, given);
      }
    view.counterparties = strip(v);
  }

  if (has("action_kinds")) {
    const byKind = new Map<Raw, Raw>();
    for (const p of profiles)
      for (const k of p.action_kinds || []) {
        if (!byKind.has(k.kind)) byKind.set(k.kind, []);
        byKind.get(k.kind).push({ profile: p.id, k });
      }
    view.action_kinds = [] as Raw[];
    const binding = new Map<Raw, Raw[]>(
      (view.records_laws || []).filter((l: Raw) => own(l, "binds")).map((l: Raw) => [l.name, l.binds.levels]),
    );
    for (const [kind, given] of byKind) {
      const labels = [...new Set(given.map((g: Raw) => g.k.label))];
      const e: Raw = { kind, label: labels.join("; "), labels };
      const laws = [...new Set(given.flatMap((g: Raw) => g.k.laws || []))];
      // Laws that bind no body in common can't all be this kind's, and none is chosen.
      if (apart(laws.flatMap((l: Raw) => (binding.has(l) ? [binding.get(l)] : []))))
        conflict(
          `action_kinds[${kind}].laws`,
          given
            .filter((g: Raw) => own(g.k, "laws"))
            .map((g: Raw) => ({ profile: g.profile, value: copy(g.k.laws), basis: g.k.basis })),
        );
      else if (given.some((g: Raw) => own(g.k, "laws"))) e.laws = laws;
      for (const f of ["tier", "venue", "template", "advisory", "evidence", "shape"]) {
        const carriesBasis = f === "venue" || f === "evidence" || f === "template";
        const vals: Raw[] = given
          .filter((g: Raw) => own(g.k, f))
          .map((g: Raw) => {
            let value = copy(g.k[f]);
            if (f === "venue" && isObj(value)) {
              const { office, hours, time_zone, cutoff, receipt, outages, facts, ...rest } = value;
              value = rest;
            }
            return { profile: g.profile, value, basis: carriesBasis ? g.k[f].basis : g.k.basis };
          });
        if (!vals.length) continue;
        if (agree(vals)) e[f] = !carriesBasis ? vals[0].value : keep(vals);
        else conflict(`action_kinds[${kind}].${f}`, vals);
      }
      if (e.venue) {
        // Which office it is has no basis but the venue's.
        for (const f of ["office", "hours", "cutoff", "receipt", "time_zone"]) {
          const vs: Raw[] = given
            .filter((g: Raw) => isObj(g.k.venue) && own(g.k.venue, f))
            .map((g: Raw) => ({
              profile: g.profile,
              value: g.k.venue[f],
              basis: g.k.venue[f].basis ?? g.k.venue.basis,
            }));
          if (vs.length && agree(vs)) e.venue[f] = keep(vs);
          else if (vs.length) conflict(`action_kinds[${kind}].venue.${f}`, vs);
        }
        if (given.some((g: Raw) => isObj(g.k.venue) && own(g.k.venue, "outages"))) {
          const o: Raw[] = [];
          for (const g of given) if (isObj(g.k.venue)) union(o, g.k.venue.outages, g.profile);
          e.venue.outages = strip(o);
        }

        if (given.some((g: Raw) => isObj(g.k.venue) && own(g.k.venue, "facts"))) {
          const byFact = new Map<Raw, Raw>();
          for (const g of given)
            if (isObj(g.k.venue))
              for (const x of g.k.venue.facts || []) {
                if (!byFact.has(x.fact)) byFact.set(x.fact, []);
                byFact.get(x.fact).push({ profile: g.profile, value: x, basis: x.basis });
              }
          e.venue.facts = [] as Raw[];
          for (const [fact, vs] of byFact) {
            if (agree(vs)) e.venue.facts.push(keep(vs));
            else conflict(`action_kinds[${kind}].venue.facts[${fact}]`, vs);
          }
        }
      }

      const setOf = (k: Raw) =>
        own(k, "templates") ? k.templates : own(k, "template") ? [{ ...k.template, purpose: "initial" }] : null;
      if (!given.some((g: Raw) => own(g.k, "templates"))) {
        if (e.template) e.templates = [{ ...copy(e.template), purpose: "initial" }];
      } else if (given.some((g: Raw) => setOf(g.k))) {
        const byPurpose = new Map<Raw, Raw>();
        for (const g of given)
          for (const t of setOf(g.k) || []) {
            if (!byPurpose.has(t.purpose)) byPurpose.set(t.purpose, []);
            byPurpose.get(t.purpose).push({ profile: g.profile, value: t, basis: t.basis });
          }
        e.templates = [] as Raw[];
        for (const [purpose, vs] of byPurpose) {
          if (agree(vs)) e.templates.push(keep(vs));
          else {
            conflict(`action_kinds[${kind}].templates[${purpose}]`, vs);
            if (purpose === "initial") delete e.template;
          }
        }
      }
      e.basis = given[0].k.basis;
      e.profile = given[0].profile;
      e.bases = given.map((g: Raw) => ({ profile: g.profile, basis: g.k.basis }));
      view.action_kinds.push(e);
    }
  }

  if (has("deadlines")) {
    const byRule = new Map<Raw, Raw>();
    for (const p of profiles)
      for (const d of p.deadlines || []) {
        const k = `${d.rule}\u0000${d.applies_to}`;
        if (!byRule.has(k)) byRule.set(k, []);
        byRule.get(k).push({ profile: p.id, d: normalDeadline(d) });
      }
    view.deadlines = [] as Raw[];
    for (const given of byRule.values()) {
      const { rule, applies_to } = given[0].d;
      const e: Raw = { rule, applies_to };
      for (const f of deadlineOneValue) {
        const vals: Raw[] = given
          .filter((g: Raw) => own(g.d, f))
          .map((g: Raw) => ({ profile: g.profile, value: copy(g.d[f]), basis: g.d.basis }));
        if (!vals.length) continue;
        if (!agree(vals)) {
          conflict(`deadlines[${rule}/${applies_to}].${f}`, vals);
          continue;
        }
        e[f] = f === "observed" ? keep(vals.map((v: Raw) => ({ ...v, basis: v.value.basis }))) : vals[0].value;
      }
      if (e.units === "days" && own(e, "amount")) e.days = e.amount;
      e.citation = [...new Set(given.map((g: Raw) => g.d.citation))].join("; ");
      e.basis = given[0].d.basis;
      e.profile = given[0].profile;
      e.bases = given.map((g: Raw) => basisOf(g.profile, g.d.basis, g.d));
      view.deadlines.push(e);
    }
  }

  if (has("holidays")) {
    const byKey = new Map<Raw, Raw>();
    const byDate = (a: Raw, b: Raw) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    for (const p of profiles)
      for (const h of p.holidays || []) {
        const k = `${h.year}\u0000${listKey(h)}\u0000${officesKey(h.offices)}`;
        if (!byKey.has(k)) byKey.set(k, []);
        byKey.get(k).push({
          profile: p.id,
          h,
          value: h.days.slice().sort(byDate),
          status: h.status,
          citation: h.citation,
          basis: h.basis,
        });
      }
    view.holidays = [] as Raw[];
    for (const given of byKey.values()) {
      const { year, offices, list: named } = given[0].h;
      if (!agree(given.map((g: Raw) => ({ value: { days: g.value, status: g.status, citation: g.citation } })))) {
        const whose = offices
          ? ` for ${offices.map((o: Raw) => (typeof o === "string" ? o : `${o.venue}'s venue`)).join(", ")}`
          : "";
        conflict(
          `holidays[${year}${named ? ` list=${named}` : ""}${offices ? ` offices=${officesKey(offices).replace(/\u0001/g, ",")}` : ""}]`,
          given.map((g: Raw) => ({ profile: g.profile, value: g.value, status: g.status, basis: g.basis })),
        );
        continue;
      }
      view.holidays.push({
        year,
        ...(named
          ? { list: named, citation: given[0].citation }
          : given[0].citation
            ? { citation: given[0].citation }
            : {}),
        ...(offices ? { offices: copy(offices) } : {}),
        days: copy(given[0].value),
        status: given[0].status,
        basis: given[0].basis,
        profile: given[0].profile,
        bases: given.map((g: Raw) => basisOf(g.profile, g.basis, g.h)),
      });
    }
  }

  for (const sec of ["weekend", "week_start", "instrument_key", "address_form"]) {
    if (!has(sec)) continue;
    const given: Raw[] = profiles
      .filter((p: Raw) => p[sec])
      .map((p: Raw) => ({ profile: p.id, value: p[sec], basis: p[sec].basis }));
    if (agree(given)) view[sec] = keep(given);
    else conflict(sec, given);
  }
  const localityKey = townKeys(
    view.address_form,
    profiles.flatMap((p: Raw) => p.localities || []),
  );
  for (const [sec, keyOf] of [...onePerKey, ["localities", localityKey] as const]) {
    if (!has(sec)) continue;
    const byKey = new Map<Raw, Raw>();
    for (const p of profiles)
      for (const e of p[sec] || []) {
        const k = keyOf(e);
        if (!byKey.has(k)) byKey.set(k, []);
        byKey.get(k).push({ profile: p.id, value: e, basis: e.basis });
      }
    view[sec] = [] as Raw[];
    for (const [k, given] of byKey) {
      if (agree(given)) {
        const kept = keep(given);
        if (sec === "localities")
          for (const f of townFacts)
            if (own(kept, f))
              kept[f] = keep(given.map((g: Raw) => ({ ...g, value: g.value[f], basis: g.value[f].basis })));
        view[sec].push(kept);
      } else conflict(`${sec}[${k.replace(/\u0000/g, "/")}]`, given);
    }
  }
  if (has("fiscal_year")) view.fiscal_year = fiscalYears(profiles, conflict);
  if (has("action_kinds")) {
    const kindsIn = (entries: Raw) => new Set((entries || []).map((g: Raw) => g.kind));
    const held = kindsIn(view.procedure_guides);
    const given = kindsIn(profiles.flatMap((p: Raw) => p.procedure_guides || []));
    // A profile that holds a kind and does not say that it follows no procedure says that it follows one.
    const parted = new Set<Raw>();
    const without = new Set<Raw>();
    for (const { kind } of view.action_kinds) {
      const says = profiles.flatMap((p: Raw) =>
        (p.action_kinds || [])
          .filter((k: Raw) => k.kind === kind)
          .map((k: Raw) => ({ profile: p.id, value: own(k, "procedure") ? k.procedure : null, basis: k.basis })),
      );
      if (says.every((s: Raw) => s.value === "none")) without.add(kind);
      else if (!agree(says)) {
        parted.add(kind);
        conflict(`action_kinds[${kind}].procedure`, says);
      }
    }
    // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
    if (view.procedure_guides) view.procedure_guides = view.procedure_guides.filter((g: Raw) => !parted.has(g.kind));
    // canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
    for (const k of view.action_kinds)
      k.guide = (
        parted.has(k.kind)
          ? "withheld"
          : held.has(k.kind)
            ? "held"
            : given.has(k.kind)
              ? "withheld"
              : without.has(k.kind)
                ? "none"
                : "missing"
      ) satisfies GuideState;
  }
  for (const sec of ["proceeding_kinds", "identifier_schemes", "classification_schemes", "recurrences"])
    if (has(sec)) {
      const v: Raw[] = [];
      for (const p of profiles) union(v, p[sec], p.id);
      view[sec] = strip(v);
    }

  if (has("local_names")) {
    const byName = new Map<Raw, Raw>();
    for (const p of profiles)
      for (const n of p.local_names || []) {
        const k = `${n.name}\u0000${n.kind}`;
        if (!byName.has(k)) byName.set(k, []);
        byName.get(k).push({ profile: p.id, n });
      }
    view.local_names = [] as Raw[];
    for (const given of byName.values()) {
      const { name, kind } = given[0].n;
      const e: Raw = { name, kind };
      for (const f of ["explanations", "translations"]) {
        if (!given.some((g: Raw) => own(g.n, f))) continue;
        const byLocale = new Map<Raw, Raw>();
        for (const g of given)
          for (const x of g.n[f] || []) {
            const l = localeKey(x.locale);
            if (!byLocale.has(l)) byLocale.set(l, []);
            byLocale.get(l).push({ profile: g.profile, value: x.text, x, basis: x.basis });
          }
        e[f] = [] as Raw[];
        for (const [l, vals] of byLocale) {
          if (!agree(vals)) {
            conflict(
              `local_names[${name}/${kind}].${f}[${l}]`,
              vals.map(({ x, ...v }: Raw) => v),
            );
            continue;
          }
          const kept = keep(vals.map((v: Raw) => ({ ...v, value: v.x })));
          if (f === "translations") kept.source = [...new Set(vals.map((v: Raw) => v.x.source))].join("; ");
          e[f].push(kept);
        }
      }
      e.basis = given[0].n.basis;
      e.profile = given[0].profile;
      e.bases = given.map((g: Raw) => ({ profile: g.profile, basis: g.n.basis }));
      view.local_names.push(e);
    }
  }

  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  if (has("public_registers")) {
    view.public_registers = {};
    for (const { name, key } of registerLists) {
      if (name === "limits") {
        // A limit is held as each profile states it, never withheld: the reader tells what they say of one together.
        const v: Raw[] = [];
        for (const p of profiles) union(v, p.public_registers?.limits, p.id);
        if (v.length > 0) view.public_registers.limits = strip(v);
        continue;
      }
      const byKey = new Map<Raw, Raw>();
      for (const p of profiles)
        for (const e of p.public_registers?.[name] || []) {
          if (!byKey.has(e[key])) byKey.set(e[key], []);
          byKey.get(e[key]).push({ profile: p.id, value: e, basis: e.basis });
        }
      const kept: Raw[] = [];
      for (const [k, given] of byKey) {
        if (agree(given)) kept.push(keep(given));
        else conflict(`public_registers.${name}[${k}]`, given);
      }
      if (byKey.size > 0) view.public_registers[name] = kept;
    }
  }

  return { view, conflicts };
}
