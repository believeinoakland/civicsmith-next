// What a member says of a register, judged before it is written: the same for one named and for one corrected.
import { headingReads, REGISTER_LIMITS } from "@civicsmith/found-register-files";
import { type AddressCode, fenceOf, type OwnHost, readPublicAddress } from "@civicsmith/intake-fetch";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { SpaceUnknown } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { addressForm, listedAt } from "./described.ts";
import type { Now, State } from "./state.ts";
import { coded, digestOf, headingForm, isLine, refuse, said, sizeOf } from "./values.ts";

/** The longest words of a law's or a source's limit, in characters: they are shown beside every row. */
const LIMIT_WORDS_MAX = 2_000;

type Refused<K extends string> = { readonly ok: false; readonly code: K } & OffendingItems;
export type StatedRefused = Refused<
  C.StatementMalformed | C.ColumnIsContact | C.RegisterListed | SpaceUnknown | AddressCode | OwnHost
>;
const malformed = (field: string, ...more: readonly RefusalFact[]): StatedRefused =>
  refuse("statement_malformed", { facts: [coded("field", field), ...more] });
/** A text that is blank or can't be kept on one line, or is too long. */
function textRefused(field: string, text: string, bound: number): StatedRefused | null {
  if (!isLine(text)) return malformed(field);
  const size = sizeOf(text);
  return size > bound ? malformed(field, said("size", size), said("bound", bound)) : null;
}
const countRefused = (field: string, size: number, bound: number): StatedRefused | null =>
  size > bound ? malformed(field, said("size", size), said("bound", bound)) : null;
/** The first of some texts that is the same as one before it, by the form given. */
function repeated(texts: readonly string[], formOf: (text: string) => string): string | null {
  const seen = new Set<string>();
  for (const text of texts) {
    if (seen.has(formOf(text))) return text;
    seen.add(formOf(text));
  }
  return null;
}
const asWritten = (text: string): string => text;

/** Judges what is said now of a register, `itself` being the one it is said of, with what was said of it before; `null`
 *  for one not named yet. What stays as it was isn't judged again by what may have changed around it since: a register
 *  the profiles came to list, a heading or a space they learned of or dropped, a host. */
export function statementRefused(
  state: State,
  now: Now,
  ctx: CallContext,
  stated: C.RegisterStated,
  itself: { readonly register: string; readonly stated: C.RegisterStated } | null,
): StatedRefused | null {
  const { read, useLimit } = stated;
  const before = itself?.stated ?? null;
  const { nameChars } = REGISTER_LIMITS;
  const refused =
    textRefused("name", stated.name, nameChars) ??
    textRefused("source", stated.source, nameChars) ??
    (useLimit === null
      ? null
      : (textRefused("limit_law", useLimit.law, nameChars) ??
        textRefused("limit_words", useLimit.words, LIMIT_WORDS_MAX))) ??
    (read === null ? null : readRefused(now, stated.access, read, before)) ??
    addressesRefused(state, stated, before);
  if (refused !== null) return refused;
  if (before !== null && addressForm(before.address) === addressForm(stated.address)) return null;
  const listed = listedAt(state, now, ctx, stated.address, itself?.register ?? null);
  return listed === null
    ? null
    : refuse("register_listed", { facts: [said("register", listed.register), said("name", listed.name)] });
}

function readRefused(
  now: Now,
  access: C.RegisterAccess,
  { files, form, columns, key }: NonNullable<C.RegisterStated["read"]>,
  before: C.RegisterStated | null,
): StatedRefused | null {
  const { nameChars, headingChars } = REGISTER_LIMITS;
  const tooMany =
    countRefused("files", files.length, REGISTER_LIMITS.files) ??
    countRefused("columns", columns.length, REGISTER_LIMITS.columns);
  if (tooMany !== null) return tooMany;
  for (const file of files) {
    const refused =
      textRefused("file", file.name, nameChars) ??
      (file.inside === null ? null : textRefused("file_inside", file.inside, nameChars));
    if (refused !== null) return refused;
    if (access === "open" && file.address === null) return malformed("file_address", said("value", file.name));
  }
  const file = repeated(
    files.map(({ name }) => name),
    asWritten,
  );
  if (file !== null) return malformed("file", said("value", file));

  const given = form.as === "delimited" && form.headings.stand === "given" ? form.headings.headings : [];
  const overGiven = countRefused("columns", given.length, REGISTER_LIMITS.columns);
  if (overGiven !== null) return overGiven;
  if (form.as === "spreadsheet" && !isLine(form.sheet)) return malformed("sheet");
  const headings = columns.map(({ heading }) => heading);
  for (const heading of [...headings, ...given]) {
    const refused = textRefused("heading", heading, headingChars);
    if (refused !== null) return refused;
    if (headingForm(heading) === "") return malformed("heading");
  }
  const twice = repeated(headings, headingForm) ?? repeated(given, headingForm);
  if (twice !== null) return malformed("heading", said("value", twice));
  const inKey = new Set(key.map(headingForm));
  const kept = new Set(headings.map(headingForm));
  const astray = key.find((heading) => !kept.has(headingForm(heading))) ?? repeated(key, headingForm);
  if (astray !== null) return malformed("key", said("value", astray));

  const sameAs = new Map(before?.read?.columns.map(({ heading, role }) => [headingForm(heading), digestOf(role)]));
  const changed = columns.filter(({ heading, role }) => sameAs.get(headingForm(heading)) !== digestOf(role));
  return namePartsRefused(columns) ?? amendmentRefused(columns, inKey) ?? rolesRefused(now, changed);
}
type Columns = NonNullable<C.RegisterStated["read"]>["columns"];

