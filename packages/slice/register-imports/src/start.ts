// Starting: what is registered with other packages, every op provided, and the handle made; and the slots others fill.
import { type MandateReader, registerMandateReader } from "@civicsmith/intake-fetch";
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import { type Id, type Instant, type JsonValue, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerActReader } from "@civicsmith/kernel-provenance";
import { registerFocusReader, registerReleaseJudge } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import { registerAuthority } from "@civicsmith/slice-looks";
import { type AskedOfFile, type ImportsSeen, type ReadingId, registerImportsSeen } from "@civicsmith/slice-registers";
import type * as C from "../contract.ts";
import { alertsConsumer } from "./alerting.ts";
import { alertsRun, askRun, connectRun, disconnectRun, servicesRun, stopAlertRun } from "./alerts.ts";
import { acceptRun, askForRun, declineRun, forgetProposedWords, openProposalsRun, proposeRun } from "./assisted.ts";
import { importsConsumer, upkeepConsumer } from "./consumers.ts";
import * as D from "./declare.ts";
import { forgetter } from "./forgetting.ts";
import {
  againHeldRun,
  againRun,
  importHeldRun,
  importRun,
  setEndRun,
  setWatchedRun,
  stopRun,
  takeOverRun,
} from "./imports.ts";
import { producers } from "./items.ts";
import { identifierRun } from "./numbers.ts";
import { planHeldRun, planRun, prefillRun, readPlanRun, stopCountingRun } from "./plans.ts";
import { isUnderWay, lastRunOf, readsAt, runOf } from "./runs.ts";
import { importSeen, isMaker, State, sees, standingFrom } from "./state.ts";
import { ALERT, ASKED, IMPORT, READING } from "./tables.ts";
import { importsRun, readingRowsRun, readingsRun } from "./told.ts";
import { accept, orNothing, refuse, textOrNull } from "./values.ts";
import { expungeWordsRun } from "./words.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

/** Whether a call may see an act of this package's by which something was fetched or looked at: an import, by its
 *  project; or a plan, its maker's alone, also once it is forgotten. */
const actSeen = (state: State, ctx: CallContext, act: string): boolean =>
  importSeen(state, ctx, act) !== null || isMaker(state, ctx, act);

/** What an act of this package's lets be fetched, for the member who began the run under way (`readsAt`). */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
const mandate =
  (state: State): MandateReader =>
  (_, act) => {
    const run = lastRunOf(state, "count", act) ?? lastRunOf(state, "reading", act);
    if (run === null || !isUnderWay(run)) return null;
    return {
      member: run.by,
      covers: readsAt(state, run),
      finishes: run.because === "member_asked",
      directsLogin: () => false,
    };
  };

/** What `slice/registers` is answered of the imports a call may see. */
const importsSeen =
  (state: State): ImportsSeen =>
  (ctx, register) =>
    state.rows(sql`SELECT * FROM ${IMPORT} WHERE register = ${register}`).flatMap((row) => {
      const held = standingFrom(row);
      if (!sees(ctx, held.project)) return [];
      const [last] = state.rows(
        sql`SELECT run, ended FROM ${READING} WHERE owner = ${held.import} AND state = 'done' ORDER BY ended DESC, run DESC LIMIT 1`,
      );
      return [
        {
          parts: held.parts,
          filter: held.filter,
          last:
            last === undefined ? null : { reading: String(last.run) as ReadingId, at: String(last.ended) as Instant },
          has: (reading: ReadingId) =>
            state.rows(sql`SELECT 1 FROM ${READING} WHERE run = ${reading} AND owner = ${held.import}`).length > 0,
        },
      ];
    }) as unknown as ReturnType<ImportsSeen>;
const askedOfFile =
  (state: State): AskedOfFile =>
  (reading, file) => {
    const run = runOf(state, "reading", reading);
    if (run === null) throw new TypeError(`register imports: no reading ${reading}`);
    const numbers = state
      .rows(sql`SELECT number FROM ${ASKED} WHERE reading = ${reading} AND sha256 = ${file} ORDER BY number`)
      .flatMap(({ number }) => orNothing<NonNullable<typeof run.filter.identifiers>[number]>(number) ?? []);
    return {
      filter: numbers.length === 0 ? run.filter : { ...run.filter, identifiers: numbers },
      // One that nothing tells of is taken to be hidden.
      open: run.project === null || state.given.hidden(run.project as Id<string>)?.hidden === false,
    };
  };

