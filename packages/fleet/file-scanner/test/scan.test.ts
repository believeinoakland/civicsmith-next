import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/scan.cases.ts", import.meta.url));
