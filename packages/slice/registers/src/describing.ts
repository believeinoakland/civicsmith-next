// What each register is, wherever it is known from: the active profiles, a member's word, or profiles that listed it
// once. One form serves all three, and a reading keeps it as it was when the reading began.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ColumnRole,
  Figure,
  ListedLimit,
  ListedRegister,
  Register,
  RegisterColumn,
  RegisterForm,
  RegisterFrom,
  RegisterId,
  RegisterKind,
  RegisterStated,
  RegisterThen,
  UseLimit,
} from "../contract.ts";
import { headingReads } from "./cells.ts";
import { isNamedRegister } from "./ids.ts";
import { seesRow } from "./sight.ts";
import { add, asked, RegistersState, runIn } from "./state.ts";
import { IMPORT, KNOWN, MARK, MOVED, NAMED, READING, REMOVED, SEGMENT, VERSION } from "./tables.ts";
import { json, jsonOrNull, textOrNull, written, writtenOrNull } from "./values.ts";

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:6w0wxd — Public registers
export const REGISTERS_WAIT: {
  readonly companyOfficers: "until_beta" | null;
  readonly assisted: "until_providers_proven" | null;
} = { companyOfficers: "until_beta", assisted: "until_providers_proven" };

/** One file of a register, which is one of its parts. */
export type FileOf = {
  readonly part: string;
  readonly address: string | null;
  readonly inside: string | null;
  readonly bytes: number | null;
  readonly rows: number | null;
};

export type Described = {
  readonly register: string;
  readonly kind: RegisterKind;
  readonly name: string;
  readonly source: string;
  readonly address: string;
  readonly access: Register["access"];
  readonly listed: RegisterFrom;
  /** When the sizes stated of its files were read. */
  readonly statedAt: Instant | null;
  readonly files: readonly FileOf[];
  /** How its rows are written, `null` where nobody has said. */
  readonly form: RegisterForm | null;
  readonly columns: readonly RegisterColumn[];
  readonly keyed: readonly string[];
  readonly limit: UseLimit | null;
  readonly answers: ListedRegister["answers"];
  readonly rowsFor: ListedRegister["rowsFor"];
};

type Lists = ReturnType<RegistersState["given"]["listed"]>;
const NOTHING: Lists = { registers: [], limits: [] };
export const listsNow = (state: RegistersState): Lists =>
  asked(() => state.given.listed(state.given.view())) ?? NOTHING;

