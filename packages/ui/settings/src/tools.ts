// The team's security tools: whether files are checked; the built-in scanner and the tools the team added, each with how
// it handles what it is sent; and adding one, after that has been shown.

import { type CodeIn, codeWord } from "@civicsmith/edge-words";
import type { CredentialName, OfferedToolId, SettingName, Statement as Stated } from "@civicsmith/fleet-file-scanner";
import type { ScannerShown } from "@civicsmith/intake-file-safety";
import type { SecurityTool, ToolOffered } from "@civicsmith/intake-file-tools";
import {
  act,
  called,
  day,
  empty,
  type FieldOptions,
  facts,
  field,
  fold,
  form,
  type Given,
  layout,
  link,
  list,
  moment,
  type Phrase,
  press,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import { OPS } from "./ops.ts";
import { asked, done, line, memberNamed, space } from "./parts.ts";
import type { Security } from "./security.ts";

/** What the screen remembers of adding a tool: whether the catalog is open, which tool of it was chosen, its region, and
 *  how the administrator says that a generic one shares files; and that the scanner was asked for new signatures on this
 *  visit. */
export type ToolMemory = {
  readonly adding: boolean;
  readonly offered: string | null;
  readonly region: string | null;
  readonly sharing: string | null;
  readonly asked: boolean;
};
export const NO_TOOL: ToolMemory = { adding: false, offered: null, region: null, sharing: null, asked: false };

// ---- whether files are checked ----

/** Why no file is being checked, `null` where they are. */
const unchecked = (scanner: ScannerShown["scanner"]) =>
  !scanner.answers ? scanner.why : scanner.signatures.versions === null ? ("signatures_absent" as const) : null;

/** Whether files are being checked, and how many wait or are held back. */
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
export const checking = ({ scanner, waiting, overdue, waitingSince, held }: ScannerShown): View => {
  const why = unchecked(scanner);
  return layout(
    "sheet",
    row({
      key: "checked",
      mark: withIcon(why === null ? "accepted" : "refused"),
      words:
        why === null
          ? [strong(said("screen.security.checked")), space, said("screen.security.checked-says")]
          : [strong(said("screen.security.unchecked")), space, said(codeWord("file-safety", why))],
    }),
    waiting === 0
      ? null
      : row({
          key: "waiting",
          mark: withIcon("clock"),
          words: said({ key: "screen.security.waiting", values: { count: waiting } }),
          beneath: line(
            waitingSince === null ? null : together(said("screen.security.waiting-since"), space, moment(waitingSince)),
            overdue === 0 ? null : said({ key: "screen.security.overdue", values: { count: overdue } }),
          ),
        }),
    ...held.map(({ why: held, files }) =>
      row({
        key: held,
        mark: withIcon("flagged"),
        words: said({ key: "screen.security.held", values: { count: files } }),
        beneath: said(codeWord("file-safety", held)),
      }),
    ),
  );
};

// ---- how a tool handles what it is sent ----

const scannerWord = (code: CodeIn<"file-scanner">): View => said(codeWord("file-scanner", code));
const statedAs = (stated: Stated): View => (typeof stated === "string" ? scannerWord(stated) : written(stated.said));

/** What a tool is sent, who receives it, where, for how long, and whether it shares it: read before it is added, and on
 *  every tool the team has. */
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
const handlingOf = (given: ToolOffered["handling"]): View => {
  const { recipient, subProcessors } = given;
  return facts([
    ["screen.security.sends", line(...given.sends.map(scannerWord))],
    ["screen.security.never-sends", line(...given.neverSends.map(scannerWord))],
    [
      "screen.security.recipient",
      "said" in recipient
        ? written(recipient.said)
        : recipient.code === "company" && recipient.company !== null
          ? called(recipient.company)
          : line(recipient.company === null ? null : called(recipient.company), scannerWord(recipient.code)),
    ],
    [
      "screen.security.sub-processors",
      typeof subProcessors === "string"
        ? scannerWord(subProcessors)
        : subProcessors.length === 0
          ? said("screen.security.sub-processors-none")
          : called(subProcessors.join(", ")),
    ],
    ["screen.security.region", statedAs(given.region)],
    ["screen.security.files-kept", statedAs(given.fileRetention)],
    ["screen.security.results-kept", statedAs(given.resultRetention)],
    ["screen.security.shares", scannerWord(given.sharing.value)],
  ]);
};

// ---- the tools the team has ----

const builtIn = (scanner: ScannerShown["scanner"]): View =>
  row({
    key: "built-in",
    mark: withIcon(unchecked(scanner) === null ? "accepted" : "refused"),
    words: [strong(scannerWord("clamav")), called(" · "), said("screen.security.built-in")],
    beneath: scanner.answers
      ? line(
          scanner.signatures.versions === null
            ? said(codeWord("file-safety", "signatures_absent"))
            : together(said("screen.security.signatures-of"), space, moment(scanner.signatures.versions.published)),
          scanner.signatures.running === null
            ? scanner.signatures.lastError === null
              ? null
              : scannerWord(scanner.signatures.lastError.code)
            : said("screen.security.signatures-running"),
          said("screen.security.own-account"),
        )
      : said(codeWord("file-safety", scanner.why)),
    end:
      unchecked(scanner) === null
        ? tag(codeWord("file-tools", "on"), { as: "good" })
        : tag("screen.security.off", { as: "attention" }),
  });

const isOn = ({ state: stands }: SecurityTool): boolean => stands === "on";
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
const toolRow = (tool: SecurityTool): View =>
  row({
    key: tool.tool,
    mark: withIcon(isOn(tool) ? "accepted" : "refused"),
    words: [
      strong(scannerWord(tool.offered)),
      called(" · "),
      ...tool.kinds.map((kind, index) => [index === 0 ? null : called("; "), scannerWord(kind)]),
    ],
    beneath: line(
      said(
        isLog(tool)
          ? "screen.security.each-hour"
          : tool.everyFile
            ? "screen.security.every-file"
            : "screen.security.when-asked",
      ),
      tool.region === null ? null : called(tool.region),
      tool.host === null ? null : called(tool.host),
      together(said("screen.security.added-by"), space, memberNamed(tool.addedBy), called(", "), moment(tool.added)),
      said({
        key: tool.budgetSpent ? "screen.security.budget-spent" : "screen.security.budget-used",
        values: { used: tool.usedThisMonth, budget: tool.monthlyBudget },
      }),
    ),
    says: together(
      tool.tested === null
        ? null
        : layout(
            "small",
            said("screen.security.tested"),
            space,
            moment(tool.tested.at),
            called(": "),
            tool.tested.outcome === "scanner_absent" || tool.tested.outcome === "scanner_unreachable"
              ? said(codeWord("file-safety", tool.tested.outcome))
              : scannerWord(tool.tested.outcome),
          ),
      ["handling_changed", "not_offered"].includes(tool.state)
        ? layout("small", said("screen.security.add-again"))
        : null,
      fold("handling", "screen.security.handles", handlingOf(tool.handling)),
      layout(
        "acts",
        ["handling_changed", "not_offered"].includes(tool.state)
          ? null
          : act(OPS.testSecurityTool, { on: tool.tool, args: () => ({ tool: tool.tool }) }),
        act(OPS.removeSecurityTool, { on: tool.tool, tone: "quiet", args: () => ({ tool: tool.tool }) }),
      ),
    ),
    end: tag(codeWord("file-tools", tool.state), {
      as: isOn(tool) ? "good" : tool.state === "untested" ? "plain" : "attention",
    }),
  });

// ---- adding one ----

const SETTING_WORDS: Readonly<Record<Exclude<SettingName, "region" | "handling">, Phrase>> = {
  host: "screen.security.setting-host",
  engines: "screen.security.setting-engines",
  service: "screen.security.setting-service",
  tls: "screen.security.setting-tls",
  tenant_id: "screen.security.setting-tenant",
  storage_account: "screen.security.setting-storage",
  container: "screen.security.setting-container",
  environment_id: "screen.security.setting-environment",
  account_id: "screen.security.setting-account",
  endpoint: "screen.security.setting-endpoint",
  dcr_id: "screen.security.setting-rule",
  stream: "screen.security.setting-stream",
  project: "screen.security.setting-project",
  location: "screen.security.setting-location",
  instance: "screen.security.setting-instance",
  log_type: "screen.security.setting-log-type",
  index: "screen.security.setting-index",
  path: "screen.security.setting-path",
};
const CREDENTIAL_WORDS: Readonly<Record<CredentialName, Phrase>> = {
  api_key: "screen.security.credential-api-key",
  api_secret: "screen.security.credential-api-secret",
  api_token: "screen.security.credential-api-token",
  client_id: "screen.security.credential-client",
  client_secret: "screen.security.credential-client-secret",
  hec_token: "screen.security.credential-hec",
  service_account_key: "screen.security.credential-service-account",
  token: "screen.security.credential-token",
};
/** What an administrator states of a tool that is no maker's of the catalog. */
const OWN_STATEMENT = {
  recipient: "screen.security.own-recipient",
  region: "screen.security.own-region",
  fileRetention: "screen.security.own-files",
  resultRetention: "screen.security.own-results",
} as const satisfies Readonly<Record<string, Phrase>>;
const SHARINGS = ["none", "maker-research", "third-parties", "public"] as const;

/** The calls a month that a tool may make where the administrator sets no other figure, and the most
 *  (`MONTHLY_BUDGET` of `intake/file-tools`). */
const BUDGET = { usual: 900, most: 100_000 } as const;
const isLog = ({ kinds }: Pick<ToolOffered, "kinds">): boolean => kinds.every((kind) => kind === "log");
/** Each tool's fields are its own, so that nothing typed for one, a key least of all, stands in another's. */
const fieldOf = (tool: OfferedToolId, name: string): string => `${tool}-${name}`;

const settingsOf = ({ offered, settings }: ToolOffered, region: string | null) =>
  settings.flatMap((setting) =>
    setting.name === "region" ||
    setting.name === "handling" ||
    (setting.onlyInRegion !== undefined && setting.onlyInRegion !== region)
      ? []
      : [{ ...setting, name: setting.name, field: fieldOf(offered, setting.name) }],
  );

/** The settings that are a server's address, with what each may not hold, how it is asked for, and what is said of one
 *  that holds more: a `host` is a name and a port, an `endpoint` a name alone (`fleet/file-scanner`). */
const ADDRESSES: Readonly<
  Partial<Record<SettingName, { readonly not: RegExp; readonly help: Phrase; readonly alone: Phrase }>>
> = {
  host: { not: /[/?#@]/, help: "screen.security.server-help", alone: "screen.security.server-alone" },
  endpoint: { not: /[/?#@:]/, help: "screen.security.server-name-help", alone: "screen.security.server-name-alone" },
};
/** What is copied from a server's own page begins with "https://" and may end in "/": neither is kept. */
const serverOf = (given: string): string =>
  given
    .trim()
    .replace(/^https:\/\//i, "")
    .replace(/\/$/, "");

/** What an administrator filled in, as the act takes it; or what is still missing that no refusal would say in time. */
function adding(tool: ToolOffered, { region, sharing }: ToolMemory, { typed, ticked }: Given) {
  const { offered, credentials, generic, seen } = tool;
  const of = (name: string): string => fieldOf(offered, name);
  if (tool.regions.length > 0 && region === null) return { missing: "screen.security.region-needed" as const };
  if (keepsDangerous(tool, sharing) && !ticked(of("keeping")).includes("yes"))
    return { missing: "screen.security.keeping-needed" as const };
  const asking = settingsOf(tool, region);
  for (const { name, field: at } of asking) {
    const address = ADDRESSES[name];
    if (address?.not.test(serverOf(typed(at)))) return { missing: address.alone };
  }
  const filled = asking
    .filter(({ name, field: at }) => name !== "host" && typed(at).trim() !== "")
    .map(({ name, shape, field: at }) => [
      name,
      shape === "list"
        ? typed(at)
            .split(/[,\n]/)
            .map((one) => one.trim())
            .filter((one) => one !== "")
        : ADDRESSES[name] !== undefined
          ? serverOf(typed(at))
          : typed(at).trim(),
    ]);
  const handling = Object.fromEntries(Object.keys(OWN_STATEMENT).map((name) => [name, typed(of(name)).trim()]));
  return {
    offered,
    region,
    host: serverOf(typed(of("host"))) || null,
    settings: {
      ...Object.fromEntries(filled),
      ...(generic && {
        handling: {
          ...handling,
          ownServers: ticked(of("own-servers")).includes("yes"),
          ...(sharing !== null && { sharing }),
        },
      }),
    },
    credentials: Object.fromEntries(credentials.map((name) => [name, typed(of(name))])),
    seen,
    keepingConfirmed: ticked(of("keeping")).includes("yes"),
    everyFile: ticked(of("every-file")).includes("yes"),
    monthlyBudget: isLog(tool) ? BUDGET.usual : Number(typed(of("budget"))),
  };
}
// canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
const keepsDangerous = ({ generic, handling }: ToolOffered, stated: string | null): boolean =>
  (generic ? stated : handling.sharing.value) === "maker-research";
const tick = (name: string, words: Phrase, label: Phrase, help?: Phrase): View =>
  field({
    name,
    label,
    ...(help !== undefined && { help }),
    takes: { any: [{ value: "yes", words: said(words) }] },
    choices: "plain",
  });

/** Adding the tool chosen: first how it handles what it is sent, then what it needs. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
function chosenTool({ memory, remember }: Security, tool: ToolOffered): View {
  const { sharing } = memory;
  const { offered, handling, sources, license, regions, credentials, generic } = tool;
  const of = (name: string): string => fieldOf(offered, name);
  const maker = "said" in handling.sharing ? handling.sharing.said : null;
  return layout(
    "box",
    strong(scannerWord(offered)),
    layout("small", ...tool.kinds.map((kind, index) => [index === 0 ? null : called("; "), scannerWord(kind)])),
    generic ? null : handlingOf(handling),
    maker === null
      ? null
      : layout("small", said("screen.security.maker-words"), space, written(maker.words), space, day(maker.readOn)),
    layout(
      "small",
      line(scannerWord(license), ...sources.map((source) => link(source, said("screen.security.source")))),
    ),
    form(
      ...(generic
        ? stating(of, isLog(tool) ? null : { stands: sharing ?? "", choose: (one) => remember({ sharing: one }) })
        : []),
      regions.length === 0
        ? null
        : field({
            name: of("region"),
            label: "screen.security.which-region",
            takes: { one: regions.map((value) => ({ value, words: called(value) })) },
            choices: "plain",
            atOnce: { stands: memory.region ?? "", choose: (region) => remember({ region }) },
          }),
      ...settingsOf(tool, memory.region).map(({ name, required, shape, fallback, field: at }) =>
        field({
          name: at,
          label: SETTING_WORDS[name],
          help: [
            required ? "screen.security.setting-required" : "screen.security.setting-optional",
            ...(shape === "list" ? (["screen.security.setting-list"] as const) : []),
            ...(ADDRESSES[name] === undefined ? [] : [ADDRESSES[name].help]),
            ...(fallback === undefined
              ? []
              : [
                  {
                    key: name === "host" ? "screen.security.setting-fallback-port" : "screen.security.setting-fallback",
                    values: { fallback },
                  } as const,
                ]),
          ],
          takes: shape === "list" ? "lines" : "line",
        }),
      ),
      ...credentials.map((name) =>
        field({
          name: of(name),
          label: CREDENTIAL_WORDS[name],
          help: "screen.security.credential-help",
          takes: "password",
        }),
      ),
      // canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
      tool.kinds.includes("scan") && (generic || handling.ownServers)
        ? tick(
            of("every-file"),
            "screen.security.every-file-yes",
            "screen.security.when-runs",
            "screen.security.every-file-help",
          )
        : layout("small", said(isLog(tool) ? "screen.security.log-runs" : "screen.security.when-asked-says")),
      isLog(tool)
        ? null
        : field({
            name: of("budget"),
            label: "screen.security.budget",
            help: ["screen.security.budget-help", "screen.security-tools.budget"],
            takes: "number",
            starts: String(BUDGET.usual),
          }),
      keepsDangerous(tool, sharing)
        ? tick(of("keeping"), "screen.security.keeping-yes", "screen.security.keeping")
        : null,
      layout(
        "acts",
        act(OPS.addSecurityTool, {
          tone: "primary",
          args: (given) => {
            const made = adding(tool, memory, given);
            if ("missing" in made || isLog(tool)) return made;
            const { monthlyBudget } = made;
            return Number.isInteger(monthlyBudget) && monthlyBudget >= 1 && monthlyBudget <= BUDGET.most
              ? made
              : { missing: "screen.security.budget-needed" };
          },
          then: () => remember({ adding: false, offered: null, region: null, sharing: null }),
        }),
      ),
    ),
  );
}
/** What the administrator says of a server of the team's own, which no maker states. How it shares files is not asked of a
 *  log tool (`null`); whether its keeping must be confirmed turns on it, so it is held as it is chosen. */
const stating = (of: (name: string) => string, sharing: FieldOptions["atOnce"] | null): readonly View[] => [
  layout("note", said("screen.security.own-says")),
  ...Object.entries(OWN_STATEMENT).map(([name, label]) => field({ name: of(name), label, takes: "line" })),
  tick(of("own-servers"), "screen.security.own-servers-yes", "screen.security.own-servers"),
  ...(sharing == null
    ? []
    : [
        field({
          name: of("sharing"),
          label: "screen.security.shares",
          takes: { one: SHARINGS.map((value) => ({ value, words: scannerWord(value) })) },
          choices: "plain" as const,
          atOnce: sharing,
        }),
      ]),
];

// canon:51abrn — A team chooses its file safety tools from a catalog; the built-in scanner is the default
const catalogOf = (view: Security, { offered, refused, heldBack, readOn }: Answer<"toolCatalog">): View => {
  const { memory, remember } = view;
  const chosen = offered.find((one) => one.offered === memory.offered);
  return together(
    offered.length === 0
      ? empty("screen.security.none-offered")
      : field({
          name: "offered",
          label: "screen.security.which-tool",
          takes: {
            one: offered.map((one) => ({
              value: one.offered,
              words: together(
                scannerWord(one.offered),
                called(" · "),
                ...one.kinds.map((kind, index) => [index === 0 ? null : called("; "), scannerWord(kind)]),
              ),
            })),
          },
          choices: "menu",
          atOnce: {
            stands: memory.offered ?? "",
            choose: (one) => remember({ offered: one, region: null, sharing: null }),
          },
        }),
    chosen === undefined ? null : chosenTool(view, chosen),
    // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
    fold(
      "refused",
      "screen.security.refused",
      together(
        list(refused.map(({ tool, why }) => [strong(scannerWord(tool)), called(" · "), scannerWord(why)])),
        heldBack.length === 0
          ? null
          : subsection(
              "screen.security.held-back",
              layout("note", said("screen.security.held-back-says")),
              list(heldBack.map(scannerWord)),
            ),
      ),
    ),
    layout("small", said("screen.security.read-on"), space, day(readOn), called(".")),
  );
};

// ---- the section ----

export const tools = (view: Security): View => {
  const { memory, readings, remember } = view;
  const [scanner, added] = [asked(readings.scanner), asked(readings.tools)];
  return section(
    "screen.security.tools",
    together(
      layout("note", said("screen.security.tools-says")),
      layout(
        "sheet",
        scanner.is === "read" ? builtIn(scanner.value.scanner) : null,
        added.is === "read" ? added.value.map(toolRow) : null,
      ),
      added.is === "read" ? null : state(added, () => null),
      layout(
        "acts",
        act(OPS.fetchSignatures, {
          label: "screen.security.fetch",
          args: () => ({}),
          then: () => remember({ asked: true }),
        }),
        memory.adding
          ? null
          : press({
              label: "screen.security.add",
              means: "screen.security.add-means",
              icon: "add",
              does: () => remember({ adding: true }),
            }),
      ),
      memory.asked ? done("screen.security.fetching", said("screen.security.fetching-says")) : null,
      memory.adding
        ? subsection(
            "screen.security.add",
            state(asked(readings.catalog), (catalog) => catalogOf(view, catalog)),
          )
        : null,
    ),
  );
};
