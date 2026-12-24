import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/arrivals.cases.ts", import.meta.url));
