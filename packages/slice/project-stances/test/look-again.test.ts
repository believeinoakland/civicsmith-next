import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/look-again.cases.ts", import.meta.url));
