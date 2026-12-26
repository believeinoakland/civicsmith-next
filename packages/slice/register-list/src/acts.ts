// The list read, and what a member says of a register written.

import { canonicalJson, type FrontMatterFields, type Id, sha256, writeDocument } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { promote, readBundle } from "@civicsmith/kernel-record";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { NAMED_REGISTER } from "./declare.ts";
import { type Described, describe, describeAll, limitOn, shownTo } from "./described.ts";
import { statementRefused } from "./judge.ts";
import { describedThen } from "./reading.ts";
import { actRefused, type Now, noteListed, runIn, type State } from "./state.ts";
import { NAMED, STATED } from "./tables.ts";
import { accept, digestOf, headingForm, KINDS, limitOf, must, refuse } from "./values.ts";

const PAGE_MAX = 200;

// ---- the list ----

type Place = readonly [kind: number, name: string, register: string];
const placeOf = ({ kind, name, register }: C.Register): Place => [KINDS.indexOf(kind), name.toLowerCase(), register];
function isAfter(a: Place, b: Place): boolean {
  if (a[0] !== b[0]) return a[0] > b[0];
  if (a[1] !== b[1]) return a[1] > b[1];
  return a[2] > b[2];
}
/** An opaque position: where the last register answered stands, and a mark that this list made it. Whoever holds one was
 *  shown that register. */
function positionAt(state: State, list: string, place: Place): string {
  const text = JSON.stringify(place);
  const written = Array.from({ length: text.length }, (_, i) => text.charCodeAt(i).toString(16).padStart(4, "0")).join(
    "",
  );
  return `${sha256(`${state.secret()}\n${list}\n${written}`).slice(0, 24)}${written}`;
}
function placeAfter(state: State, list: string, position: string): Place | null {
  const written = position.slice(24);
  if (!/^(?:[0-9a-f]{4})+$/.test(written)) return null;
  if (sha256(`${state.secret()}\n${list}\n${written}`).slice(0, 24) !== position.slice(0, 24)) return null;
  const units = (written.match(/.{4}/g) ?? []).map((unit) => Number.parseInt(unit, 16));
  return JSON.parse(units.map((unit) => String.fromCharCode(unit)).join("")) as Place;
}

export async function registersRun(
  state: State,
  ctx: CallContext,
  args: { readonly which: "all" | "held" | "not_held"; readonly after: string | null; readonly limit: number },
) {
  const after = args.after === null ? null : placeAfter(state, args.which, args.after);
  if (args.after !== null && after === null) return refuse("position_malformed");
  const now = state.now();
  noteListed(state, now);
  const found = describeAll(state, now)
    .flatMap((one) => shownTo(state, now, ctx, one) ?? [])
    .filter((one) => args.which === "all" || (one.held !== null) === (args.which === "held"))
    .map((one) => ({ one, place: placeOf(one) }))
    .filter(({ place }) => after === null || isAfter(place, after))
    .sort((a, b) => (isAfter(a.place, b.place) ? 1 : -1));
  const page = found.slice(0, limitOf(args.limit, PAGE_MAX));
  const last = page.at(-1);
  const next = found.length > page.length && last !== undefined ? positionAt(state, args.which, last.place) : null;
  return accept({ items: page.map(({ one }) => one), next });
}

// ---- naming one, and putting right what was said ----

/** The bundle's document. It holds no word a member said, since those can be expunged and its own history can't be by
 *  whoever expunges them here: it says which time of saying it is of, and the words are in `stated`. */
