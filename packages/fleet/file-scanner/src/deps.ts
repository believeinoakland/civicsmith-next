// What the scanner's code is handed by the Worker that runs it: the file store, the containers, the network, the clock
// and randomness. The code under test is given others.

import type { ToolCatalog } from "../contract.ts";

/** A request to a container: its path, and a body streamed to it. */
export type ContainerFetch = (
  path: string,
  init?: { readonly method: string; readonly body?: ReadableStream<Uint8Array> },
) => Promise<Response>;

/** A socket as the platform's `connect` gives it. */
export interface Wire {
  readonly readable: ReadableStream<Uint8Array>;
  readonly writable: WritableStream<Uint8Array>;
  close(): Promise<void>;
}

export type Connect = (
  address: { readonly hostname: string; readonly port: number },
  options: { readonly secureTransport?: "on" },
) => Wire | Promise<Wire>;

/** The private connection to the organization's own network, when the instance has one. */
export interface Tunnel {
  fetch(request: Request): Promise<Response>;
  readonly connect?: Connect;
}

export interface Deps {
  /** The outside tools offered, refused and held back. */
  readonly catalog: ToolCatalog;
  readonly store: R2Bucket | null;
  /** The container that scans and checks signatures. */
  readonly scanner: ContainerFetch;
  /** The container that runs ClamAV's updater, the one with internet access. */
  readonly updater: ContainerFetch;
  readonly renderer: ContainerFetch;
  readonly fetch: (request: Request) => Promise<Response>;
  readonly connect: Connect;
  readonly tunnel: Tunnel | null;
  readonly now: () => number;
  readonly wait: (ms: number) => Promise<void>;
  /** Resolves once `ms` have passed: the limit put on work that may never end, raced against it. */
  readonly limit: (ms: number) => Promise<void>;
  /** A new random id, as a UUID. */
  readonly id: () => string;
  /** The build as installed. */
  readonly build: string | null;
  /** Keeps the invocation alive for work that outlasts its answer. */
  readonly later: (work: Promise<unknown>) => void;
}
