// Deeper checks: asking for one, running its parts one after another, asking the sandboxes for what they found, and
// ending it. Each part's word is noted as it comes, and the check is marked as ended last.
import { differentEngines, type OfferedToolId, type VerdictTool } from "@civicsmith/fleet-file-scanner";
import type { NotTheReceiver } from "@civicsmith/intake-withholding";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  DeeperCheck,
  DeeperCheckId,
  DocumentUnknown,
  FileUnknown,
  NoTool,
  NoteResult,
  NotSent,
  ToolsChanged,
} from "../contract.ts";
import { areThose, CHECKING, isNotTheirs, toolsAsked, toolsFor } from "./asked.ts";
import { claimDue } from "./claims.ts";
import { type NotSentAs, sendTo } from "./door.ts";
import { askedFile, type FileRow, isHeld, limitedTo, rowOf, targetOf } from "./files.ts";
import { lookBegun, type Noted, note } from "./notes.ts";
import { accept, refuse } from "./outcome.ts";
import { sourceOf } from "./ranges.ts";
import { count, runIn, type SafetyState } from "./state.ts";
import { STRUCTURE, structureNoted, structureOf } from "./structure.ts";
import { DEEPER, SUBMITTED } from "./tables.ts";
import { ANSWER_MS, DAY, json, MINUTE, msOf, retryAfter, TRIES_MOST, textOrNull, written } from "./values.ts";
import { noted, notLooked, silenceOf, unsent } from "./verdicts.ts";

type Part = {
  readonly tool: VerdictTool | "structure";
  /** The team's own tool it is, `null` for the scanner and this package's check. */
  readonly by: string | null;
  readonly engine: string | null;
  readonly family: readonly string[];
  readonly result: NoteResult | null;
};
type Passed = DeeperCheck["passedOver"][number];
/** A tool its asker gave, and whether the ask was of one who may have the file sent to an outside company. */
type Given = { readonly tool: string; readonly offered: OfferedToolId };

const partShown = ({ tool, engine, result }: Part): DeeperCheck["parts"][number] => ({ tool, engine, result });

export function checkShown(row: Row): DeeperCheck {
  const state = String(row.state) as DeeperCheck["state"];
  return {
    check: String(row.deeper) as DeeperCheckId,
    asked: String(row.asked_at) as Instant,
    state,
    ended:
      state === "ended"
        ? {
            at: String(row.ended_at) as Instant,
            result: String(row.result) as "clean" | "flagged" | "incomplete",
          }
        : null,
    parts: json<readonly Part[]>(row.parts).map(partShown),
    passedOver: json(row.passed_over),
  };
}

export const latestCheck = (state: SafetyState, { document, file }: FileRow): Row | null =>
  state.row(
    sql`SELECT * FROM ${DEEPER} WHERE document = ${document} AND file = ${file} ORDER BY deeper_no DESC LIMIT 1`,
  );

/** Whether a deeper check of the file ended clean within the last day. */
// canon:a6888d — When the original of a file opens
export function hasFreshCheck(state: SafetyState, { document, file }: FileRow): boolean {
  const row = state.row(
    sql`SELECT result, ended_at FROM ${DEEPER} WHERE document = ${document} AND file = ${file} AND state = 'ended' ORDER BY deeper_no DESC LIMIT 1`,
  );
  return row?.result === "clean" && msOf(String(row.ended_at)) >= state.now() - DAY;
}

const awaited = (tool: Part["tool"], by: string | null): Part => ({ tool, by, engine: null, family: [], result: null });

type Asked = { readonly document: string; readonly file: string | null; readonly tools: readonly string[] };

/** Judges an ask that would send a file to the tools given: whose it is to make, whether there is any, and whether they
 *  are those its asker was shown. */
export function askRefused(
  state: SafetyState,
  ctx: CallContext,
  row: FileRow,
  given: readonly string[],
  kinds: typeof CHECKING,
): NotTheReceiver | NoTool | ToolsChanged | null {
  if (isNotTheirs(state, ctx, row, given, kinds)) return "not_the_receiver";
  const now = toolsAsked(state, ctx, row, kinds);
  if (now.tools === null) return now.why;
  return areThose(given, now) ? null : "tools_changed";
}

