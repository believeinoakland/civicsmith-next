// Frozen tables of the held uses of powers: what obligations answers for the member, one row per act, held as a table
// with each act's grade and what states each thing its row tells.
import type { Grade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { append, sql } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type HeldUse, heldUses } from "@civicsmith/substrate-obligations";
import { dateGiven, type Event, eventOf } from "@civicsmith/substrate-time";
import type { CellUndetermined, Column, FrozenUses, TableRow } from "../contract.ts";
import { focusAllowed } from "./acts.ts";
import {
  canonicalBytes,
  cellWhy,
  holdUses,
  isRead,
  repeated,
  tableOf,
  UNDETERMINED_LISTED,
  type UsesRead,
  usesOf,
} from "./datasets.ts";
import { parseFreezeUses } from "./declare.ts";
import { weakest } from "./drawing.ts";
import { accept, must, refuse } from "./outcome.ts";
import { over } from "./refusals.ts";
import { idText, json } from "./shapes.ts";
import { holdStandIn } from "./stand-in.ts";
import { type DatasetsState, isMember, runIn } from "./state.ts";
import { governingOf, powersRest, Stated } from "./stated.ts";
import { DATA_TABLE, TABLE_ROW } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most uses one frozen table takes, as `heldUses` answers at most. */
const USES_MAX = 5_000;

/** The columns of a frozen table of uses: the event, its kind, the decider, the subject, the subject's class, the
 *  date, the stated reason, the outcome and the relationship. An empty relationship reads "none held". */
// canon:b0fwqj — A relationship column that is empty reads "none held", never "none"
const USES_COLUMNS: readonly Column[] = [
  "event",
  "kind",
  "decider",
  "subject",
  "subject_class",
  "date",
  "reason",
  "outcome",
  "relationship",
].map((name) => ({
  name,
  type: name === "date" ? ("date" as const) : ("string" as const),
  role: null,
  resolves: null,
  unit: null,
  combinedMeasure: false,
  locale: null,
}));

/** What an empty relationship cell reads: the record holds none, which is never "none". */
// canon:b0fwqj — A relationship column that is empty reads "none held", never "none"
const NONE_HELD = "none held";

/** The columns no provider answers yet, so nothing was looked up for them: undetermined in every row, never a finding
 *  that no reason was stated or no relationship is held. */
// canon:8ghvb1 — Undetermined is a first-class answer
const NOT_LOOKED_FOR: readonly string[] = ["subject_class", "reason", "outcome", "relationship"];

/** The entities taking part in an event in a role, each once, or `null` where none is stated to; each is held to rest
 *  on the attestations that state it. */
function takingPart(event: Event, role: Event["participants"][number]["role"], stated: Stated): string | null {
  const named = new Map<string, Event["participants"][number]["attestation"][]>();
  for (const { entity, attestation } of event.participants.filter((one) => one.role === role))
    named.set(entity, [...(named.get(entity) ?? []), attestation]);
  for (const by of named.values()) stated.attested(event, by);
  return named.size === 0 ? null : [...named.keys()].join("; ");
}

