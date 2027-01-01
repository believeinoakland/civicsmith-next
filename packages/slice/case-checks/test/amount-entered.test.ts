import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/amount-entered.cases.ts", import.meta.url));
