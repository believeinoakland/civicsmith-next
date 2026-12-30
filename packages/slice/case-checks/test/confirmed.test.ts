import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/confirmed.cases.ts", import.meta.url));
