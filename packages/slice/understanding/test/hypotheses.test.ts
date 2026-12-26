import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/hypotheses.cases.ts", import.meta.url));
