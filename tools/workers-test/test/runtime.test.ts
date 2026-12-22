// Runs the runtime's own cases inside workerd.

import { workersSuite } from "../suite.ts";

workersSuite(new URL("./workers/runtime.cases.ts", import.meta.url), { data: [".bin"] });
