// Instance at run time: its hold for the composition root, the install act, the reader of the producing team, and the
// handlers of its ops. Every value is read from the store at the moment asked; nothing is kept between calls.
import { type Instant, instantAt, type Outcome, parseTeamSlug, type TeamSlug } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OpNameTaken,
  type OpNotOwned,
  type PackageOps,
  provideOp,
} from "@civicsmith/kernel-ops";
import {
  type Actor,
  append,
  type Clock,
  type PackageStore,
  parseActor,
  read,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import type {
  InstanceRoot,
  NotAnAdministrator,
  PartReport,
  PartsProbe,
  ProducingTeamReader,
  ProfileChoice,
  ProfileRepeated,
  ProfilesReader,
  ProfileUnknown,
  StatedFiscalYear,
  TeamBar,
  TeamBarSet,
  TeamDefaultBarReader,
  TeamDescription,
  TeamDescriptionReader,
  TeamFiscalYearReader,
  TeamZoneReader,
} from "../contract.ts";
import { checkBar, checkChoice, checkFiscalYear, checkReason, checkZone } from "./checks.ts";
import {
  BARS_TABLE,
  DESCRIPTIONS_TABLE,
  FISCAL_YEARS_TABLE,
  INSTANCE_NAME,
  INSTANCE_VERSION,
  PROFILES_TABLE,
  settled,
  TEAM_TABLE,
  ZONES_TABLE,
} from "./declaration.ts";
import { checkDescription } from "./description.ts";
import {
  chooseProfiles,
  instanceReport,
  producingTeam,
  profiles,
  recordTeam,
  setTeamDefaultBar,
  setTeamDescription,
  setTeamFiscalYear,
  setTeamZone,
  teamDefaultBar,
  teamDescription,
  teamFiscalYear,
  teamZone,
} from "./ops.ts";

/** The actor the install act's write is attributed to: the install is made before any member exists. */
const INSTALL: Actor = settled(parseActor("install"), "the install's actor");

/** Instance's hold: its store handle, reachable only through this class. */
class Root {
  readonly #store: PackageStore;

  constructor(store: PackageStore) {
    this.#store = store;
    Object.freeze(this);
  }

  /** Returns the store handle of a hold, or throws: a hold not made by `startInstance` is a defect. */
  static storeOf(root: InstanceRoot): PackageStore {
    const value: unknown = root;
    if (value instanceof Root) return value.#store;
    throw new TypeError("instance: a hold is made only by startInstance");
  }
}

/** Takes a context and refuses unless its sight says the caller administers. Instance does not depend on authority,
 *  so the sight the call carries is what decides. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
function administers(ctx: CallContext): Outcome<true, NotAnAdministrator> {
  return ctx.sight.administers ? { ok: true, value: true } : { ok: false, code: "not_an_administrator" };
}

/** Reads one column of the newest row of a table, or `null` when it holds none. A read the store refuses is a defect:
 *  every statement here names only instance's own tables. */
function newest(store: PackageStore, statement: ReturnType<typeof sql>, column: string): string | null {
  const rows = settled(read(store, statement), "a read of its own table");
  const value = rows[0]?.[column];
  return typeof value === "string" ? value : null;
}

// canon:xvg0vd — The store's recorded producing team governs
function recordedTeam(store: PackageStore): TeamSlug | null {
  // The team was checked by `parseTeamSlug` before it was written, and is never written otherwise.
  return newest(
    store,
    sql`SELECT team FROM ${TEAM_TABLE} ORDER BY write_order DESC LIMIT 1`,
    "team",
  ) as TeamSlug | null;
}

function recordedChoice(store: PackageStore): ProfileChoice | null {
  const text = newest(store, sql`SELECT profiles FROM ${PROFILES_TABLE} ORDER BY write_order DESC LIMIT 1`, "profiles");
  // Written only as JSON of a checked choice. An id the release no longer holds is answered as recorded, never dropped.
  return text === null ? null : (Object.freeze(JSON.parse(text)) as ProfileChoice);
}

function recordedZone(store: PackageStore): string | null {
  return newest(store, sql`SELECT zone FROM ${ZONES_TABLE} ORDER BY write_order DESC LIMIT 1`, "zone");
}

// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
function recordedFiscalYear(store: PackageStore): StatedFiscalYear | null {
  const [row] = settled(
    read(store, sql`SELECT start, named_by FROM ${FISCAL_YEARS_TABLE} ORDER BY write_order DESC LIMIT 1`),
    "a read of its own table",
  );
  // Written only by `checkFiscalYear`'s answer, or as a withdrawal with neither column.
  const start = row?.start;
  const namedBy = row?.named_by;
  return typeof start === "string" && (namedBy === "start" || namedBy === "end")
    ? Object.freeze({ start, namedBy })
    : null;
}

function recordedDescription(store: PackageStore): TeamDescription | null {
  const text = newest(
    store,
    sql`SELECT description FROM ${DESCRIPTIONS_TABLE} ORDER BY write_order DESC LIMIT 1`,
    "description",
  );
  // Written only as JSON of `checkDescription`'s answer.
  return text === null ? null : (JSON.parse(text) as TeamDescription);
}

// canon:pzvntd — Declare the evidence bar for a project; set the team's default
function recordedBar(store: PackageStore): TeamBarSet | null {
  const [row] = settled(
    read(store, sql`SELECT * FROM ${BARS_TABLE} ORDER BY write_order DESC LIMIT 1`),
    "a read of its own table",
  );
  if (row === undefined || (row.capture === null && row.connection === null)) return null;
  // Written only by `checkBar`'s answer, or as a withdrawal with neither letter.
  const bar = Object.freeze({ capture: row.capture, connection: row.connection }) as TeamBar;
  return Object.freeze({ bar, by: row.by as Actor, at: row.at as Instant, reason: String(row.reason) });
}

/** Takes one part's report as the probe gives it, and returns only what `PartReport` names, so nothing else the probe
 *  carries, such as a secret, is answered. */
// canon:cwnwzn — An instance reports which build each part serves and whether its bindings are healthy
function reportOf(report: PartReport): PartReport {
  const { build, binding } = report;
  return Object.freeze(
    report.part === "fleet_member"
      ? { part: report.part, name: report.name, build, binding }
      : { part: report.part, build, binding },
  );
}

/** Appends a row numbered one past the table's highest, inside the transaction given. */
function appendNext(
  tx: Parameters<typeof run>[0],
  table: typeof PROFILES_TABLE,
  row: { readonly [column: string]: string | null },
): void {
  const [top] = settled(run(tx, sql`SELECT coalesce(max(step), 0) + 1 AS next FROM ${table}`), "the next step");
  settled(append(tx, table, { step: Number(top?.next ?? 1), ...row }), "an append to its own table");
}

/** Records a choice of profiles as the actor's write. */
function writeChoice(store: PackageStore, actor: Actor, choice: ProfileChoice): Outcome<ProfileChoice, never> {
  return transact(store, { producedBy: { component: INSTANCE_NAME, version: INSTANCE_VERSION }, actor }, (tx) => {
    appendNext(tx, PROFILES_TABLE, { profiles: JSON.stringify(choice), by: actor });
    return { ok: true, value: choice };
  });
}

/** Takes instance's store handle, its ops hold, the probe of its parts and the clock, provides every op, and returns
 *  the hold. */
export function startInstance(
  store: PackageStore,
  ops: PackageOps,
  parts: PartsProbe,
  clock: Clock,
): Outcome<InstanceRoot, OpNotOwned | OpNameTaken | DryRunMismatch> {
  // Each op is provided in turn, and the first refusal stops the start.
  const provisions = [
    () => provideOp(ops, producingTeam, async () => ({ ok: true, value: { team: recordedTeam(store) } }), null, null),
    () =>
      provideOp(
        ops,
        recordTeam,
        async (ctx, args) => {
          // The slug is checked only once the caller administers, by the door and a package's `call` alike.
          const admin = administers(ctx);
          if (!admin.ok) return admin;
          const team = parseTeamSlug(args.team);
          if (!team.ok) return team;
          return transact(
            store,
            { producedBy: { component: INSTANCE_NAME, version: INSTANCE_VERSION }, actor: ctx.caller },
            (tx) => {
              // Read inside the transaction, so no second recording can land between the read and the write. This
              // read is what refuses a second team: the slot's key refuses only a different row, and takes one
              // identical to the held row as already held.
              // canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
              const [held] = settled(run(tx, sql`SELECT team FROM ${TEAM_TABLE} LIMIT 1`), "a read of the team");
              if (held !== undefined) return { ok: false, code: "team_recorded" };
              settled(append(tx, TEAM_TABLE, { slot: 1, team: team.value, by: ctx.caller }), "the team's write");
              return { ok: true, value: { team: team.value } };
            },
          );
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        profiles,
        async () => ({ ok: true, value: { profiles: recordedChoice(store) ?? [] } }),
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        chooseProfiles,
        async (ctx, args) => {
          // canon:a1yezp — Name the team and choose its jurisdiction profiles
          // The ids are checked only once the caller administers, by the door and a package's `call` alike.
          const admin = administers(ctx);
          if (!admin.ok) return admin;
          const choice = checkChoice(args.profiles);
          if (!choice.ok) return choice;
          const written = writeChoice(store, ctx.caller, choice.value);
          return written.ok ? { ok: true, value: { profiles: written.value } } : written;
        },
        null,
        null,
      ),
    () => provideOp(ops, teamZone, async () => ({ ok: true, value: { zone: recordedZone(store) } }), null, null),
    () =>
      provideOp(
        ops,
        setTeamZone,
        async (ctx, args) => {
          // canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
          const admin = administers(ctx);
          if (!admin.ok) return admin;
          const zone = checkZone(args.zone);
          if (!zone.ok) return zone;
          return transact(
            store,
            { producedBy: { component: INSTANCE_NAME, version: INSTANCE_VERSION }, actor: ctx.caller },
            (tx) => {
              appendNext(tx, ZONES_TABLE, { zone: zone.value, by: ctx.caller });
              return { ok: true, value: { zone: zone.value } };
            },
          );
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        teamFiscalYear,
        async () => ({ ok: true, value: { fiscalYear: recordedFiscalYear(store) } }),
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        setTeamFiscalYear,
        async (ctx, args) => {
          // Set as the zone is, by an administrator alone, and checked only once the caller administers.
          // canon:y830vm — An administrator's powers beyond membership, and nothing else
          const admin = administers(ctx);
          if (!admin.ok) return admin;
          const stated = args.fiscalYear === null ? null : checkFiscalYear(args.fiscalYear);
          if (stated !== null && !stated.ok) return stated;
          const fiscalYear = stated === null ? null : stated.value;
          return transact(
            store,
            { producedBy: { component: INSTANCE_NAME, version: INSTANCE_VERSION }, actor: ctx.caller },
            (tx) => {
              appendNext(tx, FISCAL_YEARS_TABLE, {
                start: fiscalYear?.start ?? null,
                named_by: fiscalYear?.namedBy ?? null,
                by: ctx.caller,
              });
              return { ok: true, value: { fiscalYear } };
            },
          );
        },
        null,
        null,
      ),
    () =>
      provideOp(ops, teamDefaultBar, async () => ({ ok: true, value: { standard: recordedBar(store) } }), null, null),
    () =>
      provideOp(
        ops,
        setTeamDefaultBar,
        async (ctx, args) => {
          const admin = administers(ctx);
          if (!admin.ok) return admin;
          const bar = args.bar === null ? null : checkBar(args.bar);
          if (bar !== null && !bar.ok) return bar;
          const reason = checkReason(args.reason);
          if (!reason.ok) return reason;
          const at = instantAt(clock.now(), "millisecond");
          return transact(
            store,
            { producedBy: { component: INSTANCE_NAME, version: INSTANCE_VERSION }, actor: ctx.caller },
            (tx) => {
              appendNext(tx, BARS_TABLE, {
                capture: bar?.value.capture ?? null,
                connection: bar?.value.connection ?? null,
                reason: reason.value,
                by: ctx.caller,
                at,
              });
              const standard = bar === null ? null : { bar: bar.value, by: ctx.caller, at, reason: reason.value };
              return { ok: true, value: { standard } };
            },
          );
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        teamDescription,
        async (ctx) => {
          const description = recordedDescription(store);
          // canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
          const shown = ctx.class !== "stranger" || description?.seenBy === "public";
          return { ok: true, value: { description: shown ? description : null } };
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        setTeamDescription,
        async (ctx, args) => {
          // What is given is checked only once the caller administers, by the door and a package's `call` alike.
          const admin = administers(ctx);
          if (!admin.ok) return admin;
          const checked =
            args.description === null ? { ok: true as const, value: null } : checkDescription(args.description);
          if (!checked.ok) return checked;
          const description = checked.value;
          return transact(
            store,
            { producedBy: { component: INSTANCE_NAME, version: INSTANCE_VERSION }, actor: ctx.caller },
            (tx) => {
              appendNext(tx, DESCRIPTIONS_TABLE, {
                description: description === null ? null : JSON.stringify(description),
                by: ctx.caller,
              });
              return { ok: true, value: { description } };
            },
          );
        },
        null,
        null,
      ),
    // Asked of the runtime at every call and never kept, so the report is never older than the question.
    // canon:367jtg — An instance keeps its own record current unattended, and tells the truth about what it is and what it can do
    () =>
      provideOp(
        ops,
        instanceReport,
        async () => ({ ok: true, value: Object.freeze((await parts()).map(reportOf)) }),
        null,
        null,
      ),
  ];
  for (const provide of provisions) {
    const provided = provide();
    if (!provided.ok) {
      // Only the codes the contract lists for `startInstance` can reach here: every op is declared with no target.
      if (provided.code === "standing_check_mismatch") throw new TypeError("instance: a standing check was refused");
      return { ok: false, code: provided.code };
    }
  }
  return { ok: true, value: new Root(store) as unknown as InstanceRoot };
}

/** Records the profiles chosen at install when none is recorded, and otherwise keeps the recorded choice. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
export function installInstance(
  root: InstanceRoot,
  chosen: ProfileChoice,
): Outcome<ProfileChoice, ProfileUnknown | ProfileRepeated> {
  const store = Root.storeOf(root);
  const recorded = recordedChoice(store);
  if (recorded !== null) return { ok: true, value: recorded };
  const choice = checkChoice(chosen);
  if (!choice.ok) return choice;
  return writeChoice(store, INSTALL, choice.value);
}

/** Returns the reader of the recorded producing team, which reads the store at every call. */
// canon:xvg0vd — The store's recorded producing team governs
export function teamReader(root: InstanceRoot): ProducingTeamReader {
  const store = Root.storeOf(root);
  return () => recordedTeam(store);
}

/** Returns the reader of the team's stated fiscal year, which reads the store at every call. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
export function teamFiscalYearReader(root: InstanceRoot): TeamFiscalYearReader {
  const store = Root.storeOf(root);
  return () => recordedFiscalYear(store);
}

/** Returns the reader of the team's default bar, which reads the store at every call. */
export function teamDefaultBarReader(root: InstanceRoot): TeamDefaultBarReader {
  const store = Root.storeOf(root);
  return () => recordedBar(store)?.bar ?? null;
}

/** Returns the reader of who the team says it is, which reads the store at every call. */
export function teamDescriptionReader(root: InstanceRoot): TeamDescriptionReader {
  const store = Root.storeOf(root);
  return () => recordedDescription(store);
}

/** Returns the reader of the profiles chosen, which reads the store at every call. */
export function profilesReader(root: InstanceRoot): ProfilesReader {
  const store = Root.storeOf(root);
  return () => recordedChoice(store) ?? [];
}

/** Returns the reader of the time zone the team stated, which reads the store at every call. */
export function teamZoneReader(root: InstanceRoot): TeamZoneReader {
  const store = Root.storeOf(root);
  return () => recordedZone(store);
}
