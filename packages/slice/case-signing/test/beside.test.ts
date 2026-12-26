import { standInSuite } from "./stand-in.ts";

await standInSuite(new URL("./workers/beside.cases.ts", import.meta.url));
