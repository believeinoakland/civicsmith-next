// Starting registers: what it registers with the packages below, every op provided, and its handle made.

import { registerMandateReader } from "@civicsmith/intake-fetch";
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheck,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import { registerActReader } from "@civicsmith/kernel-provenance";
import { registerFileReferences, registerFocusReader, registerReleaseJudge } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKeeperOf } from "@civicsmith/kernel-store";
import { registerAuthority } from "@civicsmith/slice-looks";
import type { SlotFilled } from "@civicsmith/slice-standing-acts";
import type { InterestTurns, ProjectFactsReader, Registers, RegistersStart, RegistrationRefused } from "../contract.ts";
import * as alerting from "./alerting.ts";
import * as assisting from "./assisting.ts";
import { consumersOf } from "./consuming.ts";
import * as D from "./declare.ts";
import { everyRegister, heldOf, registerTold } from "./describing.ts";
import * as evidence from "./evidence.ts";
import { BUNDLES } from "./ids.ts";
import * as importing from "./importing.ts";
import { mandateOf, seenBy } from "./interests.ts";
import { producersOf } from "./items.ts";
import { PACKAGE_NAME } from "./names.ts";
import * as naming from "./naming.ts";
import { accept, refuse } from "./outcome.ts";
import * as planning from "./planning.ts";
import { expungeRegisterWords, forgetterOf, removeRow } from "./removing.ts";
import { readingRows, readRow, searchRegisters } from "./searching.ts";
import { mayAct, mayContribute } from "./sight.ts";
import { fill, RegistersState } from "./state.ts";
import { pageOf, textOrNull } from "./values.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvisionCode = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startRegisters(start: RegistersStart): Outcome<Registers, RegistrationRefused | ProvisionCode, Detail> {
  if (fileKeeperOf(start.derived) !== PACKAGE_NAME)
    throw new TypeError("registers: the derived files given are another package's");
  const state = new RegistersState(start);
  const handle: object = state;
  const registered = register(state);
  if (registered !== null) return refuse("registration_refused", registered);
  const refused = provide(state);
  return refused === null ? accept(handle as Registers) : refuse(refused);
}

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

function register(state: RegistersState): Detail | null {
  const { fetching, items, looks, provenance, record, scheduler, withholding } = state.given;
  const focusOf = (id: string): readonly Id<string>[] => {
    const row = importing.importRow(state, id) ?? alerting.alertRow(state, id);
    const project = textOrNull<Id<string>>(row?.project);
    return project === null ? [] : [project];
  };
  const types = Object.values(BUNDLES).map(({ name }) => name);
  const each: readonly (readonly [string, () => Registered])[] = [
    // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
    ["intake-fetch", () => registerMandateReader(fetching, "register", mandateOf(state))],
    ["intake-withholding", () => registerDocumentForgetter(withholding, PACKAGE_NAME, forgetterOf(state))],
    // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
    ["kernel-provenance", () => registerActReader(provenance, "register", seenBy(state))],
    ["slice-looks", () => registerAuthority(looks, "register", seenBy(state))],
    ...types.flatMap((type) => [
      ["kernel-record", () => registerFocusReader(record, type, (id) => accept(focusOf(id)))] as const,
      ["kernel-record", () => registerReleaseJudge(record, type, () => false)] as const,
      ["kernel-record", () => registerFileReferences(record, type, () => [])] as const,
    ]),
    ...consumersOf(state).map((one) => ["kernel-scheduler", () => registerConsumer(scheduler, one)] as const),
    ...producersOf(state).map((one) => ["kernel-notice", () => registerItemProducer(items, one)] as const),
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code };
  }
  return null;
}

// ---- the slots ----

export const registerProjectFacts = (registers: Registers, reader: ProjectFactsReader): Outcome<true, SlotFilled> =>
  fill(registers, "facts", reader);
export const registerInterestTurns = (registers: Registers, turns: InterestTurns): Outcome<true, SlotFilled> =>
  fill(registers, "turns", turns);

// ---- the list ----

function listed(
  state: RegistersState,
  ctx: CallContext,
  {
    which,
    after,
    limit,
  }: { readonly which: "all" | "held" | "not_held"; readonly after: string | null; readonly limit: number },
) {
  const from = after === null ? 0 : /^\d{1,6}$/.test(after) && Number(after) > 0 ? Number(after) : null;
  if (from === null) return refuse("position_malformed" as const);
  const all = [...everyRegister(state, ctx)].map((described, n) => ({ described, n: n + 1 })).slice(from);
  return accept(
    pageOf(
      all,
      limit,
      ({ described }) => {
        const isHeld = which !== "all" && heldOf(state, ctx, described.register) !== null;
        return which !== "all" && isHeld !== (which === "held") ? null : registerTold(state, ctx, described);
      },
      ({ n }) => String(n),
    ),
  );
}

// ---- the ops ----

