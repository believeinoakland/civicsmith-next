/** The engine's calls, as `build.mjs` renders them. Each factory call holds one engine instance of its own. */
export function makeGlue(): {
  /** Instantiates the engine's compiled module; called once, before any other call. */
  initSync(given: { module: WebAssembly.Module }): unknown;
  engine_commit(): string;
  inspect(bytes: Uint8Array, maxUnzipped: number, maxCells: number): string;
  Book: { load(bytes: Uint8Array): { evaluate(): string; free(): void } };
};