// canon:7e07pa — A deeper check
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export function askCheck(
  state: SafetyState,
  ctx: CallContext,
  asked: Asked,
): Outcome<DeeperCheck, DocumentUnknown | FileUnknown | NotTheReceiver | NoTool | ToolsChanged> {
  const found = askedFile(state, ctx, asked);
  if (!found.ok) return found;
  const row = found.value;
  const refused = askRefused(state, ctx, row, asked.tools, CHECKING);
  if (refused !== null) return refuse(refused);
  const last = latestCheck(state, row);
  if (last !== null && last.state !== "ended") return accept(checkShown(last));

  const on = toolsFor(state, row, CHECKING);
  const tools: readonly Given[] = on
    .filter(({ tool }) => asked.tools.includes(tool.tool))
    .map(({ tool }) => ({ tool: tool.tool, offered: tool.offered }));
  const passed: readonly Passed[] = on.flatMap(({ tool, why }) => (why === null ? [] : [{ tool: tool.offered, why }]));
  const parts = [
    awaited(STRUCTURE, null),
    awaited("clamav", null),
    ...tools.map(({ tool, offered }) => awaited(offered, tool)),
  ];
  const check = state.drawn("CHECK") as DeeperCheckId;
  const wasOpen = limitedTo(state, row.document) === null ? 1 : 0;
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${DEEPER} (deeper, document, file, asked_at, was_open, state, tools, parts, passed_over, due) VALUES (${check}, ${row.document}, ${row.file}, ${state.instant()}, ${wasOpen}, 'waiting', ${written(tools)}, ${written(parts)}, ${written(passed)}, ${state.now()})`,
    ),
  );
  const made = latestCheck(state, row);
  if (made === null) throw new TypeError("file safety: a deeper check asked for is not held");
  return accept(checkShown(made));
}

// ---- running one ----

export const checksDue = (state: SafetyState): number | null => {
  const dues = [
    state.row(sql`SELECT min(due) AS due FROM ${DEEPER} WHERE due IS NOT NULL`)?.due,
    state.row(sql`SELECT min(due) AS due FROM ${SUBMITTED}`)?.due,
  ].flatMap((due) => (due === null || due === undefined ? [] : [Number(due)]));
  return dues.length === 0 ? null : Math.min(...dues);
};

export async function runChecks(state: SafetyState, ctx: CallContext, until: number): Promise<boolean> {
  let did = false;
  while (state.now() < until) {
    const claimed = claimDue(state, DEEPER, "deeper");
    if (claimed === null) break;
    did = true;
    await state.within(claimed.name, ANSWER_MS, () => runCheck(state, ctx, claimed.row));
  }
  while (state.now() < until) {
    const row = state.row(sql`SELECT * FROM ${SUBMITTED} WHERE due <= ${state.now()} ORDER BY due LIMIT 1`);
    if (row === null) break;
    did = true;
    // Asked again a minute later where this run is cut short: the sandbox keeps what it found.
    state.write(null, (tx) => putOff(tx, row, state.now() + MINUTE));
    await state.within(`sandbox ${Number(row.submitted_no)}`, ANSWER_MS, () => askSandbox(state, ctx, row));
  }
  return did;
}

const putOff = (tx: Transaction, row: Row, due: number): void =>
  void runIn(tx, sql`UPDATE ${SUBMITTED} SET due = ${due} WHERE submitted_no = ${Number(row.submitted_no)}`);

/** The parts of a check as they stand. */
const partsOf = (state: SafetyState, check: string): readonly Part[] =>
  json(state.row(sql`SELECT parts FROM ${DEEPER} WHERE deeper = ${check}`)?.parts ?? "[]");

/** Puts what a tool said in its part's place, one part for each engine it answered through. */
function setParts(
  tx: Transaction,
  state: SafetyState,
  check: string,
  at: Pick<Part, "tool" | "by">,
  said: readonly Part[],
): void {
  const parts = partsOf(state, check).flatMap((part) =>
    part.tool === at.tool && part.by === at.by && part.result === null ? said : [part],
  );
  runIn(tx, sql`UPDATE ${DEEPER} SET parts = ${written(parts)} WHERE deeper = ${check}`);
}

function passOver(tx: Transaction, state: SafetyState, check: string, at: Part, why: Passed["why"]): void {
  const row = state.row(sql`SELECT parts, passed_over FROM ${DEEPER} WHERE deeper = ${check}`);
  if (row === null) return;
  const parts = json<readonly Part[]>(row.parts).filter(({ by }) => by !== at.by);
  const passed = [...json<readonly Passed[]>(row.passed_over), { tool: at.tool as OfferedToolId, why }];
  runIn(
    tx,
    sql`UPDATE ${DEEPER} SET parts = ${written(parts)}, passed_over = ${written(passed)} WHERE deeper = ${check}`,
  );
}

const partOf = ({ tool, engine, family, result }: Noted, by: string | null): Part => ({
  tool: tool as Part["tool"],
  by,
  engine,
  family,
  result,
});

async function runCheck(state: SafetyState, ctx: CallContext, row: Row): Promise<void> {
  const check = String(row.deeper) as DeeperCheckId;
  const file = rowOf(state, String(row.document), String(row.file));
  if (file === null) return;
  if (file.no === null) return waitLonger(state, check);
  state.write(null, (tx) => runIn(tx, sql`UPDATE ${DEEPER} SET state = 'running' WHERE deeper = ${check}`));
  const keep = (at: Part, notes: readonly Noted[]): void =>
    state.write(null, (tx) => {
      for (const one of notes) note(state, tx, ctx, file, { ...one, deeper: check });
      setParts(
        tx,
        state,
        check,
        at,
        notes.map((one) => partOf(one, at.by)),
      );
    });
  // One that was with a sandbox when a run ended waits for that one's word, and is not sent again.
  const sent = new Set(
    state.rows(sql`SELECT tool FROM ${SUBMITTED} WHERE deeper = ${check}`).map(({ tool }) => String(tool)),
  );
  for (const part of partsOf(state, check)) {
    if (part.result !== null || (part.by !== null && sent.has(part.by))) continue;
    if (!isHeld(state, file.document, file.file)) return;
    const asked = lookBegun(state, file);
    if (part.tool === STRUCTURE) {
      const seen = await structureOf(sourceOf(state, ctx, file), file.mediaType);
      keep(part, [
        seen === "unavailable"
          ? notLooked(STRUCTURE, STRUCTURE, asked, "file_unreadable")
          : structureNoted(seen, asked, check),
      ]);
    } else if (part.tool === "clamav") {
      const answer = await state.scanner.scan([targetOf(state, file)]);
      const said = answer.ok
        ? answer.verdicts.flatMap((verdict) => noted(verdict, "scan", asked) ?? [])
        : [notLooked("clamav", "scan", asked, silenceOf(answer))];
      keep(part, said.length > 0 ? said : [notLooked("clamav", "scan", asked, "scanner_unreachable")]);
    } else await runTool(state, ctx, row, file, part, keep);
  }
  endIfDone(state, check);
}

const waitLonger = (state: SafetyState, check: string): void =>
  void state.write(null, (tx) =>
    runIn(tx, sql`UPDATE ${DEEPER} SET due = ${state.now() + MINUTE} WHERE deeper = ${check}`),
  );

async function runTool(
  state: SafetyState,
  ctx: CallContext,
  row: Row,
  file: FileRow,
  part: Part,
  keep: (at: Part, notes: readonly Noted[]) => void,
): Promise<void> {
  const check = String(row.deeper) as DeeperCheckId;
  const id = part.by ?? "";
  // Whoever asked of a document limited then was the one who may; of one open then, nobody was asked for that.
  const asReceiver = Number(row.was_open) === 0;
  const isSandbox = state.tools.on("sandbox").some(({ tool }) => tool === id);
  const passed = (why: NotSent): void => {
    if (why === "forgotten") return;
    if (why === "not_ready") keep(part, unsent(part.tool, isSandbox ? "sandbox" : "scan", state.now(), why));
    else state.write(null, (tx) => passOver(tx, state, check, part, why));
  };
  if (isSandbox) {
    const said = await submit(state, ctx, id, file, asReceiver, check);
    if (said === null) return;
    if (said.sent) keep(part, [said.note]);
    else passed(said.why);
    return;
  }
  const came = await scanBy(state, ctx, id, file, asReceiver);
  if (came.sent) keep(part, came.notes);
  else passed(came.why);
}

/** Has an outside scanner look at a file, answering its notes; or says why it was sent nothing. */
export async function scanBy(
  state: SafetyState,
  ctx: CallContext,
  id: string,
  file: FileRow,
  asReceiver: boolean,
): Promise<{ readonly sent: true; readonly notes: readonly Noted[] } | NotSentAs> {
  let asked = 0;
  const answer = await sendTo(state, ctx, id, file.document, asReceiver, (tool) => {
    asked = lookBegun(state, file);
    return state.scanner.scanWith({ target: targetOf(state, file), tool });
  });
  return answer.sent ? { sent: true, notes: toolNotes(state, answer.offered, answer.answer, asked) } : answer;
}

type ScanAnswer = Awaited<ReturnType<SafetyState["scanner"]["scanWith"]>>;

/** What an outside scanner answered, as notes; at least one, since no answer is one too. */
export function toolNotes(
  state: SafetyState,
  offered: OfferedToolId,
  answer: ScanAnswer,
  asked: number,
): readonly Noted[] {
  if (!answer.ok)
    return [
      notLooked(
        offered,
        "scan",
        asked,
        answer.code === "private-mode-not-honored" ? "private-mode-not-honored" : "service-unreachable",
      ),
    ];
  // At once and by itself, so that it is told whatever becomes of the notes.
  const left = answer.verdicts.flatMap(({ copyLeft }) => copyLeft ?? []);
  if (left.length > 0)
    state.write(null, (tx) => {
      for (const name of left) state.tools.left(tx, offered, name);
    });
  const said = answer.verdicts.flatMap((verdict) => noted(verdict, "scan", asked) ?? []);
  return said.length > 0 ? said : [notLooked(offered, "scan", asked, "service-unreachable")];
}

/** Hands a file to a sandbox, keeping its reference, or says why it was not taken. `null` where it was. */
export async function submit(
  state: SafetyState,
  ctx: CallContext,
  id: string,
  file: FileRow,
  asReceiver: boolean,
  check: DeeperCheckId | null,
): Promise<null | { readonly sent: true; readonly note: Noted } | NotSentAs> {
  let asked = 0;
  const answer = await sendTo(state, ctx, id, file.document, asReceiver, (tool) => {
    asked = lookBegun(state, file);
    return state.scanner.submitToSandbox({ target: targetOf(state, file), tool });
  });
  if (!answer.sent) return answer;
  const { offered } = answer;
  const got = answer.answer;
  if (!got.ok) return { sent: true, note: notLooked(offered, "sandbox", asked, callWhy(got.code)) };
  state.write(null, (tx) => {
    // What a sandbox holds of a file forgotten since is asked for no more.
    if (!isHeld(state, file.document, file.file)) return;
    runIn(
      tx,
      sql`INSERT INTO ${SUBMITTED} (document, file, tool, offered, reference, submitted_at, due, deeper) VALUES (${file.document}, ${file.file}, ${id}, ${offered}, ${got.reference}, ${new Date(asked).toISOString()}, ${state.now() + got.pollAfterMs}, ${check})`,
    );
    count(state, tx, "sandbox_submissions");
  });
  return null;
}

/** Why a tool gave no answer, by its code: one of the call's own, of the file's, or that the service was not had. */
export function callWhy(code: string): NonNullable<Noted["why"]> {
  switch (code) {
    case "service-refused":
    case "service-unreachable":
    case "time-limit":
    case "host-not-allowed":
    case "private-mode-unconfirmed":
    case "private-mode-not-honored":
      return code;
    case "too-large":
      return "too_large";
    case "digest-mismatch":
      return "file_altered";
    case "bad-target":
    case "file-not-found":
    case "file-unreadable":
    case "store-not-bound":
    case "store-unavailable":
      return "file_unreadable";
    default:
      return "service-unreachable";
  }
}

async function askSandbox(state: SafetyState, ctx: CallContext, row: Row): Promise<void> {
  const [document, id] = [String(row.document) as Id<string>, String(row.tool)];
  const file = rowOf(state, document, String(row.file));
  const check = textOrNull<DeeperCheckId>(row.deeper);
  const offered = String(row.offered) as OfferedToolId;
  const end = (notes: readonly Noted[]): void => {
    state.write(null, (tx) => {
      runIn(tx, sql`DELETE FROM ${SUBMITTED} WHERE submitted_no = ${Number(row.submitted_no)}`);
      if (file === null) return;
      for (const one of notes) note(state, tx, ctx, file, { ...one, deeper: check });
      if (check !== null)
        setParts(
          tx,
          state,
          check,
          { tool: offered, by: id },
          notes.map((one) => partOf(one, id)),
        );
    });
    if (check !== null) endIfDone(state, check);
  };
  const asked = msOf(String(row.submitted_at));
  const came = await state.tools.resultOf(ctx, id, (call) =>
    state.scanner.sandboxResult({
      tool: call,
      reference: String(row.reference),
      submittedAt: String(row.submitted_at),
    }),
  );
  // What was sent was sent: only the tool's being off keeps its answer from being asked for, and no file goes again.
  if (!came.sent && came.why === "no_longer_on")
    return end([notLooked(offered, "sandbox", asked, "service-unreachable")]);
  const answer = came.sent ? came.answer : null;
  if (answer?.ok) {
    if (answer.state === "running") return state.write(null, (tx) => putOff(tx, row, state.now() + answer.pollAfterMs));
    const said = answer.verdicts.flatMap((verdict) => noted(verdict, "sandbox", asked) ?? []);
    return end(said.length > 0 ? said : [notLooked(offered, "sandbox", asked, "service-unreachable")]);
  }
  const code = answer === null ? "worker-unreachable" : answer.code;
  const mayPass = ["worker-unreachable", "answer-unreadable", "scanner-absent", "service-unreachable", "time-limit"];
  const tries = Number(row.tries) + 1;
  if (mayPass.includes(code) && tries < TRIES_MOST)
    return state.write(null, (tx) => {
      runIn(tx, sql`UPDATE ${SUBMITTED} SET tries = ${tries} WHERE submitted_no = ${Number(row.submitted_no)}`);
      putOff(tx, row, state.now() + retryAfter(tries - 1));
    });
  return end([notLooked(offered, "sandbox", asked, callWhy(code))]);
}

const FLAGS: readonly NoteResult[] = ["found", "suspicious", "flagged"];
const CLEAN: readonly NoteResult[] = ["clean", "not_flagged"];
const BUILT_IN = { engineFamily: ["clamav"] };

/** Ends a check once every part has its word: clean where everything that ran is, and a different engine agreed. */
// canon:7e07pa — A deeper check
// canon:18rb1g — The marker that says a piece of work is complete is written last
function endIfDone(state: SafetyState, check: string): void {
  const parts = partsOf(state, check);
  if (parts.some(({ result }) => result === null)) {
    // The sandboxes' answers end it; nothing of its own is left to run.
    state.write(null, (tx) => runIn(tx, sql`UPDATE ${DEEPER} SET due = NULL, claim = NULL WHERE deeper = ${check}`));
    return;
  }
  const isFlagged = parts.some(
    ({ tool, result }) => result !== null && (FLAGS.includes(result) || (tool === STRUCTURE && result === "encrypted")),
  );
  const own = parts.find(({ tool }) => tool === "clamav")?.family ?? [];
  const agreed = parts.some(
    ({ by, result, family }) =>
      by !== null &&
      result === "clean" &&
      differentEngines({ engineFamily: family }, own.length > 0 ? { engineFamily: own } : BUILT_IN),
  );
  const isClean = parts.every(({ result }) => result !== null && CLEAN.includes(result));
  const result = isFlagged ? "flagged" : isClean && agreed ? "clean" : "incomplete";
  state.write(null, (tx) => {
    const [ended] = runIn(
      tx,
      sql`UPDATE ${DEEPER} SET state = 'ended', due = NULL, claim = NULL, ended_at = ${state.instant()}, result = ${result} WHERE deeper = ${check} AND state <> 'ended' RETURNING deeper`,
    );
    if (ended !== undefined) count(state, tx, "deeper_checks");
  });
}
