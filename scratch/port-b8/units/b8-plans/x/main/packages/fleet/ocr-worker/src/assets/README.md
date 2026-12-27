# The engine's bytes

`tesseract-core.wasm` is the SIMD core of the npm package `tesseract-wasm` 0.11.0 (BSD-2-Clause, over Tesseract, Apache-2.0), byte for byte. `eng.traineddata` is the English language data of `tesseract-ocr/tessdata_fast` (Apache-2.0), byte for byte.

The fidelity the Worker states was measured on exactly these bytes. `src/identity.ts` names their SHA-256 and `test/engine-bytes.test.ts` holds the files to it. Changing either file means measuring the engine again.
