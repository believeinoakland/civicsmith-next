// What reaches outside the program, made of what the installation bound: the fleet's clients, the team's own hosts and
// the network that asks them, the redactor, the spreadsheet engine, and the report on each part.
import { agent } from "@civicsmith/fleet-agent";
import { aiTester } from "@civicsmith/fleet-ai-tester";
import { archiveWorker } from "@civicsmith/fleet-archive-worker";
import { browser } from "@civicsmith/fleet-browser";
import { fileScanner } from "@civicsmith/fleet-file-scanner";
import { keyholder } from "@civicsmith/fleet-keyholder";
import { ocrClient } from "@civicsmith/fleet-ocr-worker";
import { pdfWorker } from "@civicsmith/fleet-pdf-worker";
import { providerPrograms } from "@civicsmith/fleet-provider-programs";
import { type RecomputedCell, sheetWorkerClient } from "@civicsmith/fleet-sheet-worker";
import { redactFile } from "@civicsmith/found-redaction";
import type { Calibration } from "@civicsmith/intake-acquisition";
import type { FetchStart } from "@civicsmith/intake-fetch";
import type { Redactor } from "@civicsmith/intake-withholding";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { PartReport, PartsProbe } from "@civicsmith/kernel-instance";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { fileKey, type StoreName } from "@civicsmith/kernel-store";
import type { CheckerBuild } from "@civicsmith/slice-public-read";
import type { EngineCell, SheetEngine } from "@civicsmith/substrate-analysis";
import type { Installed, Release } from "../contract.ts";

export type Fleet = ReturnType<typeof fleetOf>;

/** The fleet's clients: the browser's, the scanner's and the assistant's worker's answer for themselves that a copy has
 *  none of them; each other is `null` then. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export function fleetOf(env: Installed) {
  const over = <B, C>(binding: B | undefined, client: (binding: B) => C): C | null =>
    binding === undefined ? null : client(binding);
  const holder = over(env.KEYHOLDER, keyholder);
  return {
    browser: browser(env.BROWSER),
    scanner: fileScanner(env.FILE_SCANNER),
    archives: over(env.ARCHIVE_WORKER, archiveWorker),
    pdf: over(env.PDF_WORKER, pdfWorker),
    ocr: over(env.OCR_WORKER, ocrClient),
    sheets: over(env.SHEET_WORKER, sheetWorkerClient),
    keyholder: holder,
    programs: over(env.KEYHOLDER, providerPrograms),
    agent: agent(env.AGENT),
    tester: over(env.AI_TESTER, (binding) => aiTester(binding, holder)),
  };
}

/** The hosts that are the team's own; `null` while the copy's own address is not known, which refuses every fetch. */
export function ownHosts(env: Installed, claimed: () => string | null): readonly string[] | null {
  if (env.ADDRESS === undefined || !URL.canParse(env.ADDRESS)) return null;
  const others = (env.OWN_HOSTS ?? "").split(",").map((host) => host.trim());
  return [new URL(env.ADDRESS).hostname, claimed() ?? "", ...others].filter((host) => host !== "");
}

/** The main program's own network. */
export const ownNetwork: FetchStart["ownNetwork"] = async ({ address, method, headers, body }, answerWithinMs) => {
  const stopped = new AbortController();
  const late = setTimeout(() => stopped.abort(), answerWithinMs);
  try {
    const answer = await fetch(address, {
      method,
      headers: headers.map(({ name, value }): [string, string] => [name, value]),
      body: body as BodyInit | null,
      redirect: "manual",
      signal: stopped.signal,
    });
    return {
      status: answer.status,
      headers: [...answer.headers].map(([name, value]) => ({ name, value })),
      body: answer.body as AsyncIterable<Uint8Array> | null,
    };
  } catch (error) {
    if (stopped.signal.aborted) return { unanswered: "no_answer" };
    const spent = error instanceof Error && /too many subrequests/iu.test(error.message);
    return { unanswered: spent ? "requests_spent" : "unreachable" };
  } finally {
    clearTimeout(late);
  }
};

/** What makes a redacted copy (`found/redaction`), as capture asks for one; `isPublic` says of a document whether anybody
 *  could get it. */
