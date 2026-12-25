// A register described: from what the profiles say now, from what they last said of one they list no more, or from what
// a member says. Its limit on use, its sizes and the form it is listed in are worked out here alone.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { headingReads } from "@civicsmith/found-register-files";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { REGISTERS_WAIT } from "./declare.ts";
import { type Now, runIn, type State } from "./state.ts";
import { LISTED, MEASURED, MET, NAMED, STATED } from "./tables.ts";
import { digestOf, headingForm, isNamed } from "./values.ts";

/** What a description says of how a register's rows are read; `null` where nobody has said it. */
export type Read = {
  readonly files: readonly C.RegisterFile[];
  readonly form: C.RegisterForm;
  readonly columns: readonly C.RegisterColumn[];
  readonly key: readonly string[];
};
export type Described = Pick<C.Register, "register" | "kind" | "name" | "source" | "address" | "listed" | "access"> & {
  readonly read: Read | null;
  readonly answers: C.ListedRegister["answers"];
  readonly rowsFor: C.ListedRegister["rowsFor"];
  /** What the profiles say of it, or said last; `null` for one a member named. */
  readonly profiled: C.ListedRegister | null;
  /** What a member says of it; `null` for one of the profiles. */
  readonly stated: C.RegisterStated | null;
};

// ---- the three ways to a description ----

function ofProfiles(listed: C.ListedRegister, from: C.RegisterFrom): Described {
  return {
    register: listed.key as C.RegisterId,
    kind: listed.kind,
    name: listed.name,
    source: listed.source,
    address: listed.address,
    listed: from,
    access: listed.access,
    read: {
      files: listed.files.map(({ name, address, inside }) => ({ name, address, inside })),
      form: listed.form,
      columns: listed.columns,
      key: listed.keyed,
    },
    answers: listed.answers,
    rowsFor: listed.rowsFor,
    profiled: listed,
    stated: null,
  };
}
/** A column a member said to keep. Its heading is judged again at each use, since the profiles may have learned since
 *  that it names a contact. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
function columnOf(now: Now, { heading, role }: { readonly heading: string; readonly role: C.ColumnRole }) {
  const reads = headingReads(now.view, heading);
  if (reads === "phone") return { heading, keeps: false, why: "phone" } as const;
  return { heading, keeps: true, role: reads === "address" ? ({ holds: "address" } as const) : role } as const;
}
function ofMember(now: Now, row: Row): Described {
  const said = JSON.parse(String(row.said)) as C.RegisterStated;
  return {
    register: String(row.register) as C.RegisterId,
    kind: said.kind,
    name: said.name,
    source: said.source,
    address: said.address,
    listed: { from: "member", by: row.by_actor, at: row.at } as unknown as C.RegisterFrom,
    access: said.access,
    read:
      said.read === null
        ? null
        : {
            files: said.read.files,
            form: said.read.form,
            columns: said.read.columns.map((column) => columnOf(now, column)),
            key: said.read.key,
          },
    answers: [],
    rowsFor: [],
    profiled: null,
    stated: said,
  };
}
const standing = sql`SELECT s.register, s.said, m.by_actor, m.at FROM ${STATED} s JOIN ${NAMED} m ON m.register = s.register WHERE s.n = (SELECT max(n) FROM ${STATED} WHERE register = s.register)`;

/** A register of any of the three, or `null` where none was ever listed under that id. It applies no sight. */
export function describe(state: State, now: Now, register: string): Described | null {
  if (isNamed(register)) {
    const [row] = state.rows(
      sql`SELECT s.register, s.said, m.by_actor, m.at FROM ${STATED} s JOIN ${NAMED} m ON m.register = s.register WHERE s.register = ${register} ORDER BY s.n DESC LIMIT 1`,
    );
    return row === undefined ? null : ofMember(now, row);
  }
  const listed = now.registers.get(register);
  if (listed !== undefined) return ofProfiles(listed, { from: "profiles", basis: listed.basis });
  const [row] = state.rows(sql`SELECT said, gone_since FROM ${LISTED} WHERE register = ${register}`);
  return row === undefined ? null : gone(state, row);
}
/** One the profiles list no more, as they last said it. Until an op has noted since when, that is the present. */
function gone(state: State, row: Row): Described {
  const listed = JSON.parse(String(row.said)) as C.ListedRegister;
  const since = (row.gone_since ?? state.instant()) as Instant;
  return ofProfiles(listed, { from: "no_longer_listed", basis: listed.basis, since });
}
export function describeAll(state: State, now: Now): readonly Described[] {
  return [
    ...[...now.registers.values()].map((one) => ofProfiles(one, { from: "profiles", basis: one.basis })),
    ...state
      .rows(sql`SELECT register, said, gone_since FROM ${LISTED}`)
      .filter((row) => !now.registers.has(String(row.register)))
      .map((row) => gone(state, row)),
    ...state.rows(standing).map((row) => ofMember(now, row)),
  ];
}