export const startRegisterImports: typeof C.startRegisterImports = (start) => {
  const state = new State(start);
  const held: object = state;
  const projectOf = (id: string): string | null => {
    const [row] = parseId(D.IMPORT_ID, id).ok
      ? state.rows(sql`SELECT project FROM ${IMPORT} WHERE import = ${id}`)
      : state.rows(sql`SELECT project FROM ${ALERT} WHERE alert = ${id}`);
    return row === undefined ? null : textOrNull(row.project);
  };
  const focus = (id: Id<string>) => {
    const project = projectOf(id);
    return accept(project === null ? [] : [project as Id<string>]);
  };
  const { withholding, provenance, looks, fetching, record, scheduler, registers } = start;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["intake/fetch", () => registerMandateReader(fetching, "register", mandate(state))],
    ["kernel/provenance", () => registerActReader(provenance, "register", (ctx, act) => actSeen(state, ctx, act))],
    ["slice/looks", () => registerAuthority(looks, "register", (ctx, act) => actSeen(state, ctx, act))],
    ...D.REGISTER_IMPORTS_BUNDLES.flatMap(({ name }) => [
      ["kernel/record", () => registerFocusReader(record, name, focus)] as const,
      // Nobody releases one: for whom it is stays its project's own.
      // canon:fycvfs — A project's interest in material is a property of the project
      ["kernel/record", () => registerReleaseJudge(record, name, () => false)] as const,
    ]),
    ["slice/registers", () => registerImportsSeen(registers, importsSeen(state), askedOfFile(state))],
    ["intake/withholding", () => registerDocumentForgetter(withholding, D.PACKAGE_NAME, forgetter(state))],
    ["kernel/work", () => registerWordsForgetter(start.work, forgetProposedWords(state))],
    ["kernel/scheduler", () => registerConsumer(scheduler, importsConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(scheduler, alertsConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(scheduler, upkeepConsumer(state))],
    ...producers(state).map((one) => ["kernel/notice", () => registerItemProducer(start.items, one)] as const),
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provided = [
    provide(D.prefillFilter, PARSE.prefillFilter, prefillRun),
    provide(D.planImport, PARSE.planImport, planRun),
    provide(D.planHeldImport, PARSE.planHeldImport, planHeldRun),
    provide(D.readPlan, PARSE.readPlan, readPlanRun),
    provide(D.stopCounting, PARSE.stopCounting, stopCountingRun),
    provide(D.importRegister, PARSE.importRegister, importRun),
    provide(D.importHeldRegister, PARSE.importHeldRegister, importHeldRun),
    provide(D.imports, PARSE.imports, importsRun),
    provide(D.importReadings, PARSE.importReadings, readingsRun),
    provide(D.readImportAgain, PARSE.readImportAgain, againRun),
    provide(D.readHeldImportAgain, PARSE.readHeldImportAgain, againHeldRun),
    provide(D.stopReading, PARSE.stopReading, stopRun),
    provide(D.setWatched, PARSE.setWatched, setWatchedRun),
    provide(D.setStandingEnd, PARSE.setStandingEnd, setEndRun),
    provide(D.takeOverStanding, PARSE.takeOverStanding, takeOverRun),
    provide(D.readingRows, PARSE.readingRows, readingRowsRun),
    provide(D.expungeRegisterWords, PARSE.expungeRegisterWords, expungeWordsRun),
    provide(D.identifierSubject, PARSE.identifierSubject, identifierRun),
    provide(D.alertServices, PARSE.alertServices, servicesRun),
    provide(D.connectAlerts, PARSE.connectAlerts, connectRun),
    provide(D.disconnectAlerts, PARSE.disconnectAlerts, disconnectRun),
    provide(D.askForAlert, PARSE.askForAlert, askRun),
    provide(D.stopAlert, PARSE.stopAlert, stopAlertRun),
    provide(D.alerts, PARSE.alerts, alertsRun),
    provide(D.askForRegisters, PARSE.askForRegisters, askForRun),
    provide(D.proposeForRegisters, PARSE.proposeForRegisters, proposeRun),
    provide(D.openRegisterProposals, PARSE.openRegisterProposals, openProposalsRun),
    provide(D.acceptForRegisters, PARSE.acceptForRegisters, acceptRun),
    provide(D.declineForRegisters, PARSE.declineForRegisters, declineRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.RegisterImports);
};

export const registerProjectFacts: typeof C.registerProjectFacts = (importing, reader) => {
  const state = State.of(importing);
  if (state.facts !== null) return refuse("slot_filled");
  state.facts = reader;
  return accept(true);
};
