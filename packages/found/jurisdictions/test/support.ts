// What the tests share: the contract's items read loosely, so a test can reach into a view or a refusal without
// narrowing it first; the profile's closed lists as the tests expect them, stated here independently of the package;
// and independent readings of a value in a form, of the system an address names, and of every fact carrying a basis.
import * as contract from "../contract.ts";

export const list = (): any[] => contract.list();
export const get = (id: unknown): any => contract.get(id as contract.ProfileId);
/** A validation with its faults listed either way: none when it passes. */
export const validate = (profile: unknown): any => {
  const r = contract.validate(profile);
  return r.ok ? { ok: true, errors: [] } : { ok: false, errors: r.errors };
};
export const combine = (profiles: unknown, memo?: contract.CombineMemo): any =>
  contract.combine(profiles as contract.ProfileId[], memo);
export const governingZone = (
  ids: unknown,
  zone: unknown,
  memo: contract.CombineMemo | undefined = undefined,
): string | null => contract.governingZone(ids as contract.ProfileId[], zone as string | null, memo);
export const bodyLevel = contract.bodyLevel;
export const isLocale = contract.isLocale;

const rx = (p: any) => new RegExp(p.re, p.flags || "");
const atStart = (p: any) => new RegExp(`^(?:${p.re})`, p.flags || "");

export function applyForm(form: any, raw: any, prefixes: any[] = []) {
  let v = String(raw == null ? "" : raw).trim();
  for (const p of prefixes) v = v.replace(atStart(p), "");
  const c = form.clean || {};
  for (const p of c.strip || []) v = v.replace(atStart(p), "");
  v = c.spaces === "remove" ? v.replace(/\s+/g, "") : v.replace(/\s+/g, " ").trim();
  if (c.upper) v = v.toUpperCase();
  if (!v) return null;
  const m = rx(form.pattern).exec(v);
  if (!m) return null;
  return form.normal
    .map((part: any) => {
      if (typeof part === "string") return part;
      let g: any = m[part.group];
      if (g == null) g = part.default ?? "";
      if (part.unpad) g = g.replace(/^0+(?=.)/, "");
      if (part.upper) g = g.toUpperCase();
      return g;
    })
    .join("");
}

export function recogniseIn(view: any, space: any, raw: any): any {
  const s = view.spaces && view.spaces[space];
  if (!s) return null;
  let kind = null;
  const cleaned = String(raw == null ? "" : raw)
    .trim()
    .replace(/\s+/g, " ");
  for (const k of s.kinds || [])
    if (atStart(k.prefix).test(cleaned) && cleaned.replace(atStart(k.prefix), "")) {
      kind = k.kind;
      break;
    }
  const prefixes = kind ? [s.kinds.find((k: any) => k.kind === kind).prefix] : [];
  for (const f of s.forms) {
    const normal = applyForm(f, cleaned, prefixes);
    if (normal != null) return { space, form: f.form, normal, kind };
  }
  return null;
}

export function systemOf(view: any, address: any) {
  let u;
  try {
    u = new URL(String(address));
  } catch {
    return { origin: null };
  }
  const host = u.hostname.toLowerCase();
  const path = u.pathname + u.search;
  for (const s of view.systems || []) {
    if (!s.hosts.includes(host)) continue;
    if (s.path && !rx(s.path).test(path)) continue;
    return { origin: s.origin, republishes: s.republishes === true, provenance_stated: s.provenance_stated !== false };
  }
  if ((view.mixed_hosts || []).some((m: any) => m.host === host)) return { origin: null, mixed: true };
  return { origin: null };
}