// ---- what its source came to when it was asked ----

export type Sizes = {
  readonly bytes: C.Figure;
  readonly rows: C.Figure;
};
export type Measured = { readonly sizes: Sizes | null; readonly asked: string };

/** A file as its source would be asked for it. Its name is no part: a file renamed is the same one. */
export const fileMark = (file: C.RegisterFile, form: C.RegisterForm): string =>
  digestOf({ address: file.address, inside: file.inside, form });
export function measuredOf(state: State, { register, read }: Described): ReadonlyMap<string, Measured> {
  if (read === null) return new Map();
  const marks = new Set(read.files.map((file) => fileMark(file, read.form)));
  return new Map(
    state
      .rows(sql`SELECT file, sizes, asked FROM ${MEASURED} WHERE register = ${register}`)
      .filter((row) => marks.has(String(row.file)))
      .map((row) => [
        String(row.file),
        {
          sizes: row.sizes === null ? null : (JSON.parse(String(row.sizes)) as Sizes),
          asked: String(row.asked),
        },
      ]),
  );
}

/** Whether every column kept stands in a file under one heading. */
export function headingsFit(columns: readonly C.RegisterColumn[], headings: readonly string[]): boolean {
  const times = new Map<string, number>();
  for (const heading of headings.map(headingForm)) times.set(heading, (times.get(heading) ?? 0) + 1);
  return columns.every(({ heading, keeps }) => !keeps || times.get(headingForm(heading)) === 1);
}

// ---- the limit on use ----

/** Where a file, or its headings, is asked for: by its address alone, so that neither its name nor how it is said to be
 *  written makes it another. */
const placeOf = (address: string | null): string => digestOf({ address });
const headingsAddress = (form: C.RegisterForm): string | null =>
  form.as === "delimited" && form.headings.stand === "at_address" ? form.headings.address : null;

/** What a file of a register was met by: the addresses its bytes came by, those its headings did where they stand at one
 *  of their own, and what it told of itself, `null` where it could not be opened. */
export type FileMet = Parameters<typeof C.noteFileMet>[4];
/** Keeps by what a file was met, in the transaction given, and tells of the register's limit where that is another by
 *  it. Headings a member gave are no file's. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export function noteMet(
  state: State,
  tx: Transaction,
  register: C.RegisterId,
  file: Pick<C.RegisterFile, "address">,
  form: C.RegisterForm,
  { addresses, headingAddresses, told }: FileMet,
): void {
  const now = state.now();
  const limit = (): C.UseLimit | null => {
    const one = describe(state, now, register);
    return one === null ? null : limitOn(state, now, one);
  };
  const before = limit();
  const ownAt = headingsAddress(form);
  const atFile = placeOf(file.address);
  const atHeadings = ownAt === null ? atFile : placeOf(ownAt);
  const write = (place: string, inside: string | null, host: string | null, headings: string | null) =>
    runIn(
      tx,
      sql`INSERT INTO ${MET} (register, place, mark, inside, host, headings) VALUES (${register}, ${place}, ${digestOf({ inside, host, headings })}, ${inside}, ${host}, ${headings}) ON CONFLICT (register, place, mark) DO NOTHING`,
    );
  const hostsOf = (all: readonly string[]) => new Set(all.flatMap((address) => hostOf(address) ?? []));
  for (const host of hostsOf(addresses)) write(atFile, null, host, null);
  for (const host of hostsOf(headingAddresses)) write(atHeadings, null, host, null);
  const isGiven = form.as === "delimited" && form.headings.stand === "given";
  if (told !== null && !isGiven)
    write(atHeadings, digestOf(ownAt === null ? told.inside : null), null, JSON.stringify(told.headings));
  if (digestOf(before) !== digestOf(limit())) state.use?.moved(tx, register, "use_limit_changed");
}
/** All that the files a register has now were met by: the hosts, and each list of headings. */
function metOf(state: State, { register, read }: Described) {
  const hosts: string[] = [];
  const headings: string[][] = [];
  if (read === null) return { hosts, headings };
  const ownAt = headingsAddress(read.form);
  const places = [
    ...read.files.map(({ address, inside }) => ({ place: placeOf(address), inside })),
    ...(ownAt === null ? [] : [{ place: placeOf(ownAt), inside: null }]),
  ];
  for (const row of state.rows(sql`SELECT place, inside, host, headings FROM ${MET} WHERE register = ${register}`)) {
    const here = places.filter(({ place }) => place === row.place);
    if (here.length === 0) continue;
    if (row.host !== null) hosts.push(String(row.host));
    // Where nobody has named the file within an archive, any that was read there is the register's.
    if (row.headings !== null && here.some(({ inside }) => inside === null || digestOf(inside) === row.inside))
      headings.push(JSON.parse(String(row.headings)) as string[]);
  }
  return { hosts, headings };
}

