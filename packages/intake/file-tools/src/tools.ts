// The team's outside tools: the catalog they are chosen from, adding, testing and removing one, and the one door by which
// anything reaches one that is on. Whether a tool may still be used is judged by the catalog of the scanner that answers, before each use.
import type {
  CredentialName,
  Handling,
  SettingName,
  StatedSharing,
  ToolCall,
  ToolCatalog,
  ToolEntry,
  ToolTested,
} from "@civicsmith/fleet-file-scanner";
import {
  type AsData,
  armFileSafety,
  lookUpAgain,
  type NotSent,
  type OutsideTools,
  type ScannerAbsent,
  type ScannerUnreachable,
  type ToolId,
} from "@civicsmith/intake-file-safety";
import type { NotASession } from "@civicsmith/kernel-authority";
import {
  destroySecret,
  keepSecret,
  openSecret,
  parseSealedSecretId,
  type SealedSecretId,
  sealedSecrets,
} from "@civicsmith/kernel-credentials";
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  addSecurityTool,
  HandlingSeen,
  SecretsUnready,
  SecurityTool,
  ToolCatalogShown,
  ToolNotAdded,
  ToolOffered,
  ToolUnknown,
} from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { TOOL_KEY } from "./keys.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isLimited, runIn, sees, type ToolsState } from "./state.ts";
import { LEFT, TOOL, USED } from "./tables.ts";
import {
  callsMade,
  isOutsideCompany,
  isSpent,
  outsideTool,
  setToolState,
  spend,
  type ToolRow,
  toolRow,
  toolRows,
  toolsOn,
} from "./tool-rows.ts";
import { ADDING_MS, MONTHLY_BUDGET, monthOf, msOf, written } from "./values.ts";

const asData = <T>(value: T): AsData<T> => value as AsData<T>;

/** What stands for a tool's handling statement: a digest of that statement alone. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
const seenOf = ({ tool, handling, license }: ToolEntry): HandlingSeen =>
  sha256(canonicalJson({ tool, handling, license } as unknown as JsonValue)) as string as HandlingSeen;

async function catalogNow(state: ToolsState): Promise<Outcome<ToolCatalog, ScannerAbsent | ScannerUnreachable>> {
  const catalog = await state.scanner.tools();
  if (catalog.ok) return accept(catalog);
  return refuse(catalog.code === "scanner-absent" ? "scanner_absent" : "scanner_unreachable");
}

const offeredTool = (entry: ToolEntry): ToolOffered => ({
  offered: entry.tool,
  company: entry.company,
  product: entry.product,
  generic: entry.generic,
  kinds: entry.kinds,
  settings: asData(entry.settings),
  credentials: entry.credentials,
  regions: entry.regions === null ? [] : Object.keys(entry.regions),
  maxBytes: entry.maxBytes,
  handling: asData(entry.handling),
  license: entry.license,
  sources: entry.sources,
  seen: seenOf(entry),
});

export async function toolCatalog(
  state: ToolsState,
): Promise<Outcome<ToolCatalogShown, ScannerAbsent | ScannerUnreachable>> {
  const catalog = await catalogNow(state);
  if (!catalog.ok) return catalog;
  const { readOn, offered, refused, held } = catalog.value;
  return accept({
    readOn,
    offered: offered.map(offeredTool),
    refused: refused.map(({ tool, reason }) => ({ tool, why: reason })),
    heldBack: held.map(({ tool }) => tool),
  });
}

/** Judges every tool of the team's by the catalog of the scanner that answers now. */
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
// canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
export async function judgeTools(state: ToolsState): Promise<Outcome<true, ScannerAbsent | ScannerUnreachable>> {
  if (toolRows(state).length === 0) return accept(true);
  const catalog = await catalogNow(state);
  if (!catalog.ok) return catalog;
  state.write(null, (tx) => {
    for (const tool of toolRows(state)) {
      const entry = catalog.value.offered.find(({ tool: name }) => name === tool.offered);
      if (entry === undefined) setToolState(state, tx, tool.tool, "not_offered");
      else if (seenOf(entry) !== tool.seen) setToolState(state, tx, tool.tool, "handling_changed");
      // One the catalog offers again, under the statement its administrator saw, is tested before it is used.
      else if (tool.state === "not_offered") setToolState(state, tx, tool.tool, "untested");
    }
  });
  return accept(true);
}

