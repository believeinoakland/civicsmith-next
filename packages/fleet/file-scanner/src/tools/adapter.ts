// What an adapter is: a tool's own way of doing each thing it is offered for. It sends what the call needs and nothing
// else, and answers what the tool said; what that makes of a file is the route's to state.

import type { CountsRecord, ListError, ListRefreshed, VerdictResult } from "../../contract.ts";
import type { Deps } from "../deps.ts";
import type { Cleared } from "./check.ts";
import type { FileToSend, Net } from "./net.ts";

/** One call to a tool. */
export interface Call {
  readonly deps: Deps;
  readonly tool: Cleared;
  readonly net: Net;
  /** Told the name of a copy the adapter wrote to the organization's own storage and could not delete. */
  readonly leftBehind: (copy: string) => void;
}

/** What one engine of the tool said of a file. */
export type EngineAnswer = Exclude<VerdictResult, { result: "not-scanned" }> & {
  /** The engine as the tool names it; left out when the tool is one engine. */
  readonly engine?: string;
  readonly engineVersion?: string | null;
  readonly definitionsAt?: string | null;
  readonly reference?: string | null;
  /** The digest the tool states for the file. */
  readonly digest?: string | null;
};

/** Confirms the tool's private mode by asking the tool; anything but a clear yes is no. */
export type ConfirmMode = (call: Call) => Promise<boolean>;

export interface ScanAdapter {
  readonly confirmMode?: ConfirmMode;
  scan(call: Call, file: FileToSend): Promise<readonly EngineAnswer[]>;
}

export interface SandboxAdapter {
  readonly confirmMode?: ConfirmMode;
  /** Hands the file over and answers the tool's reference for it. */
  submit(call: Call, file: FileToSend): Promise<string>;
  /** The engine's answer, or null while the tool is still running. */
  result(call: Call, reference: string): Promise<EngineAnswer | null>;
}

export interface RebuildAdapter {
  readonly confirmMode?: ConfirmMode;
  rebuild(call: Call, file: FileToSend): Promise<{ readonly response: Response; readonly removed: readonly string[] }>;
}

export interface ReputationAdapter {
  readonly privacy: "hash-prefix" | "own-cloudflare-account";
  look(
    call: Call,
    store: R2Bucket | null,
    address: string,
  ): Promise<{ readonly categories: readonly string[]; readonly risks: readonly string[] }>;
  /** For a tool that looks addresses up in a list of its own: fetches it. */
  readonly refresh?: (call: Call, store: R2Bucket) => Promise<ListRefreshed | (ListError & { readonly ok: false })>;
}

export interface LogAdapter {
  forward(call: Call, record: CountsRecord): Promise<void>;
}

/** A finding or a warning under the names given, or under `unnamed` when the tool gives none. */
export const named = (result: "found" | "suspicious", names: readonly string[], unnamed: string): EngineAnswer => ({
  result,
  findings: names.length > 0 ? names : [unnamed],
});

export const undecided = (said: string): EngineAnswer => ({
  result: "unknown",
  cause: { code: "tool-undecided", said },
});