function documentOf(state: State, register: string, n: number): string {
  const at = state.instant().replace(/\.\d+Z$/, "Z");
  const fields: FrontMatterFields = {
    id: register,
    object_type: NAMED_REGISTER,
    schema: `${NAMED_REGISTER}@1`,
    title: "named_register",
    current_state: "named",
    prior_state: null,
    created: at,
    last_updated: at,
    produced_by: "register-list",
    group: "",
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: null,
    visuals: [],
    said: n,
  };
  return writeDocument(fields as Parameters<typeof writeDocument>[0], "");
}
// canon:97q32s — A member authors every transition that binds
function write(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  register: string | null,
  stated: C.RegisterStated,
): string {
  const n =
    register === null
      ? 1
      : Number(runIn(tx, sql`SELECT max(n) AS n FROM ${STATED} WHERE register = ${register}`)[0]?.n) + 1;
  const target =
    register === null
      ? { create: NAMED_REGISTER, year: new Date(state.given.clock.now()).getUTCFullYear(), slug: null }
      : {
          bundle: register as Id<string>,
          base: must(readBundle(state.given.record, ctx, register as Id<string>), "a named register").version,
        };
  const landed = must(
    promote(state.given.record, tx, ctx, {
      target,
      writer: { writer: "authored" },
      files: [{ held: "inline", path: "bundle.md", text: documentOf(state, register ?? "", n), sha256: null }],
      resolves: [],
    }),
    "a named register's document",
  );
  if (landed.landed !== "promoted") throw new TypeError("register-list: a register changed under its own correction");
  const { bundle } = landed;
  const at = state.instant();
  if (register === null)
    runIn(tx, sql`INSERT INTO ${NAMED} (register, by_actor, at) VALUES (${bundle}, ${ctx.caller}, ${at})`);
  must(
    append(tx, STATED, { register: bundle, n, said: canonicalJson(stated as never), by_actor: ctx.caller, at }),
    "what was said",
  );
  return bundle;
}
/** The register as the caller is answered it, within the transaction that wrote it. */
function answered(state: State, now: Now, ctx: CallContext, register: string): C.Register {
  const one = describe(state, now, register);
  const shown = one === null ? null : shownTo(state, now, ctx, one);
  if (shown === null) throw new TypeError("register-list: a register just written is not listed");
  return shown;
}

export async function nameRun(state: State, ctx: CallContext, stated: C.RegisterStated) {
  noteListed(state, state.now());
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const now = state.now();
    const wrong = statementRefused(state, now, ctx, stated, null);
    if (wrong !== null) return wrong;
    return accept(answered(state, now, ctx, write(state, tx, ctx, null, stated)));
  });
}

export async function correctRun(
  state: State,
  ctx: CallContext,
  { register, stated }: { readonly register: string; readonly stated: C.RegisterStated },
) {
  noteListed(state, state.now());
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const now = state.now();
    const before = describe(state, now, register);
    if (before === null || shownTo(state, now, ctx, before) === null) return refuse("register_unknown");
    if (before.stated === null) return refuse("register_known");
    const wrong = statementRefused(state, now, ctx, stated, { register, stated: before.stated });
    if (wrong !== null) return wrong;
    if (state.use?.inUse(before.register) === true && !isSameToRead(before.stated, stated))
      return refuse("register_in_use");
    if (digestOf(before.stated) === digestOf(stated)) return accept(answered(state, now, ctx, register));
    const limitBefore = limitOn(state, now, before);
    write(state, tx, ctx, register, stated);
    const after = describe(state, now, register);
    if (after !== null) tellMoved(state, tx, before, after, limitBefore, limitOn(state, now, after));
    return accept(answered(state, now, ctx, register));
  });
}
/** Whether a correction leaves a register's rows what they are: its files, its key, and what its kept columns hold. A
 *  column may be added. */
function isSameToRead({ read: before }: C.RegisterStated, { read: after }: C.RegisterStated): boolean {
  if (before === null) return true;
  if (after === null) return false;
  const roles = new Map(after.columns.map(({ heading, role }) => [headingForm(heading), digestOf(role)]));
  return (
    digestOf(before.files) === digestOf(after.files) &&
    digestOf(before.key.map(headingForm)) === digestOf(after.key.map(headingForm)) &&
    before.columns.every(({ heading, role }) => roles.get(headingForm(heading)) === digestOf(role))
  );
}
function tellMoved(
  state: State,
  tx: Transaction,
  before: Described,
  after: Described,
  limitBefore: C.UseLimit | null,
  limitAfter: C.UseLimit | null,
): void {
  if (digestOf(describedThen(before)) !== digestOf(describedThen(after)))
    state.use?.moved(tx, after.register, "register_changed");
  if (digestOf(limitBefore) !== digestOf(limitAfter)) state.use?.moved(tx, after.register, "use_limit_changed");
}
