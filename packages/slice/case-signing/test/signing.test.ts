import { standInSuite } from "./stand-in.ts";

await standInSuite(new URL("./workers/signing.cases.ts", import.meta.url));