const limitOf = ({ limit, law, words }: ListedLimit): UseLimit => ({ limit, law, words });
const hostOf = (address: string): string => /^[a-z]+:\/\/([^/:?#]+)/i.exec(address)?.[1]?.toLowerCase() ?? "";

/** The limit the profiles give a file by its host or by its headings, whatever anyone says of it. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export function limitKnown(
  limits: readonly ListedLimit[],
  addresses: readonly (string | null)[],
  headings: readonly string[],
): UseLimit | null {
  const hosts = addresses.flatMap((address) => (address === null ? [] : [hostOf(address)]));
  const has = new Set(headings.map((heading) => heading.trim().toLowerCase()));
  const found = limits.find(
    (one) =>
      hosts.some((host) => one.hosts.some((held) => host === held || host.endsWith(`.${held}`))) ||
      (one.headings.length > 0 && one.headings.every((heading) => has.has(heading.toLowerCase()))),
  );
  return found === undefined ? null : limitOf(found);
}

function describedAsListed(listed: ListedRegister, limits: readonly ListedLimit[]): Described {
  const { key, basis, read, files, limit, ...same } = listed;
  const known = limits.find((one) => one.limit === limit);
  return {
    register: key,
    kind: same.kind,
    name: same.name,
    source: same.source,
    address: same.address,
    access: same.access,
    listed: { from: "profiles", basis },
    statedAt: read,
    files: files.map(({ name: part, address, inside, bytes, rows }) => ({ part, address, inside, bytes, rows })),
    form: same.form,
    columns: same.columns,
    keyed: same.keyed,
    limit: known === undefined ? null : limitOf(known),
    answers: same.answers,
    rowsFor: same.rowsFor,
  };
}

/** The columns of a register a member named: what they said each holds, and why any other is left out. */
export function columnsStated(read: NonNullable<RegisterStated["read"]>): readonly RegisterColumn[] {
  const said = new Map(read.columns.map(({ heading, role }) => [heading, role]));
  const all = read.form.as === "delimited" && read.form.headings.stand === "given" ? read.form.headings.headings : [];
  const headings = [...new Set([...all, ...said.keys()])];
  return headings.map((heading) => {
    const role = said.get(heading);
    if (role !== undefined) return { heading, keeps: true, role };
    return { heading, keeps: false, why: headingReads(heading) === "phone" ? "phone" : "not_said" };
  });
}

function describedAsNamed(row: Row, limits: readonly ListedLimit[]): Described {
  const said = json<RegisterStated>(row.stated);
  const { read, useLimit } = said;
  const files = read?.files ?? [];
  const columns = read === null ? [] : columnsStated(read);
  // What a member says is no way round a limit the profiles know.
  const known = limitKnown(
    limits,
    [said.address, ...files.map(({ address }) => address)],
    columns.map(({ heading }) => heading),
  );
  const seen = jsonOrNull<UseLimit>(row.limit_key);
  return {
    register: String(row.register),
    kind: said.kind,
    name: said.name,
    source: said.source,
    address: said.address,
    access: said.access,
    listed: { from: "member", by: String(row.by) as Actor, at: String(row.at) as Instant },
    statedAt: null,
    files: files.map(({ name: part, address, inside }) => ({ part, address, inside, bytes: null, rows: null })),
    form: read?.form ?? null,
    columns,
    keyed: read?.key ?? [],
    limit: known ?? seen ?? (useLimit === null ? null : { limit: null, ...useLimit }),
    answers: [],
    rowsFor: [],
  };
}

export const namedRow = (state: RegistersState, register: string): Row | null =>
  isNamedRegister(register) ? state.row(sql`SELECT * FROM ${NAMED} WHERE register = ${register}`) : null;
export const knownRow = (state: RegistersState, register: string): Row | null =>
  state.row(sql`SELECT * FROM ${KNOWN} WHERE register = ${register}`);

/** A register as the profiles last described it, once they list it no longer. */
function describedGone(row: Row, limits: readonly ListedLimit[]): Described | null {
  const last = jsonOrNull<Described>(row.described);
  if (last === null || last.listed.from !== "profiles") return null;
  const { basis } = last.listed;
  const since = String(row.gone_at ?? row.last_read) as Instant;
  const known = limits.find(({ limit }) => limit === last.limit?.limit);
  return {
    ...last,
    limit: known === undefined ? last.limit : limitOf(known),
    listed: { from: "no_longer_listed", basis, since },
  };
}

/** A register as it is described now, or `null` for one that is not known. */
export function describe(state: RegistersState, register: string, lists: Lists = listsNow(state)): Described | null {
  const named = namedRow(state, register);
  if (named !== null) return describedAsNamed(named, lists.limits);
  const listed = lists.registers.find(({ key }) => key === register);
  if (listed !== undefined) return describedAsListed(listed, lists.limits);
  const known = knownRow(state, register);
  return known === null ? null : describedGone(known, lists.limits);
}

export const isGone = ({ listed }: Described): boolean => listed.from === "no_longer_listed";

/** Whether a call is told of a register: one the profiles list no longer, only while rows of it are held or to one that
 *  sees an import of it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function isTold(state: RegistersState, ctx: CallContext, described: Described): boolean {
  if (!isGone(described) || heldOf(state, ctx, described.register) !== null) return true;
  return state
    .rows(sql`SELECT project FROM ${IMPORT} WHERE register = ${described.register}`)
    .some((row) => seesRow(ctx, row));
}

export function toldOf(state: RegistersState, ctx: CallContext, register: string): Described | null {
  const described = describe(state, register);
  return described !== null && isTold(state, ctx, described) ? described : null;
}

/** Every register the call is told of, by kind and then name. */
export function* everyRegister(state: RegistersState, ctx: CallContext): Generator<Described> {
  const lists = listsNow(state);
  const ids = new Set([
    ...lists.registers.map(({ key }) => key),
    ...state.rows(sql`SELECT register FROM ${NAMED}`).map(({ register }) => String(register)),
    ...state
      .rows(sql`SELECT register FROM ${KNOWN} WHERE described IS NOT NULL`)
      .map(({ register }) => String(register)),
  ]);
  const all = [...ids].flatMap((id) => describe(state, id, lists) ?? []);
  const order = ({ kind, name, register }: Described) =>
    `${KINDS.indexOf(kind)}\u0000${name.toLowerCase()}\u0000${register}`;
  all.sort((a, b) => (order(a) < order(b) ? -1 : 1));
  for (const one of all) if (isTold(state, ctx, one)) yield one;
}
export const KINDS: readonly RegisterKind[] = [
  "campaign_finance",
  "economic_interests",
  "lobbyists",
  "licenses",
  "company_officers",
  "other",
];

// ---- what is held of one ----

/** What the team holds of a register: how many rows stand as last read, and when that was, by a reading that changed
 *  what is held or one the call may see. A kept file counts once it is in use. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function heldOf(state: RegistersState, ctx: CallContext, register: string): Register["held"] {
  const row = state.row(
    sql`SELECT COUNT(*) AS files, COALESCE(SUM(rows), 0) AS rows FROM ${SEGMENT} WHERE register = ${register}`,
  );
  if (row === null || Number(row.files) === 0) return null;
  const count = (statement: ReturnType<typeof sql>) => Number(state.row(statement)?.held ?? 0);
  const ready = count(
    sql`SELECT COALESCE(SUM(rows), 0) AS held FROM ${SEGMENT} WHERE register = ${register} AND state = 'ready'`,
  );
  const earlier = count(
    sql`SELECT COUNT(*) AS held FROM ${VERSION} v JOIN ${SEGMENT} s ON s.seg = v.seg WHERE s.register = ${register} AND s.state = 'ready' AND v.latest = 0`,
  );
  const removed = count(
    sql`SELECT COUNT(*) AS held FROM ${REMOVED} r JOIN ${SEGMENT} s ON s.seg = r.seg WHERE s.register = ${register} AND s.state = 'ready'`,
  );
  const marked = count(
    sql`SELECT COUNT(*) AS held FROM ${MARK} m JOIN ${SEGMENT} s ON s.seg = m.home WHERE s.register = ${register}`,
  );
  return { rows: Math.max(0, ready - earlier - removed - marked), lastRead: lastReadOf(state, ctx, register) };
}

export function lastReadOf(state: RegistersState, ctx: CallContext, register: string): Instant {
  const seen = state
    .rows(
      sql`SELECT i.project, MAX(r.ended) AS ended FROM ${READING} r JOIN ${IMPORT} i ON i.import = r.import WHERE i.register = ${register} AND r.doing = 'done' GROUP BY i.import`,
    )
    .filter((row) => seesRow(ctx, row))
    .map(({ ended }) => String(ended));
  const [last] = state.rows(sql`SELECT MIN(at) AS at FROM ${SEGMENT} WHERE register = ${register}`);
  const changed = textOrNull(knownRow(state, register)?.last_read) ?? textOrNull(last?.at);
  return ([...seen, ...(changed === null ? [] : [changed])].sort().at(-1) ?? state.instant()) as Instant;
}

// ---- as it is told ----

const NOT_ASKED: Figure = { figure: null, why: "not_asked" };
/** What was learned of the sizes of a register's parts. */
export type Measured = { readonly [part: string]: { readonly bytes: Figure; readonly rows: Figure } };
export const measuredOf = (state: RegistersState, register: string): Measured =>
  jsonOrNull<Measured>(knownRow(state, register)?.measured) ?? {};

const known = (figure: Figure): figure is Extract<Figure, { readonly figure: number }> => figure.figure !== null;
const SURE = ["counted", "stated", "estimated"] as const;

/** Several figures as one: no surer than the least sure of them, and none where one is missing. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function together(figures: readonly Figure[]): Figure {
  const [first] = figures;
  if (first === undefined) return NOT_ASKED;
  const lacking = figures.find((one) => !known(one));
  if (lacking !== undefined) return lacking;
  const held = figures.filter(known);
  return {
    figure: held.reduce((sum, { figure }) => sum + figure, 0),
    how: SURE[Math.max(...held.map(({ how }) => SURE.indexOf(how)))] ?? "estimated",
    at: held.reduce((least, { at }) => (at < least ? at : least), held[0]?.at ?? ("" as Instant)),
  };
}

export function partsOf(state: RegistersState, described: Described): Register["parts"] {
  const measured = measuredOf(state, described.register);
  const stated = (figure: number | null): Figure =>
    figure === null || described.statedAt === null ? NOT_ASKED : { figure, how: "stated", at: described.statedAt };
  return described.files.map(({ part, bytes, rows }) => ({
    part,
    name: part,
    bytes: measured[part]?.bytes ?? stated(bytes),
    rows: measured[part]?.rows ?? stated(rows),
  }));
}

export const officersWait = ({ kind }: Pick<Described, "kind">): Register["waits"] =>
  kind === "company_officers" && REGISTERS_WAIT.companyOfficers !== null ? "officers_wait" : null;

export function registerTold(state: RegistersState, ctx: CallContext, described: Described): Register {
  const parts = partsOf(state, described);
  return {
    register: described.register as RegisterId,
    kind: described.kind,
    name: described.name,
    source: described.source,
    address: described.address,
    listed: described.listed,
    access: described.access,
    bytes: together(parts.map(({ bytes }) => bytes)),
    rows: together(parts.map(({ rows }) => rows)),
    parts,
    columns: described.columns,
    useLimit: described.limit,
    asksOne: isGone(described) ? [] : [...new Set(described.answers.map(({ is }) => is))],
    waits: officersWait(described),
    held: heldOf(state, ctx, described.register),
  };
}

export const thenOf = ({ name, source, address }: Described): RegisterThen => ({ name, source, address });

/** The columns kept, each with its role. */
export type KeptColumn = { readonly heading: string; readonly role: ColumnRole };
export const keptColumns = ({ columns }: Pick<Described, "columns">): readonly KeptColumn[] =>
  columns.flatMap((column) => (column.keeps ? [{ heading: column.heading, role: column.role }] : []));

/** Whether the key names a column that is left out, so that no row would be known again by it. */
export function isKeyLeftOut(described: Pick<Described, "columns" | "keyed">): boolean {
  const kept = new Set(keptColumns(described).map(({ heading }) => heading));
  return described.keyed.some((heading) => !kept.has(heading));
}

// ---- when what is said of one changes ----

/** The limit on a register's use as it stands, for a register whatever has become of it. */
export const limitNow = (state: RegistersState, register: string): UseLimit | null =>
  describe(state, register)?.limit ?? null;

/** Keeps how the profiles describe a register the team holds rows of, tells what changed of it, and notes one they list
 *  no longer. It is asked as rows are taken in, and once a day. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function noteDescribed(state: RegistersState, tx: Transaction, described: Described): void {
  const { register } = described;
  const [row] = runIn(tx, sql`SELECT * FROM ${KNOWN} WHERE register = ${register}`);
  const before = jsonOrNull<Described>(row?.described);
  const then = before === null ? null : written(thenOf(before));
  const limitBefore = row === undefined ? null : textOrNull(row.limited);
  const limited = written(described.limit);
  if (before !== null && then !== written(thenOf(described))) tellRegister(state, tx, register, "register_changed");
  if (limitBefore !== null && limitBefore !== limited) tellRegister(state, tx, register, "use_limit_changed");
  const goneAt = isGone(described) ? (textOrNull(row?.gone_at) ?? state.instant()) : null;
  // One listed no longer stays as it was last listed.
  const kept = isGone(described) ? textOrNull(row?.described) : writtenOrNull(described);
  runIn(
    tx,
    sql`INSERT INTO ${KNOWN} (register, described, limited, gone_at) VALUES (${register}, ${kept}, ${limited}, ${goneAt}) ON CONFLICT (register) DO UPDATE SET described = excluded.described, limited = excluded.limited, gone_at = excluded.gone_at`,
  );
}

function tellRegister(
  state: RegistersState,
  tx: Transaction,
  register: string,
  did: "register_changed" | "use_limit_changed",
): void {
  add(tx, MOVED, {
    entry: RegistersState.next(tx, MOVED, "entry"),
    register,
    at: state.instant(),
    did,
    reading: null,
    rows: null,
  });
}

/** Keeps what was learned of the sizes of a register's parts. */
export function noteMeasured(state: RegistersState, tx: Transaction, register: string, learned: Measured): void {
  const all = written({ ...measuredOf(state, register), ...learned });
  runIn(
    tx,
    sql`INSERT INTO ${KNOWN} (register, measured) VALUES (${register}, ${all}) ON CONFLICT (register) DO UPDATE SET measured = excluded.measured`,
  );
}