function namePartsRefused(columns: Columns): StatedRefused | null {
  const parts: string[] = [];
  for (const { role } of columns) {
    if (role.holds !== "name" || role.part === null) continue;
    const refused = textRefused("name_part", role.part.of, REGISTER_LIMITS.nameChars);
    if (refused !== null) return refused;
    parts.push(`${role.part.of} ${role.part.is}`);
  }
  const twice = repeated(parts, asWritten);
  return twice === null ? null : malformed("name_part", said("value", twice));
}
/** An amendment's number stands in the key beside what tells the entry; the key of the entry amended is held against a
 *  key of one column, which it isn't itself. A register says it in one of the two ways, by one column. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
function amendmentRefused(columns: Columns, key: ReadonlySet<string>): StatedRefused | null {
  const [one, another] = columns.filter(({ role }) => role.holds === "amendment");
  if (one === undefined || one.role.holds !== "amendment") return null;
  const isInKey = key.has(headingForm(one.heading));
  const fits = one.role.says === "number" ? isInKey && key.size > 1 : !isInKey && key.size === 1;
  if (fits && another === undefined) return null;
  return malformed("amendment", said("value", (another ?? one).heading));
}
function rolesRefused(now: Now, columns: Columns): StatedRefused | null {
  const spaces = now.view.spaces;
  for (const { heading, role } of columns) {
    // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
    const reads = headingReads(now.view, heading);
    if (reads === "phone" || (reads === "address" && role.holds !== "address"))
      return refuse("column_is_contact", { facts: [said("column", heading), coded("reads", reads)] });
    if (role.holds !== "identifier" || role.space === null) continue;
    if (typeof spaces !== "object" || spaces === null || !Object.hasOwn(spaces, role.space))
      return refuse("space_unknown", { facts: [said("value", role.space)] });
  }
  return null;
}

const headingsAddress = (read: C.RegisterStated["read"]): string | null =>
  read?.form.as === "delimited" && read.form.headings.stand === "at_address" ? read.form.headings.address : null;
const addressesOf = ({ address, read }: C.RegisterStated): readonly (string | null)[] => [
  address,
  headingsAddress(read),
  ...(read?.files.map((file) => file.address) ?? []),
];
/** Every address said is one that may be fetched, and none is of the team's own hosts. */
function addressesRefused(
  state: State,
  stated: C.RegisterStated,
  before: C.RegisterStated | null,
): StatedRefused | null {
  const { address, read } = stated;
  const isAllowed = fenceOf(state.given.fetching);
  const known = new Set(before === null ? [] : addressesOf(before));
  const refusedAt = (one: string, field: string, name: string | null): StatedRefused | null => {
    if (known.has(one)) return null;
    const facts = [coded("field", field), ...(name === null ? [] : [said("value", name)])];
    const public_ = readPublicAddress(one);
    if (!public_.ok) return refuse(public_.code, { facts });
    return isAllowed(public_.value) ? null : refuse("own_host", { facts });
  };
  const headings = headingsAddress(read);
  return (
    refusedAt(address, "page_address", null) ??
    (headings === null ? null : refusedAt(headings, "headings_address", null)) ??
    read?.files.reduce<StatedRefused | null>(
      (refused, file) => refused ?? (file.address === null ? null : refusedAt(file.address, "file_address", file.name)),
      null,
    ) ??
    null
  );
}
