import { filingsSuite } from "./suite.ts";

filingsSuite(new URL("./workers/expunging.cases.ts", import.meta.url));