// ---- how a tool is shown ----

// canon:m3nb22 — A count is a disclosure
export function toolShown(state: ToolsState, ctx: CallContext, tool: ToolRow): SecurityTool {
  const used = state.rows(
    sql`SELECT document, calls FROM ${USED} WHERE tool = ${tool.tool} AND month = ${monthOf(state.now())}`,
  );
  return {
    tool: tool.tool,
    offered: tool.offered,
    kinds: tool.kinds,
    region: tool.region,
    host: tool.host,
    handling: tool.handling,
    everyFile: tool.everyFile,
    monthlyBudget: tool.budget,
    usedThisMonth: used
      .filter(({ document }) => sees(state, ctx, String(document)))
      .reduce((sum, { calls }) => sum + Number(calls), 0),
    budgetSpent: isSpent(state, tool),
    addedBy: tool.addedBy,
    added: tool.added,
    tested: tool.tested,
    state: tool.state,
  };
}

export const securityTools = (state: ToolsState, ctx: CallContext): readonly SecurityTool[] =>
  toolRows(state).map((tool) => toolShown(state, ctx, tool));

// ---- adding one ----

type Adding = ArgsOf<typeof addSecurityTool>;

const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a text is the address of a server that may be called: a host, or a host and a port, and no more; and, for a
 *  tool reached over the public network, not one of a private one. The scanner judges it again at each call. */
function isHost(given: string, isPublic: boolean): boolean {
  const parts = /^([a-z0-9](?:[a-z0-9.-]*[a-z0-9])?)(?::(\d{1,5}))?$/i.exec(given);
  if (parts === null) return false;
  const [, host = "", port] = parts;
  if (port !== undefined && (Number(port) < 1 || Number(port) > 65_535 || Number(port) === 25)) return false;
  if (!isPublic) return true;
  const isNumbers = /^\d+(?:\.\d+){3}$/.test(host);
  const [a = 0, b = 0] = host.split(".").map(Number);
  const isReserved =
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 100 && b >= 64 && b < 128) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b < 32) ||
    (a === 192 && b === 168);
  if (isNumbers) return !isReserved;
  return host.includes(".") && !/(?:^|\.)(?:localhost|local|internal|lan|home|test|invalid)$/i.test(host);
}

/** The settings a tool is to be asked with, or why they are not taken. `host` and `region` are given apart. */
function settingsRefused(entry: ToolEntry, { settings, region, host }: Adding): ToolNotAdded | null {
  const regions = entry.regions === null ? null : Object.keys(entry.regions);
  if (regions === null ? region !== null : region === null || !regions.includes(region)) return "region_unknown";
  const apart: readonly SettingName[] = ["host", "region"];
  const known = new Map(entry.settings.map((setting) => [setting.name as string, setting]));
  for (const name of Object.keys(settings))
    if (!known.has(name) || apart.includes(name as SettingName)) return "setting_unknown";
  for (const { name, required, shape, onlyInRegion, fallback } of entry.settings) {
    const isAsked = onlyInRegion === undefined || onlyInRegion === region;
    if (name === "region") continue;
    if (name === "host") {
      if (host === null && required && isAsked) return "host_missing";
      continue;
    }
    const given = Object.hasOwn(settings, name) ? settings[name] : undefined;
    if (given === undefined || given === null) {
      if (required && isAsked && fallback === undefined) return `setting_missing_${name}`;
      continue;
    }
    const isShaped =
      shape === "text"
        ? isText(given)
        : shape === "list"
          ? Array.isArray(given) && given.length > 0 && given.every(isText)
          : isObject(given);
    if (!isShaped) return `setting_malformed_${name}`;
  }
  if (host !== null && !(known.has("host") && isHost(host, entry.reach === "public"))) return "host_refused";
  return null;
}