export function walkFacts(p: any, fn: any) {
  const each = (arr: any, path: any) =>
    (Array.isArray(arr) ? arr : []).forEach((e: any, i: any) => fn(e, `${path}[${i}]`));
  for (const [name, s] of Object.entries<any>(p.spaces || {})) {
    (s.forms || []).forEach((f: any, i: any) => fn(f, `spaces.${name}.forms[${i}]`));
    (s.kinds || []).forEach((k: any, i: any) => {
      fn(k, `spaces.${name}.kinds[${i}]`);
      if (k.floor) fn(k.floor, `spaces.${name}.kinds[${i}].floor`);
    });
  }
  each(p.systems, "systems");
  each(p.mixed_hosts, "mixed_hosts");
  each(p.crosswalks, "crosswalks");
  for (const [key, entries] of Object.entries(p.vocabulary || {})) each(entries, `vocabulary.${key}`);
  if (p.practice && p.practice.minutes_due_days) fn(p.practice.minutes_due_days, "practice.minutes_due_days");
  if (p.locale) fn(p.locale, "locale");
  if (p.time_zone) fn(p.time_zone, "time_zone");
  for (const s of [
    "search_terms",
    "records_laws",
    "standard_sources",
    "counterparties",
    "deadlines",
    "legal_organisations",
    "holidays",
  ])
    each(p[s], s);
  (p.counterparties || []).forEach((c: any, i: any) => {
    if (c.hours) fn(c.hours, `counterparties[${i}].hours`);
  });
  (p.action_kinds || []).forEach((k: any, i: any) => {
    fn(k, `action_kinds[${i}]`);
    if (k.venue) fn(k.venue, `action_kinds[${i}].venue`);
    if (k.venue && k.venue.hours) fn(k.venue.hours, `action_kinds[${i}].venue.hours`);
    if (k.evidence) fn(k.evidence, `action_kinds[${i}].evidence`);
    if (k.template && typeof k.template === "object") fn(k.template, `action_kinds[${i}].template`);

    for (const f of ["cutoff", "receipt"]) if (k.venue && k.venue[f]) fn(k.venue[f], `action_kinds[${i}].venue.${f}`);
    if (k.venue) each(k.venue.outages, `action_kinds[${i}].venue.outages`);
  });

  (p.deadlines || []).forEach((d: any, i: any) => {
    if (d.observed) fn(d.observed, `deadlines[${i}].observed`);
  });
  for (const s of ["weekend", "week_start", "instrument_key", "address_form"]) if (p[s]) fn(p[s], s);
  each(p.localities, "localities");
  (p.localities || []).forEach((t: any, i: any) => {
    for (const f of ["neighborhoods", "districts", "points"]) if (t[f]) fn(t[f], `localities[${i}].${f}`);
  });
  for (const s of [
    "computation",
    "fiscal_year",
    "law_ranks",
    "proceeding_kinds",
    "proceeding_flows",
    "identifier_schemes",
    "classification_schemes",
    "lawful_demands",
    "recurrences",
  ])
    each(p[s], s);

  (p.local_names || []).forEach((n: any, i: any) => {
    fn(n, `local_names[${i}]`);
    each(n.explanations, `local_names[${i}].explanations`);
    each(n.translations, `local_names[${i}].translations`);
  });

  (p.counterparties || []).forEach((c: any, i: any) => {
    if (c.time_zone) fn(c.time_zone, `counterparties[${i}].time_zone`);
  });
  (p.records_laws || []).forEach((l: any, i: any) => {
    if (l.requesters) fn(l.requesters, `records_laws[${i}].requesters`);
  });
  (p.action_kinds || []).forEach((k: any, i: any) => {
    each(k.templates, `action_kinds[${i}].templates`);
    if (k.venue && k.venue.time_zone) fn(k.venue.time_zone, `action_kinds[${i}].venue.time_zone`);
    if (k.venue) each(k.venue.facts, `action_kinds[${i}].venue.facts`);
  });
  for (const s of ["legal_facts", "procedure_guides", "phrasings"]) each(p[s], s);

  each(p.pointers, "pointers");
  (p.pointers || []).forEach((x: any, i: any) => {
    if (x.hours) fn(x.hours, `pointers[${i}].hours`);
  });

  if (p.records_help) fn(p.records_help, "records_help");
  each(p.forums, "forums");
  for (const s of ["limits", "words"]) each((p.public_registers || {})[s], `public_registers.${s}`);
}

