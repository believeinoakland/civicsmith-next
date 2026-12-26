import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/gate.cases.ts", import.meta.url));
