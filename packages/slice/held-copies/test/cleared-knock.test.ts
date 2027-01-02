import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/cleared-knock.cases.ts", import.meta.url));