/** A generic tool's handling, as its administrator states it. */
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
function statedHandling(state: ToolsState, entry: ToolEntry, stated: unknown): Outcome<AsData<Handling>, ToolNotAdded> {
  const given = isObject(stated) ? stated : {};
  const parts = [
    ["recipient", "recipient"],
    ["region", "region"],
    ["fileRetention", "file_retention"],
    ["resultRetention", "result_retention"],
  ] as const;
  for (const [part, said] of parts) if (!isText(given[part])) return refuse(`handling_missing_${said}`);
  if (typeof given.ownServers !== "boolean") return refuse("handling_missing_own_servers");
  const says = (part: (typeof parts)[number][0]) => ({ said: String(given[part]) });
  const isLog = entry.kinds.every((kind) => kind === "log");
  const sharings: readonly StatedSharing[] = ["none", "maker-research", "third-parties", "public"];
  const sharing = sharings.find((one) => one === given.sharing);
  if (!isLog) {
    if (sharing === undefined) return refuse("handling_missing_sharing");
    // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
    if (sharing === "third-parties" || sharing === "public") return refuse("shares_samples");
  }
  const handling = {
    ...entry.handling,
    ownServers: given.ownServers,
    recipient: says("recipient"),
    region: says("region"),
    fileRetention: says("fileRetention"),
    resultRetention: says("resultRetention"),
    // The words are the administrator's choice above, and no page of a maker's is quoted.
    sharing: isLog
      ? { value: "no-sample-sent" }
      : { value: sharing, said: { page: "", readOn: state.instant().slice(0, 10), words: "" } },
  };
  return accept(asData(handling as Handling));
}

/** Why a tool of the catalog may not be added as asked, or its handling as it is to be kept. */
function judged(state: ToolsState, entry: ToolEntry, asked: Adding): Outcome<AsData<Handling>, ToolNotAdded> {
  if (asked.seen !== seenOf(entry)) return refuse("handling_not_shown");
  const badly = settingsRefused(entry, asked);
  if (badly !== null) return refuse(badly);
  const handling = entry.generic
    ? statedHandling(state, entry, asked.settings.handling)
    : accept(asData(entry.handling));
  if (!handling.ok) return handling;
  // canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
  if (handling.value.sharing.value === "maker-research" && !asked.keepingConfirmed)
    return refuse("keeping_not_confirmed");
  // canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
  if (asked.everyFile && !handling.value.ownServers) return refuse("not_own_servers");
  const { least, most } = MONTHLY_BUDGET;
  const { monthlyBudget } = asked;
  if (!Number.isInteger(monthlyBudget) || monthlyBudget < least || monthlyBudget > most)
    return refuse("budget_malformed");
  for (const name of Object.keys(asked.credentials))
    if (!entry.credentials.includes(name as CredentialName)) return refuse("setting_unknown");
  for (const name of entry.credentials)
    if (!isText(asked.credentials[name])) return refuse(`credential_missing_${name}`);
  return handling;
}

