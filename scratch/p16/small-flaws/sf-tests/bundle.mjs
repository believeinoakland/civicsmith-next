import { createRequire } from "node:module";
const require = createRequire("/home/user/sf-tests/tools/workers-test/suite.ts");
const { build } = require("esbuild");
for (const n of ["grade","use","views"]) await build({ entryPoints:[`/home/user/sf-tests/packages/intake/file-safety/test/workers/${n}.cases.ts`], bundle:true, format:"esm", platform:"neutral", target:"es2023", conditions:["workerd","worker","import"], external:["cloudflare:*","node:*","*.wasm"], nodePaths:["/home/user/sf-tests/packages/intake/file-safety/node_modules"], outfile:`${process.env.S}/${n}.js` });
