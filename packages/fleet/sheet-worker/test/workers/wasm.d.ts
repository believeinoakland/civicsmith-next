// A `.wasm` file is imported as the module the platform compiled when the worker was uploaded.
declare module "*.wasm" {
  const compiled: WebAssembly.Module;
  export default compiled;
}
