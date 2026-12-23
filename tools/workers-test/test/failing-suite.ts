// Run by failing.test.ts in a program of its own, since its tests fail.
import { workersSuite } from "../suite.ts";

workersSuite(new URL("./workers/failing.cases.ts", import.meta.url));
