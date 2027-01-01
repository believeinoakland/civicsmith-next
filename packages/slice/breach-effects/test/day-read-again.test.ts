import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-read-again.cases.ts", import.meta.url));
