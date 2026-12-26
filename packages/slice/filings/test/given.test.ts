import { filingsSuite } from "./suite.ts";

filingsSuite(new URL("./workers/given.cases.ts", import.meta.url));