/** The day an act is dated, or a date less exact than a day as the record states it; `null` where it has none. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function dayOf(event: Event): string | null {
  const when = dateGiven(event);
  if (when === null) return null;
  return when.precision === "edtf" ? when.value : when.value.slice(0, 10);
}

/** Freezes the held uses of powers the member may see into a table, one row per act, read through obligations'
 *  `heldUses`; each row takes its act's governing attestation's grade and the table its weakest row's. What each row
 *  tells is kept with what states it, by which the table is seen. A machine never freezes one. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
// canon:4x1he7 — Each row of a frozen table of acts takes its act's governing attestation's grade, and the table its weakest row's
// canon:jxc94a — Policy against what an office does holds the provision at its version beside the measured rate, never storing practice as a norm
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
export async function freezeUsesRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  FrozenUses,
  "arguments_malformed" | "not_a_member" | "entity_unknown" | "date_malformed" | "focus_refused" | "table_over"
> {
  const args = parseFreezeUses(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const focus = args.value.focus;
  if (focus !== null && (idText(focus) === null || !focusAllowed(state, ctx, focus))) return refuse("focus_refused");
  const office = args.value.office === null ? null : (idText(args.value.office) as EntityId | null);
  if (args.value.office !== null && office === null) return refuse("entity_unknown");
  const held = heldUses(state.obligations, ctx, { office, from: args.value.from, to: args.value.to, limit: USES_MAX });
  if (!held.ok) return refuse(held.code);
  // More uses than one table takes are refused, naming the bound, never frozen short.
  if (held.value.more) return over("table_over", null, USES_MAX);
  const rows: TableRow[] = [];
  const grades: Grade[] = [];
  const events: string[] = [];
  const stated = new Stated(state, ctx);
  // An act that is a use of several powers, or that two links of one power name since a merge, is one row.
  const acts = new Map<string, HeldUse[]>();
  for (const use of held.value.uses) acts.set(use.event, [...(acts.get(use.event) ?? []), use]);
  for (const [id, uses] of acts) {
    const event = eventOf(state.time, ctx, id);
    if (!event.ok) continue;
    grades.push(governingOf(event.value)?.grade ?? { scale: "capture", letter: null });
    // Each power says that the act is a use of it, and by which office; the day's statement gives the grade too.
    for (const { power } of uses) stated.by(power);
    stated.dated(event.value);
    if (event.value.kindBy !== null) stated.attested(event.value, [event.value.kindBy]);
    const cells = [
      id,
      event.value.kind,
      takingPart(event.value, "decider", stated) ?? [...new Set(uses.map(({ office }) => office))].join("; "),
      takingPart(event.value, "subject", stated),
      null,
      dayOf(event.value),
      null,
      null,
      NONE_HELD,
    ];
    // Its rows are numbered from 1, having no sheet to number them.
    rows.push({ row: rows.length + 1, cells });
    events.push(id);
  }
  const header = USES_COLUMNS.map((column) => column.name);
  // canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
  const undetermined: CellUndetermined[] = rows.flatMap(({ row, cells }) =>
    USES_COLUMNS.flatMap(({ name, type, locale }, i) => {
      const why = NOT_LOOKED_FOR.includes(name) ? "not_looked_for" : cellWhy(type, cells[i] ?? null, locale);
      return why === null ? [] : [{ row, column: name, why }];
    }),
  );
  const listed = JSON.stringify(undetermined.slice(0, UNDETERMINED_LISTED));
  const bytes = canonicalBytes(USES_COLUMNS, header, rows);
  const key = sha256(bytes);
  const grade = weakest(grades);
  const powers = powersRest(
    state,
    ctx,
    held.value.uses.map(({ power }) => power),
  );
  const read: UsesRead = { events, grades, rests: stated.all(), powers };
  // The same cells stated by other documents, or graded otherwise, are a declaration of their own, seen by who sees
  // those.
  const same = ({ grades, rests }: UsesRead) => canonicalJson({ grades, rests } as unknown as JsonValue);
  const already = repeated(
    state,
    ctx,
    key,
    (row) => row.document === null && row.focus === focus && same(usesOf(state, row)) === same(read),
  );
  const rowsHeld = isRead(state, key);
  const seq =
    already !== null
      ? Number(already.seq)
      : state.write(ctx, (tx) => {
          const [inserted] = runIn(
            tx,
            sql`INSERT INTO ${DATA_TABLE} (key, capture, extent, document, grade, columns, header, rows, bytes, undetermined_count, undetermined, vintage_key, vintage, focus, author, made_at) VALUES (${key}, ${key}, ${canonicalJson({ whole: "export" })}, ${null}, ${JSON.stringify(grade)}, ${JSON.stringify(USES_COLUMNS)}, ${JSON.stringify(header)}, ${rows.length}, ${bytes.byteLength}, ${undetermined.length}, ${listed}, ${null}, ${null}, ${focus}, ${ctx.caller}, ${state.nowOf([...new Set([...read.rests.flat(2), ...powers.flatMap(({ on }) => on)])])}) RETURNING seq`,
          );
          const declaration = Number(inserted?.seq);
          holdStandIn(state, tx, key);
          holdUses(tx, declaration, read);
          if (!rowsHeld)
            for (const [at, { row, cells }] of rows.entries())
              must(
                append(tx, TABLE_ROW, { data_table: key, declaration, seq: at, row, cells: JSON.stringify(cells) }),
                "a use's row",
              );
          return declaration;
        });
  const [made] = state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE seq = ${seq}`);
  if (made === undefined) throw new TypeError("datasets: a frozen table of uses was not held");
  return accept({
    table: tableOf(state, ctx, made),
    grade: json<Grade>(made.grade),
    rowGrades: usesOf(state, made).grades,
  });
}
