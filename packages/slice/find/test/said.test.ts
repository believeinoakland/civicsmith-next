// Runs in workerd what find says it looked for, and in what.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/said.cases.ts", import.meta.url));
