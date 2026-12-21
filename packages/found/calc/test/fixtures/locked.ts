// Run under `--disallow-code-generation-from-strings`: loads the package, then forbids every module load, clock,
// randomness source and network call, and runs the battery. Prints its answers as JSON.
import { registerHooks } from "node:module";

const late: string[] = [];
let sealed = false;
registerHooks({
  resolve(spec, ctx, next) {
    if (sealed) late.push(spec);
    return next(spec, ctx);
  },
});
const c = await import("../../contract.ts");
const { battery } = await import("./battery.ts");
const { hashing } = await import("../support.ts");
sealed = true;
const forbid = (name: string) => () => {
  throw new Error(`the package read ${name}`);
};
const RealDate = Date;
// A date built from stated values is arithmetic; one built from nothing, or Date() or Date.now(), reads the clock.
(globalThis as any).Date = new Proxy(RealDate, {
  construct: (T, args) => (args.length ? new T(...(args as [])) : forbid("the clock (new Date())")()),
  apply: forbid("the clock (Date())"),
});
(globalThis as any).Date.now = forbid("the clock (Date.now)");
Math.random = forbid("Math.random");
performance.now = forbid("performance.now");
(globalThis as any).fetch = forbid("the network (fetch)");
crypto.getRandomValues = forbid("crypto.getRandomValues") as any;
let evalBlocked = false;
try {
  (0, eval)("1");
} catch {
  evalBlocked = true;
}
const answers = battery(c, hashing);
process.stdout.write(JSON.stringify({ answers, late, evalBlocked }));
