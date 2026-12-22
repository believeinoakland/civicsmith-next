// The two upload parts beside the Worker's script, as the platform gives them to it, and the engine's JavaScript side,
// whose package ships declarations this module resolution does not find.

declare module "*.wasm" {
  const core: WebAssembly.Module;
  export default core;
}

declare module "*.traineddata" {
  const data: ArrayBuffer;
  export default data;
}

declare module "tesseract-wasm" {
  interface TextItem {
    readonly rect: { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
    readonly confidence: number;
    readonly text: string;
  }

  interface OCREngine {
    destroy(): void;
    loadModel(model: ArrayBuffer): void;
    loadImage(image: { readonly data: Uint8Array; readonly width: number; readonly height: number }): void;
    getTextBoxes(unit: "line" | "word"): readonly TextItem[];
    getOrientation(): { readonly rotation: number };
  }

  export function createOCREngine(options: {
    readonly instantiateWasm: (
      imports: WebAssembly.Imports,
      receive: (instance: WebAssembly.Instance, module: WebAssembly.Module) => void,
    ) => WebAssembly.Exports;
    readonly locateFile: (path: string) => string;
    readonly print: (message: string) => void;
    readonly printErr: (message: string) => void;
  }): Promise<OCREngine>;
}
