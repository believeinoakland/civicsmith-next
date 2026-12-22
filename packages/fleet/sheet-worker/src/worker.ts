// The worker's entry: what the bundler starts from and the platform runs. The engine's wasm is a part of its own beside
// the script, compiled by the platform at upload. Nothing else in the package imports this file.

import engine from "./engine/sheet-engine.wasm";
import { type Environment, sheetWorker } from "./handler.ts";

const handler = sheetWorker({
  engine,
  now: () => Date.now(),
  random: () => Math.random(),
  turn: () => new Promise((resolve) => setTimeout(resolve, 0)),
});

export default { fetch: (request: Request, env: Environment): Promise<Response> => handler(request, env) };
