// The identity of the engine build carried at `engine/sheet-engine.wasm`, as `engine/build.mjs` printed it. Apart from
// the engine itself, so that the contract can state it without importing the engine.

import type { EngineBuild } from "../contract.ts";

export const pinnedEngine: EngineBuild = Object.freeze({
  name: "ironcalc",
  version: "4deab8f6e6a858744f8966f67f70f4ed8d29c78d",
  wasmBytes: 1_866_957,
  wasmSha256: "6cb03bcc9e5cf23e189b45fd88373b44576ec297b76db1675a430ee1254ced3d",
});