/** The host of an address in its one form, or `null` for a text that is no public address. */
export function hostOf(address: string): string | null {
  const read = readPublicAddress(address);
  return read.ok ? (/^https?:\/\/([^/:?#]+)/.exec(read.value)?.[1] ?? null) : null;
}
/** Whether a host is the one a limit names, or stands under it. */
const isAt = (host: string, named: string): boolean => {
  const one = named.toLowerCase().replace(/^\.|\.$/g, "");
  return host === one || host.endsWith(`.${one}`);
};
const limitTold = ({ limit, law, words }: C.UseLimit): C.UseLimit => ({ limit, law, words });
/** The limit of the profiles that a register or a file is under by where it is or by its headings, whatever it is
 *  called; `null` for none. Each list of headings is judged by itself, since none of two is a file's. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export function limitKnownBy(
  now: Now,
  hosts: readonly string[],
  headings: readonly (readonly string[])[],
): C.UseLimit | null {
  const lists = headings.map((list) => new Set(list.map(headingForm)));
  const known = now.limits.find(
    (limit) =>
      hosts.some((host) => limit.hosts.some((named) => isAt(host, named))) ||
      (limit.headings.length > 0 &&
        lists.some((forms) => limit.headings.every((heading) => forms.has(headingForm(heading))))),
  );
  return known === undefined ? null : limitTold(known);
}
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export function limitOn(state: State, now: Now, one: Described): C.UseLimit | null {
  const given = now.limits.find(({ limit }) => limit === one.profiled?.limit);
  if (given !== undefined) return limitTold(given);
  const met = metOf(state, one);
  const { read } = one;
  const inForm = read?.form.as === "delimited" ? read.form.headings : null;
  const addresses = [
    one.address,
    ...(read?.files.map(({ address }) => address) ?? []),
    inForm?.stand === "at_address" ? inForm.address : null,
    ...[...one.answers, ...one.rowsFor].map(({ address }) => address),
  ];
  const known = limitKnownBy(
    now,
    [...addresses.flatMap((address) => hostOf(address ?? "") ?? []), ...met.hosts],
    [
      [...(read?.columns.map(({ heading }) => heading) ?? []), ...(inForm?.stand === "given" ? inForm.headings : [])],
      ...met.headings,
    ],
  );
  if (known !== null) return known;
  return one.stated?.useLimit ? { limit: null, ...one.stated.useLimit } : null;
}

// ---- sizes ----

const UNASKED: C.Figure = { figure: null, why: "not_asked" };
const EXACT = { counted: 0, stated: 1, estimated: 2 } as const;
const newer = (a: C.Figure, b: C.Figure): C.Figure => {
  if (a.figure === null) return b.figure === null && b.why === "not_stated" ? b : b.figure === null ? a : b;
  if (b.figure === null) return a;
  return b.at > a.at ? b : a;
};
/** All parts together: known where each part's is, no surer than the least sure of them, and as of the oldest. */
function sum(figures: readonly C.Figure[]): C.Figure {
  const known = figures.flatMap((one) => (one.figure === null ? [] : [one]));
  const [first, ...others] = known;
  if (first === undefined || known.length < figures.length)
    return figures.some((one) => one.figure === null && one.why === "not_stated") &&
      !figures.some((one) => one.figure === null && one.why === "not_asked")
      ? { figure: null, why: "not_stated" }
      : UNASKED;
  return others.reduce(
    (total, one) => ({
      figure: total.figure + one.figure,
      how: EXACT[one.how] > EXACT[total.how] ? one.how : total.how,
      at: one.at < total.at ? one.at : total.at,
    }),
    first,
  );
}
type Proved = ReturnType<C.RegisterUse["held"]>["proved"];
/** Each part's size: the latest of what the profiles say, what its source came to when asked, and what a reading
 *  proved. A count of rows is kept over a later estimate while the file is as big as it was. */
function partsOf(state: State, one: Described, proved: Proved): readonly C.RegisterPart[] {
  const { read, profiled } = one;
  if (read === null) return [];
  const measured = measuredOf(state, one);
  return read.files.map((file, i) => {
    const listed = profiled?.files[i];
    const byProfile = (figure: number | null | undefined): C.Figure =>
      figure === null || figure === undefined || profiled === null
        ? UNASKED
        : { figure, how: "stated", at: profiled.read };
    const asked = measured.get(fileMark(file, read.form))?.sizes;
    const last = proved.filter(({ part }) => part === file.name).sort((a, b) => (a.at < b.at ? 1 : -1))[0];
    const counted = (figure: number | undefined): C.Figure =>
      figure === undefined || last === undefined ? UNASKED : { figure, how: "counted", at: last.at };
    const bytes = newer(newer(byProfile(listed?.bytes), asked?.bytes ?? UNASKED), counted(last?.bytes));
    const isSameSize = last !== undefined && bytes.figure === last.bytes;
    const rows = newer(newer(byProfile(listed?.rows), asked?.rows ?? UNASKED), counted(last?.rows));
    return {
      part: file.name,
      name: file.name,
      bytes,
      rows: isSameSize && rows.figure !== null && rows.how === "estimated" ? counted(last.rows) : rows,
    };
  });
}

// ---- as it is listed ----

const NOTHING_HELD: ReturnType<C.RegisterUse["held"]> = { held: null, proved: [], imported: false };

/** A register as it is listed to a call, or `null` for one it isn't listed to: one the profiles have left out is told
 *  only while the team holds rows of it, or to whoever sees an import of it. */
// canon:m3nb22 — A count is a disclosure
export function shownTo(state: State, now: Now, ctx: CallContext, one: Described): C.Register | null {
  const { held, proved, imported } = state.use?.held(ctx, one.register) ?? NOTHING_HELD;
  if (one.listed.from === "no_longer_listed" && held === null && !imported) return null;
  const parts = partsOf(state, one, proved);
  return {
    register: one.register,
    kind: one.kind,
    name: one.name,
    source: one.source,
    address: one.address,
    listed: one.listed,
    access: one.access,
    bytes: sum(parts.map(({ bytes }) => bytes)),
    rows: sum(parts.map(({ rows }) => rows)),
    parts,
    columns: one.read?.columns ?? [],
    useLimit: limitOn(state, now, one),
    asksOne: [...new Set(one.answers.map(({ is }) => is))],
    waits: waitsFor(one),
    held,
    stated: one.stated === null ? null : { useLimit: one.stated.useLimit, read: one.stated.read },
  };
}
// canon:6w0wxd — Public registers
export const waitsFor = ({ kind }: Pick<Described, "kind">): C.OfficersWait | null =>
  kind === "company_officers" && REGISTERS_WAIT.companyOfficers !== null ? "officers_wait" : null;

/** The form in which two addresses are one: `found/html-capture`'s, in either scheme. */
export const addressForm = (address: string): string => normalizeAddress(address).replace(/^https?:/, "");
/** The register listed to this call at an address, but for the one named; `null` for none. */
export function listedAt(state: State, now: Now, ctx: CallContext, address: string, but: string | null) {
  const asked = addressForm(address);
  const found = describeAll(state, now).find(
    (one) => one.register !== but && addressForm(one.address) === asked && shownTo(state, now, ctx, one) !== null,
  );
  return found ?? null;
}
