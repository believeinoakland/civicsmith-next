/** The engine's calls, as `build.mjs` renders them. Each factory call holds one engine instance of its own, on the clock
 *  (milliseconds since 1970) and the randomness (0 up to 1) it is given. */
export function makeGlue(given: { now(): number; random(): number }): {
  /** Instantiates the engine's compiled module; called once, before any other call. */
  initSync(given: { module: WebAssembly.Module }): unknown;
  engine_commit(): string;
  inspect(bytes: Uint8Array, maxUnzipped: number, maxCells: number): string;
  Book: { load(bytes: Uint8Array): { evaluate(): string; free(): void } };
};
