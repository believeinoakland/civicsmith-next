import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/report.cases.ts", import.meta.url));
