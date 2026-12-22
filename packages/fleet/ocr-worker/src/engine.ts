// The engine over a frame. What `read-page.ts` asks of an engine is the interface here; `tesseract` is the one there
// is, given its compiled core and its language data, so that only `worker.ts` names the files they come from.

import { createOCREngine } from "tesseract-wasm";
import type { EngineFault, EngineIdentity } from "../contract.ts";
import { ENGINE } from "./identity.ts";

/** A page image as the engine takes it: four bytes a pixel, red, green, blue and an ignored alpha. */
export interface Frame {
  readonly rgba: Uint8Array;
  readonly width: number;
  readonly height: number;
}

/** A box the engine drew: its text, its rectangle `[left, top, right, bottom]` in pixels of the frame, and the
 *  confidence the engine computed for it. */
export interface EngineBox {
  readonly text: string;
  readonly rect: readonly [number, number, number, number];
  readonly confidence: number;
}

/** What the engine read of one frame: its lines, its confidence in each word, and how many degrees clockwise it found
 *  the frame turned from upright, null when it could not tell. */
export interface EngineReading {
  readonly lines: readonly EngineBox[];
  readonly words: readonly number[];
  readonly turned: number | null;
}

/** An engine: what it is, why it cannot be used if it cannot, and its reading of a frame, which throws when the
 *  engine fails. */
export interface OcrEngine {
  readonly identity: EngineIdentity;
  fault(): Promise<EngineFault | null>;
  read(frame: Frame): Promise<EngineReading>;
}

const hex = (bytes: ArrayBuffer): string =>
  Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");

/** Tesseract over the core and language data given. Workers compile no wasm at run time, so the core arrives already
 *  compiled and is instantiated through the hook the patched glue passes on; `locateFile` is given because without it
 *  the glue builds a URL from `import.meta.url`, which is not one in a Worker. */
export function tesseract(core: WebAssembly.Module, model: ArrayBuffer): OcrEngine {
  return {
    identity: ENGINE,
    async fault() {
      if (!(core instanceof WebAssembly.Module)) return "core-not-compiled";
      if (!(model instanceof ArrayBuffer)) return "model-not-measured";
      return hex(await crypto.subtle.digest("SHA-256", model)) === ENGINE.modelSha256 ? null : "model-not-measured";
    },
    async read({ rgba, width, height }) {
      const engine = await createOCREngine({
        instantiateWasm(imports, receive) {
          const instance = new WebAssembly.Instance(core, imports);
          receive(instance, core);
          return instance.exports;
        },
        locateFile: (path) => path,
      });
      try {
        engine.loadModel(model);
        engine.loadImage({ data: rgba, width, height });
        // Asked before the text is read, in the one session, so the image is loaded once. Its own confidence is always
        // 1, whatever it saw, so it is not carried; not being able to tell is an answer and not a failure.
        let turned: number | null = null;
        try {
          turned = engine.getOrientation().rotation;
        } catch {}
        // Lines, not words, are what a reading is given in: what recognises a document reads whole lines, and a line's
        // rectangle is what a reader is shown. The words are read from the same recognition, for their ratings, since
        // a line's own is the mean of its words' and one bad word would hide the good ones.
        const lines = engine.getTextBoxes("line").map(({ text, rect, confidence }) => ({
          text,
          rect: [rect.left, rect.top, rect.right, rect.bottom] as const,
          confidence,
        }));
        const words = engine
          .getTextBoxes("word")
          .filter((w) => w.text.trim() !== "")
          .map((w) => w.confidence);
        return { lines, words, turned };
      } finally {
        engine.destroy();
      }
    },
  };
}
