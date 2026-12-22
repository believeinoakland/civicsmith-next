// Ids, slugs and annotation ids. An id is written `<PREFIX>-<year>-<core>`, then `-<slug>` for a kind that carries
// one; neither the prefix, the year nor the core holds a hyphen, so an id splits at its first three.
import type {
  AnnotationId,
  AnnotationIdMalformed,
  AnnotationIdParts,
  CoreMalformed,
  Id,
  IdForm,
  IdKind,
  IdMalformed,
  IdOtherKind,
  Instant,
  Outcome,
  PrefixMalformed,
  ReadSlug,
  ReadSlugMalformed,
  Slug,
  SlugMalformed,
  SlugMismatch,
  YearMalformed,
} from "../contract.ts";
import { momentOf } from "./instants.ts";
import { accept, refuse } from "./outcome.ts";

const PREFIX = /^[A-Z]{2,}$/;
const YEAR = /^\d{4}$/;
const CORE: Readonly<Record<IdForm, RegExp>> = { sequential: /^\d{4,}$/, opaque: /^[a-z0-9]{16}$/ };
// canon:a7ncz0 — The id grammar
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+){1,5}$/;
// canon:a7ncz0 — The id grammar
const READ_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function declareIdKind<P extends string>(
  prefix: P,
  form: IdForm,
  legacyForm: IdForm | null,
  slugged: boolean,
  legacySlugged?: boolean,
): Outcome<IdKind<P>, PrefixMalformed> {
  if (!PREFIX.test(prefix)) return refuse("prefix_malformed");
  const earlier = legacyForm === null ? slugged : (legacySlugged ?? slugged);
  return accept(Object.freeze({ prefix, form, legacyForm, slugged, legacySlugged: earlier }) as IdKind<P>);
}

export function parseSlug(value: unknown): Outcome<Slug, SlugMalformed> {
  return typeof value === "string" && SLUG.test(value) ? accept(value as Slug) : refuse("slug_malformed");
}

export function parseReadSlug(value: unknown): Outcome<ReadSlug, ReadSlugMalformed> {
  return typeof value === "string" && READ_SLUG.test(value) ? accept(value as ReadSlug) : refuse("read_slug_malformed");
}

type IdParts = { readonly prefix: string; readonly core: string; readonly slug: string | null };

// Splits a value written in the id grammar of some kind, reading its core in either form and its slug in the wider
// earlier form; `null` when it is written in no kind's grammar.
function splitId(value: unknown): IdParts | null {
  if (typeof value !== "string") return null;
  const [prefix, year, core, ...rest] = value.split("-");
  if (prefix === undefined || year === undefined || core === undefined) return null;
  if (!PREFIX.test(prefix) || !YEAR.test(year)) return null;
  if (!CORE.sequential.test(core) && !CORE.opaque.test(core)) return null;
  const slug = rest.length === 0 ? null : rest.join("-");
  if (slug !== null && !READ_SLUG.test(slug)) return null;
  return { prefix, core, slug };
}

// canon:a7ncz0 — The id grammar
// canon:y3v11t — A canonical id is assigned at creation and never changes
export function parseId<P extends string>(kind: IdKind<P>, value: unknown): Outcome<Id<P>, IdMalformed | IdOtherKind> {
  const parts = splitId(value);
  if (parts === null) return refuse("id_malformed");
  if (parts.prefix !== kind.prefix) return refuse("id_other_kind");
  const { core } = parts;
  const slugged = parts.slug !== null;
  // A core of sixteen digits is written in either form, so each form is asked with its own slug.
  const current = CORE[kind.form].test(core) && slugged === kind.slugged;
  const earlier = kind.legacyForm !== null && CORE[kind.legacyForm].test(core) && slugged === kind.legacySlugged;
  if (!current && !earlier) return refuse("id_malformed");
  return accept(value as Id<P>);
}

// canon:a7ncz0 — The id grammar
export function composeId<P extends string>(
  kind: IdKind<P>,
  year: number,
  core: string,
  slug: Slug | null,
): Outcome<Id<P>, YearMalformed | CoreMalformed | SlugMismatch> {
  if (!Number.isInteger(year) || year < 1000 || year > 9999) return refuse("year_malformed");
  if (!CORE[kind.form].test(core)) return refuse("core_malformed");
  if ((slug !== null) !== kind.slugged) return refuse("slug_mismatch");
  const id = `${kind.prefix}-${year}-${core}`;
  return accept((slug === null ? id : `${id}-${slug}`) as Id<P>);
}

// An annotation id is `<bundle id>.ann-<YYYYMMDD>T<HHMMSS>Z-<author>`; an id holds no dot, so the marker is found
// unambiguously.
const MARKER = ".ann-";
const STAMP = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/;

// canon:04ms2j — An annotation is identified by its instant and its author
export function composeAnnotationId(parts: AnnotationIdParts): AnnotationId {
  const stamp = `${parts.at.slice(0, 19).replace(/[-:]/g, "")}Z`;
  return `${parts.target}${MARKER}${stamp}-${parts.author}` as AnnotationId;
}

// canon:04ms2j — An annotation is identified by its instant and its author
export function parseAnnotationId(
  value: unknown,
): Outcome<
  { readonly id: AnnotationId; readonly parts: AnnotationIdParts & { readonly author: ReadSlug } },
  AnnotationIdMalformed
> {
  if (typeof value !== "string") return refuse("annotation_id_malformed");
  const marker = value.indexOf(MARKER);
  if (marker < 0) return refuse("annotation_id_malformed");
  const target = value.slice(0, marker);
  const rest = value.slice(marker + MARKER.length);
  const dash = rest.indexOf("-");
  const stamp = STAMP.exec(dash < 0 ? rest : rest.slice(0, dash));
  const author = dash < 0 ? "" : rest.slice(dash + 1);
  if (splitId(target) === null || stamp === null || !READ_SLUG.test(author)) return refuse("annotation_id_malformed");
  const [, year, month, day, hour, minute, second] = stamp;
  const at = `${year}-${month}-${day}T${hour}:${minute}:${second}Z`;
  if (momentOf(at) === null) return refuse("annotation_id_malformed");
  return accept({
    id: value as AnnotationId,
    parts: { target: target as Id<string>, at: at as Instant, author: author as ReadSlug },
  });
}
