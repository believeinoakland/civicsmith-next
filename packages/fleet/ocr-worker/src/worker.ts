// The Worker's entry: the engine's two parts, uploaded beside the script, and the routes over them. Only the bundler
// reads this file; the contract imports nothing that leads to it.

import model from "./assets/eng.traineddata";
import core from "./assets/tesseract-core.wasm";
import { tesseract } from "./engine.ts";
import { member } from "./member.ts";

export default { fetch: member(tesseract(core, model)) };