/** Destroys the sealed keys no tool names: an adding that was cut short leaves its own. One kept a moment ago may be of
 *  an adding still under way. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function destroyLoose(state: ToolsState, ctx: CallContext): void {
  const named = new Set(toolRows(state).flatMap(({ secrets }) => Object.values(secrets)));
  for (const { id, kept, destroyed } of sealedSecrets(state.given.secrets))
    if (destroyed === null && !named.has(id) && msOf(kept) < state.now() - ADDING_MS)
      destroySecret(state.given.secrets, ctx, id);
}

type Added = Outcome<SecurityTool, NotASession | ScannerAbsent | ScannerUnreachable | ToolNotAdded | SecretsUnready>;

export async function addTool(state: ToolsState, ctx: CallContext, asked: Adding): Promise<Added> {
  const catalog = await catalogNow(state);
  if (!catalog.ok) return catalog;
  const { offered, refused, held } = catalog.value;
  if (refused.some(({ tool }) => tool === asked.offered)) return refuse("tool_refused");
  if (held.some(({ tool }) => tool === asked.offered)) return refuse("tool_held_back");
  const entry = offered.find(({ tool }) => tool === asked.offered);
  if (entry === undefined) return refuse("tool_unlisted");
  const handling = judged(state, entry, asked);
  if (!handling.ok) return handling;

  destroyLoose(state, ctx);
  const secrets: Record<string, SealedSecretId> = {};
  for (const name of entry.credentials) {
    const kept = await keepSecret(state.given.secrets, ctx, {
      purpose: TOOL_KEY,
      member: null,
      subject: `${entry.tool} ${name}`,
      secret: asked.credentials[name],
    });
    if (!kept.ok) {
      for (const id of Object.values(secrets)) destroySecret(state.given.secrets, ctx, id);
      if (kept.code === "seal_key_missing") return refuse("secrets_unready");
      if (kept.code === "secret_malformed") return refuse(`credential_missing_${name}`);
      if (kept.code === "secret_not_callers") return refuse("not_a_session");
      return must(kept, "a tool's key");
    }
    secrets[name] = kept.value.id;
  }
  const tool = state.drawn() as ToolId;
  const now = state.instant();
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${TOOL} (tool, offered, kinds, region, host, settings, secrets, handling, seen, max_bytes, keeping, every_file, budget, added_by, added, state, state_since) VALUES (${tool}, ${entry.tool}, ${written(entry.kinds)}, ${asked.region}, ${asked.host}, ${written(asked.settings)}, ${written(secrets)}, ${written(handling.value)}, ${seenOf(entry)}, ${entry.maxBytes}, ${asked.keepingConfirmed ? 1 : 0}, ${asked.everyFile ? 1 : 0}, ${asked.monthlyBudget}, ${ctx.caller}, ${now}, 'untested', ${now})`,
    ),
  );
  return accept(toolShown(state, ctx, must(found(toolRow(state, tool)), "the tool added")));
}

const found = <T>(value: T | null): Outcome<T, "absent"> => (value === null ? refuse("absent") : accept(value));

// ---- calling one ----

/** A tool as the scanner is told of it for one call, its keys opened for that call; or `null` where one does not
 *  open. */
async function callOf(state: ToolsState, ctx: CallContext, tool: ToolRow): Promise<ToolCall | null> {
  const credentials: Record<string, string> = {};
  for (const [name, kept] of Object.entries(tool.secrets)) {
    const id = parseSealedSecretId(kept);
    if (!id.ok) return null;
    const opened = await openSecret(state.given.secrets, ctx, id.value);
    if (!opened.ok) return null;
    credentials[name] = opened.value.reveal();
  }
  return {
    tool: tool.offered,
    id: tool.tool,
    ...(tool.region === null ? {} : { region: tool.region }),
    ...(tool.host === null ? {} : { host: tool.host }),
    settings: tool.settings,
    credentials,
    handlingConfirmed: tool.keeping,
    monthlyLeft: Math.max(0, tool.budget - callsMade(state, tool)),
  };
}

export async function testTool(
  state: ToolsState,
  ctx: CallContext,
  id: string,
): Promise<Outcome<SecurityTool, ToolUnknown>> {
  if (toolRow(state, id) === null) return refuse("tool_unknown");
  const catalog = await judgeTools(state);
  const tool = toolRow(state, id);
  if (tool === null) return refuse("tool_unknown");
  if (isBarred(tool)) return accept(toolShown(state, ctx, tool));
  const { outcome, status } = catalog.ok
    ? await tested(state, ctx, tool)
    : { outcome: catalog.code as NonNullable<SecurityTool["tested"]>["outcome"], status: null };
  const passed = PASSED.has(outcome);
  const isReputation = tool.kinds.includes("web-reputation");
  state.write(ctx.caller, (tx) => {
    // Another call may have removed it while it was tested, or met a catalog that bars it.
    const now = toolRow(state, id);
    if (now === null || isBarred(now)) return;
    runIn(
      tx,
      sql`UPDATE ${TOOL} SET tested = ${written({ at: state.instant(), outcome, status })} WHERE tool = ${tool.tool}`,
    );
    // Before it is on, so that what it said when it last was counts no more.
    if (passed && isReputation) lookUpAgain(state.given.safety, tx);
    setToolState(state, tx, tool.tool, passed ? "on" : "test_failed");
    if (passed) turnedOn(state, tx, now);
  });
  if (passed && isReputation) await armFileSafety(state.given.safety);
  const now = toolRow(state, id);
  return now === null ? refuse("tool_unknown") : accept(toolShown(state, ctx, now));
}