walkFacts.at = (p: any, path: any) =>
  path
    .split(/\.|\[|\]\.?/)
    .filter(Boolean)
    .reduce((o: any, k: any) => o[/^\d+$/.test(k) ? Number(k) : k], p);

export const sections = Object.freeze([
  "id",
  "name",
  "covers",
  "test",
  "spaces",
  "systems",
  "mixed_hosts",
  "crosswalks",
  "vocabulary",
  "practice",
  "search_terms",
  "records_laws",
  "standard_sources",
  "counterparties",
  "action_kinds",
  "deadlines",
  "legal_organisations",
  "holidays",
  "locale",
  "time_zone",
  "weekend",
  "week_start",
  "computation",
  "fiscal_year",
  "law_ranks",
  "instrument_key",
  "proceeding_kinds",
  "proceeding_flows",
  "identifier_schemes",
  "classification_schemes",
  "lawful_demands",
  "recurrences",
  "local_names",
  "legal_facts",
  "procedure_guides",
  "phrasings",
  "pointers",
  "records_help",
  "forums",
  "address_form",
  "localities",
  "public_registers",
]);
export const idSpaces = contract.idSpaces;
export const vocabularyKeys = Object.freeze([
  "furniture",
  "bodies",
  "member_titles",
  "enactment_markers",
  "codes",
  "file_numbers",
  "report_titles",
  "report_sections",
  "recommendation_openers",
  "template_blanks",
  "amending",
  "meeting_markers",
  "body_variants",
  "roster_words",
  "roster_headers",
  "staff_titles",
  "financial_report_titles",
  "budget_book_titles",
  "financial_headings",
  "fiscal_year_forms",
  "budget_headers",
  "vote_values",
  "response_statuses",
  "member_types",
  "policy_headers",
]);
export const sourceKinds = Object.freeze([
  "statute",
  "regulation",
  "ordinance",
  "court",
  "agency",
  "policy",
  "commitment",
]);
export const standardSourceKinds = contract.standardSourceKinds;
export const citationSourceKinds = contract.citationSourceKinds;
export const issuerSectors = contract.issuerSectors;
export const lawLevels = contract.lawLevels;
export const counterpartyLevels = Object.freeze(["state", "county", "city", "district"]);
export const localNameKinds = Object.freeze(["office", "law", "program", "place"]);
export const periodStarts = contract.periodStarts;
export const rereadDue = contract.rereadDue;
export const periodUnits = contract.periodUnits;
export const dutyHolders = contract.dutyHolders;
export const legalFactTriggers = contract.legalFactTriggers;
export const phrasingKinds = contract.phrasingKinds;
export const forumKinds = contract.forumKinds;
export const venueFacts = Object.freeze([
  "how_to_submit",
  "anonymity",
  "publishes",
  "public_listing",
  "speaker_limit",
  "comment_cutoff",
  "page_limit",
  "interpreter_lead",
  "delivery_point",
]);
export const kindShapes = Object.freeze(["recognition"]);
export const pointerKinds = Object.freeze(["legalaid", "selfhelp", "service", "agency", "representative", "tipline"]);
export const policyHeaderFields = Object.freeze([
  "type",
  "number",
  "title",
  "effective",
  "supersedes",
  "reference",
  "coordinator",
  "review_due",
  "revision_cycle",
]);
export const recordsHelpCitations = Object.freeze([
  "answer",
  "extend",
  "assist",
  "segregate",
  "refuse_in_writing",
  "electronic",
  "cost",
  "cost_electronic",
  "inspect_photograph",
  "purpose",
]);
export const templateFields = Object.freeze([
  "id",
  "version",
  "use",
  "text",
  "notes",
  "authored_by",
  "contributors",
  "reviews",
  "sources",
  "basis",
]);
// canon:r6728c — Every evidence scale shares one A to D scale: A easiest for someone else to check, D a person's word alone
export const grades = Object.freeze(["A", "B", "C", "D"]);