export const redactorOf =
  (isPublic: (document: Id<string>) => boolean): Redactor =>
  async (original, read, removals, stays) => {
    const source = {
      size: original.bytes,
      read: async (offset: number, length: number) => (await read(offset, length)) ?? new Uint8Array(),
    };
    const places = removals.map(({ place }) => place);
    // No word of a member's leaves somebody's home address or telephone number readable elsewhere in a document that wasn't
    // public. One that a public document prints may stay in sight, as the member says.
    // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
    // canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
    const isOpen = isPublic(original.document);
    const neverStand = isOpen
      ? []
      : removals.flatMap((one, at) => (/^(?:home_address|contact)$/.test(one.class) ? [at] : []));
    const made = await redactFile(source, places, { declaredType: original.mediaType, stays, neverStand });
    if (!made.ok) {
      const { ok, detail, place, shownAt, stands } = made;
      // Where words still stand in sight the member can cover them there too, and is told so.
      // canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
      const code = detail === "still_shown" && shownAt.length > 0 ? "still_shown" : made.code;
      return { ok, code, detail, place, shownAt: shownAt as unknown as readonly JsonValue[], stands };
    }
    const { bytes, mediaType, leftOut, unsought, stillShown, unread, followed } = made;
    const value = { bytes, mediaType, leftOut, unsought, stillShown, unread, followed };
    return {
      ok: true,
      value: value as typeof value & { stillShown: readonly JsonValue[]; unread: readonly JsonValue[] },
    };
  };

const cellOf = ({ sheet, cell, volatile, result, doubt }: RecomputedCell): EngineCell => {
  // An error nothing marks as this engine's own may be the one every spreadsheet program gives, so it is a value.
  const failed = result.kind === "error" && result.cause !== "undetermined";
  return {
    sheet,
    cell,
    volatile,
    value: result.kind === "error" ? (failed ? null : result.error) : result.value,
    kind: failed ? null : result.kind,
    cannotCompute: failed ? (result.cause as string as ForeignCode) : null,
    doubt: (doubt?.cause ?? null) as string | null as ForeignCode | null,
  };
};

/** The spreadsheet worker as analysis asks it, with its agreement as last measured, which `calibrated` reads for an
 *  engine and its version. */
export function sheetEngine(
  fleet: Fleet,
  name: StoreName,
  calibrated: (engine: string, version: string) => Calibration | null,
): SheetEngine | null {
  const { sheets } = fleet;
  if (sheets === null) return null;
  const agreementOf = (engine: string, version: string) => {
    const measured = calibrated(engine, version);
    const { cells, workbooks } = (measured?.scores ?? {}) as { readonly cells?: unknown; readonly workbooks?: unknown };
    return measured !== null && typeof cells === "string" && typeof workbooks === "string"
      ? { cells, workbooks, measuredOn: measured.at.slice(0, 10) }
      : null;
  };
  return {
    recompute: async (capture) => {
      const said = await sheets.recompute({ key: fileKey(name, "captured", capture), digest: capture });
      const engine =
        "engine" in said
          ? {
              name: said.engine.name,
              version: said.engine.version,
              agreement: agreementOf(said.engine.name, said.engine.version),
            }
          : null;
      return said.ok
        ? { engine, cells: { ok: true, value: said.cells.map(cellOf) } }
        : { engine, cells: { ok: false, code: said.code as string as ForeignCode } };
    },
  };
}

/** The checker's program, read by ranges from among the interface's files. */
export const checkerOf = (env: Installed, { checker, checkerAt }: Release): CheckerBuild => ({
  ...checker,
  read: async ({ offset, length }) => {
    const range = `bytes=${offset}-${offset + length - 1}`;
    const answer = await env.ASSETS?.fetch(new Request(`https://assets.local${checkerAt}`, { headers: { range } }));
    if (answer?.ok !== true) return null;
    const bytes = new Uint8Array(await answer.arrayBuffer());
    return answer.status === 206 ? bytes : bytes.subarray(offset, offset + length);
  },
});

/** Where the sealed pages go in the page by which a lawyer opens a file (the form of `found/lawyer-file`). */
const SEALED_HERE = "<!--sealed-->";
/** Reads that page from among the interface's files, which may be another release's. It throws where it isn't there, for
 *  which the platform may answer the first page in its place. */
// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
export const lawyersPageOf =
  (env: Pick<Installed, "ASSETS">, { lawyersPageAt }: Pick<Release, "lawyersPageAt">) =>
  async (): Promise<string> => {
    const answer = await env.ASSETS?.fetch(new Request(`https://assets.local${lawyersPageAt}`));
    const page = answer?.ok === true ? await answer.text() : "";
    if (page.split(SEALED_HERE).length !== 2)
      throw new Error("app/plane: the page for a lawyer is not among the interface's files");
    return page;
  };

/** A build as a file states it: one word. */
const BUILD = /^[\w.+/-]{1,100}$/u;

/** Asks every part which build answers, and whether its binding does, at the moment of the call. */
// canon:cwnwzn — An instance reports which build each part serves and whether its bindings are healthy
export function partsProbe(env: Installed, release: Release, fleet: Fleet): PartsProbe {
  type Said = Pick<PartReport, "build" | "binding">;
  const member = (name: string, bound: boolean, version: () => Promise<unknown>) => async (): Promise<PartReport[]> => {
    if (!bound) return [];
    const said = (await version()) as { readonly ok?: boolean; readonly build?: unknown; readonly version?: unknown };
    const build = [said?.build, said?.version].find((one) => typeof one === "string") ?? null;
    return [
      {
        part: "fleet_member",
        name,
        build: build as string | null,
        // A client says by a refusal, or by `null`, that the member did not answer.
        binding: (said ?? { ok: false }).ok === false ? "unhealthy" : "healthy",
      },
    ];
  };
  const held = async (bucket: unknown): Promise<Said> => {
    // Asked of a key nothing is kept under: that it answers at all is what is asked.
    await (bucket as { head(key: string): Promise<unknown> }).head("none");
    return { build: null, binding: "healthy" };
  };
  /** The build is what the files themselves state: they are put up beside the program, and may be another release's. */
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  const files = async (): Promise<Said> => {
    const answer = await env.ASSETS?.fetch(new Request(`https://assets.local${release.interfaceBuildAt}`));
    const stated = answer?.ok === true ? (await answer.text()).trim() : "";
    // Where a file is missing, the platform may answer a page in its place, which states no build.
    return BUILD.test(stated) ? { build: stated, binding: "healthy" } : { build: null, binding: "unhealthy" };
  };
  const parts: readonly (readonly [PartReport, () => Promise<Said | PartReport[]>])[] = [
    [{ part: "captured_files", build: null, binding: "unknown" }, () => held(env.CAPTURES)],
    [{ part: "published_files", build: null, binding: "unknown" }, () => held(env.PUBLISHED)],
    [{ part: "interface", build: null, binding: "unknown" }, files],
    [{ part: "front_page", build: null, binding: "unknown" }, files],
    ...(
      [
        ["browser", env.BROWSER, () => fleet.browser.version()],
        ["file-scanner", env.FILE_SCANNER, () => fleet.scanner.version()],
        ["archive-worker", env.ARCHIVE_WORKER, async () => fleet.archives?.version()],
        ["pdf-worker", env.PDF_WORKER, async () => fleet.pdf?.version()],
        ["ocr-worker", env.OCR_WORKER, async () => fleet.ocr?.version()],
        ["sheet-worker", env.SHEET_WORKER, async () => fleet.sheets?.version()],
        ["keyholder", env.KEYHOLDER, async () => fleet.keyholder?.version()],
        ["ai-tester", env.AI_TESTER, async () => fleet.tester?.version()],
        ["agent", env.AGENT, () => fleet.agent.version()],
      ] as const
    ).map(([name, binding, version]) => {
      const part: PartReport = { part: "fleet_member", name, build: null, binding: "unknown" };
      return [part, member(name, binding !== undefined, version)] as const;
    }),
  ];
  return async () => {
    const own = { build: release.build, binding: "healthy" } as const;
    const others = parts.map(async ([part, ask]) => {
      const said = await ask().catch(() => part);
      return Array.isArray(said) ? said : [{ ...part, ...said } as PartReport];
    });
    return [{ part: "main", ...own }, { part: "store", ...own }, ...(await Promise.all(others)).flat()];
  };
}