/** Whether the catalog bars a tool, which no test changes. */
const isBarred = ({ state }: ToolRow): boolean => state === "handling_changed" || state === "not_offered";

const PASSED: ReadonlySet<string> = new Set([
  "test-file-found",
  "macro-removed",
  "test-address-listed",
  "counts-accepted",
]);

type Tested = Pick<NonNullable<SecurityTool["tested"]>, "outcome" | "status">;

async function tested(state: ToolsState, ctx: CallContext, tool: ToolRow): Promise<Tested> {
  const call = await callOf(state, ctx, tool);
  const now = toolRow(state, tool.tool);
  // A key that does not open is as one the tool does not take. Of one removed or barred meanwhile nothing is kept.
  if (call === null || now === null || isBarred(now)) return { outcome: "service-refused", status: null };
  // A test is the maker's own and of no file of the team's, so it is not held to the budget for those.
  const { monthlyLeft: _, ...unmetered } = call;
  const answer: ToolTested | { readonly ok: false; readonly code: string } = await state.scanner.testTool(unmetered);
  if (answer.ok) return { outcome: answer.outcome, status: "status" in answer ? (answer.status ?? null) : null };
  if (answer.code === "scanner-absent") return { outcome: "scanner_absent", status: null };
  if (["worker-unreachable", "answer-unreadable", "route-unknown"].includes(answer.code))
    return { outcome: "scanner_unreachable", status: null };
  // The scanner refused to call it as it is set up: its server, its settings or its keys.
  return { outcome: answer.code.startsWith("host") ? "host-not-allowed" : "service-refused", status: null };
}

/** What a tool just tested is owed: its list fetched, and the figures of the hours from now, or for one that was on
 *  before, of those it is owed already, at once. */
function turnedOn(state: ToolsState, tx: Transaction, { tool, kinds, state: was, sentTo }: ToolRow): void {
  const now = state.now();
  if (kinds.includes("web-reputation")) runIn(tx, sql`UPDATE ${TOOL} SET list_due = ${now} WHERE tool = ${tool}`);
  if (kinds.includes("log"))
    runIn(
      tx,
      sql`UPDATE ${TOOL} SET sent_to = ${was === "on" ? sentTo : now}, sent_tries = 0, sent_due = NULL WHERE tool = ${tool}`,
    );
}

export function removeTool(
  state: ToolsState,
  ctx: CallContext,
  id: string,
): Outcome<{ readonly removed: ToolId }, ToolUnknown> {
  const tool = toolRow(state, id);
  if (tool === null) return refuse("tool_unknown");
  state.write(ctx.caller, (tx) => runIn(tx, sql`DELETE FROM ${TOOL} WHERE tool = ${tool.tool}`));
  for (const secret of Object.values(tool.secrets)) {
    const parsed = parseSealedSecretId(secret);
    if (parsed.ok) destroySecret(state.given.secrets, ctx, parsed.value);
  }
  return accept({ removed: tool.tool });
}

// ---- the one door ----

type Sent<A, Why extends NotSent> =
  | { readonly sent: true; readonly offered: ToolRow["offered"]; readonly answer: A }
  | { readonly sent: false; readonly why: Why };
const not = <Why extends NotSent>(why: Why): { readonly sent: false; readonly why: Why } => ({ sent: false, why });

