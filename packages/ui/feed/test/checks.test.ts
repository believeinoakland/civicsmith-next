import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/checks.cases.ts", import.meta.url));
