import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/readings.cases.ts", import.meta.url));