/** Any answer of the scanner's client. */
type Answering = { readonly ok: true } | { readonly ok: false; readonly code: string };

type Asked = Parameters<OutsideTools["send"]>[1];

/** Calls a tool about a file or an address of a document, or says why nothing was sent. Everything that may keep it from
 *  being called is asked once more after the last wait, so that nothing goes to a tool turned off, or of a document
 *  limited, in the meantime. */
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
async function sendTo<A extends Answering>(
  state: ToolsState,
  ctx: CallContext,
  { tool: id, document, isHeld, sends, asReceiver }: Asked,
  request: (tool: ToolCall) => Promise<A>,
): Promise<Sent<A, NotSent>> {
  const isOff = (): NotSent | null => {
    // What limited it went with it, so one that is gone would read as open.
    if (!isHeld()) return "forgotten";
    const now = toolRow(state, id);
    if (now === null || now.state !== "on") return "no_longer_on";
    if (isSpent(state, now)) return "budget_spent";
    if (sends === "file" && !asReceiver && isOutsideCompany(now.handling) && isLimited(state, document))
      return "limited_since";
    return null;
  };
  const before = isOff();
  if (before !== null) return not(before);
  const isJudged = (await judgeTools(state)).ok;
  const tool = toolRow(state, id);
  if (tool === null) return not(isOff() ?? "no_longer_on");
  const call = isJudged ? await callOf(state, ctx, tool) : null;
  // This is said before `not_ready`, which would have a file noted as not scanned by a tool the team has no more.
  const since = isOff();
  if (since !== null) return not(since);
  if (call === null) return not("not_ready");
  state.write(null, (tx) => spend(state, tx, tool, document));
  const answer = await request(call);
  if (!answer.ok) refusedBy(state, tool, answer.code);
  return { sent: true, offered: tool.offered, answer };
}

/** What a refusal says of the tool itself. */
function refusedBy(state: ToolsState, { tool }: ToolRow, code: string): void {
  const to =
    code === "private-mode-not-honored"
      ? "switched_off"
      : ["tool-unknown", "tool-refused", "tool-held"].includes(code)
        ? "not_offered"
        : null;
  if (to !== null) state.write(null, (tx) => setToolState(state, tx, tool, to));
}

/** Calls a tool about no file or address: for its list, to send it the hour's figures, or for what it found in what it was
 *  sent already. */
export async function callFor<A extends Answering>(
  state: ToolsState,
  ctx: CallContext,
  id: string,
  request: (tool: ToolCall) => Promise<A>,
): Promise<Sent<A, Extract<NotSent, "no_longer_on" | "not_ready">>> {
  const isOn = (): boolean => toolRow(state, id)?.state === "on";
  if (!isOn()) return not("no_longer_on");
  const isJudged = (await judgeTools(state)).ok;
  const tool = toolRow(state, id);
  if (tool === null) return not("no_longer_on");
  const call = isJudged ? await callOf(state, ctx, tool) : null;
  if (!isOn()) return not("no_longer_on");
  if (call === null) return not("not_ready");
  const { monthlyLeft: _, ...unmetered } = call;
  const answer = await request(unmetered);
  if (!answer.ok) refusedBy(state, tool, answer.code);
  return { sent: true, offered: tool.offered, answer };
}

/** What fills the slot of `intake/file-safety`. */
export const doorOf = (state: ToolsState): OutsideTools =>
  Object.freeze({
    on: (kind) => toolsOn(state, kind).map((tool) => outsideTool(state, tool)),
    send: (ctx, asked, request) => sendTo(state, ctx, asked, request),
    resultOf: (ctx, tool, request) => callFor(state, ctx, tool, request),
    left: (open, offered, name) =>
      void runIn(
        joinTransaction(open, state.given.store),
        sql`INSERT OR IGNORE INTO ${LEFT} (name, offered, at) VALUES (${name}, ${offered}, ${state.instant()})`,
      ),
  } satisfies OutsideTools);