/** A guard of an act: whether the call, and the thing named, pass, or the code they are refused with. */
type Guard<C extends string> = (ctx: CallContext, on: string) => C | null;

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: RegistersState): ProvisionCode | null {
  const refusals: ProvisionCode[] = [];
  /** Provides an op whose guards are asked before it runs; one that acts on something is asked them of that by whoever
   *  wants to know what it needs. */
  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  const op = <A, T extends JsonValue, C extends string, N extends Nature>(
    given: Op<A, T, C, N>,
    guards: readonly Guard<NoInfer<C>>[],
    on: ((args: A) => string) | null,
    run: (ctx: CallContext, args: A) => Promise<Outcome<T, NoInfer<C>>>,
  ): void => {
    const refusedBy = (ctx: CallContext, what: string): C | null => {
      for (const guard of guards) {
        const code = guard(ctx, what);
        if (code !== null) return code;
      }
      return null;
    };
    const standing: StandingCheck<C> = async (ctx, what) => {
      const code = refusedBy(ctx, what);
      return code === null ? [] : [{ code }];
    };
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        const code = refusedBy(ctx, on === null ? "" : on(args));
        return code === null ? await run(ctx, args) : refuse(code);
      },
      null,
      given.description.target === null ? null : standing,
    );
    if (!provided.ok) refusals.push(provided.code);
  };

  const session: Guard<"not_a_session"> = (ctx) => mayAct(ctx);
  const contributes: Guard<"capability_missing"> = (ctx) => mayContribute(state, ctx);
  const seen: Guard<"import_unknown"> = (ctx, id) =>
    importing.seenImport(state, ctx, id) === null ? "import_unknown" : null;
  const ofImport = ({ import: id }: { readonly import: string }): string => id;
  const ofStanding = ({ standing }: { readonly standing: string }): string => standing;
  const own = [session, contributes] as const;

  // ---- registers ----

  op(D.registers, [], null, async (ctx, args) => listed(state, ctx, args));
  op(D.measureRegister, own, null, (ctx, args) => naming.measureRegister(state, ctx, args));
  op(D.lookAtRegister, own, null, (ctx, args) => naming.lookAtRegister(state, ctx, args));
  op(D.nameRegister, own, null, (ctx, args) => naming.nameRegister(state, ctx, args));
  op(D.correctRegister, own, null, (ctx, args) => naming.correctRegister(state, ctx, args));

  // ---- imports ----

  op(D.prefillFilter, [session], null, (ctx, args) => planning.prefillFilter(state, ctx, args));
  op(D.planImport, own, null, (ctx, args) => planning.planImport(state, ctx, args));
  op(D.readPlan, [session], null, (ctx, args) => planning.readPlan(state, ctx, args));
  op(D.stopCounting, [session], null, (ctx, args) => planning.stopCounting(state, ctx, args));
  op(D.importRegister, own, null, (ctx, args) => importing.importRegister(state, ctx, args));
  op(D.imports, [], null, (ctx, args) => importing.imports(state, ctx, args));
  op(D.importReadings, [], null, (ctx, args) => importing.importReadings(state, ctx, args));
  op(D.readImportAgain, [...own, seen], ofImport, (ctx, args) => importing.readImportAgain(state, ctx, args));
  op(D.stopReading, [session, seen], ofImport, (ctx, args) => importing.stopReading(state, ctx, args));
  op(D.setWatched, [session, seen], ofImport, (ctx, args) => importing.setWatched(state, ctx, args));
  op(D.setStandingEnd, own, ofStanding, (ctx, args) => importing.setStandingEnd(state, ctx, args));
  op(D.takeOverStanding, own, ofStanding, (ctx, args) => importing.takeOverStanding(state, ctx, args));

  // ---- rows ----

  op(D.searchRegisters, [], null, (ctx, args) => searchRegisters(state, ctx, args));
  op(D.readRow, [], null, (ctx, args) => readRow(state, ctx, args));
  op(D.readingRows, [], null, (ctx, args) => readingRows(state, ctx, args));
  op(D.citeRow, own, null, (ctx, args) => evidence.citeRow(state, ctx, args));
  op(D.matchRow, own, null, (ctx, args) => evidence.matchRow(state, ctx, args));
  op(D.removeRow, own, null, (ctx, args) => removeRow(state, ctx, args));
  op(D.expungeRegisterWords, own, null, (ctx, args) => expungeRegisterWords(state, ctx, args));
  op(D.identifierSubject, [session], null, (ctx, args) => evidence.identifierSubject(state, ctx, args));

  // ---- alerts ----

  op(D.alertServices, [session], null, () => alerting.alertServices(state));
  op(D.connectAlerts, own, null, (ctx, args) => alerting.connectAlerts(state, ctx, args));
  op(D.disconnectAlerts, own, null, (ctx, args) => alerting.disconnectAlerts(state, ctx, args));
  op(D.askForAlert, own, null, (ctx, args) => alerting.askForAlert(state, ctx, args));
  op(
    D.stopAlert,
    [session],
    ({ alert }) => alert,
    (ctx, args) => alerting.stopAlert(state, ctx, args),
  );
  op(D.alerts, [], null, (ctx, args) => alerting.alerts(state, ctx, args));

  // ---- the assisted part ----

  op(D.askForRegisters, own, null, (ctx, args) => assisting.askForRegisters(state, ctx, args));
  op(D.proposeForRegisters, [], null, (ctx, args) => assisting.proposeForRegisters(state, ctx, args));
  op(D.openRegisterProposals, [], null, (ctx, args) => assisting.openRegisterProposals(state, ctx, args));
  op(D.acceptForRegisters, own, null, (ctx, args) => assisting.acceptForRegisters(state, ctx, args));
  op(D.declineForRegisters, own, null, (ctx, args) => assisting.declineForRegisters(state, ctx, args));
  return refusals[0] ?? null;
}
