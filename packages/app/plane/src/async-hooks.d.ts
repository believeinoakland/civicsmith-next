// The one class of Node's that the program uses, which the Workers runtime has by `nodejs_compat`. Node's own types would
// bring every global of its with them, and another `setTimeout` than the runtime's.
declare module "node:async_hooks" {
  export class AsyncLocalStorage<T> {
    run<R>(held: T, work: () => R): R;
    getStore(): T | undefined;
  }
}
