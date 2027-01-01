import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/exchange.cases.ts", import.meta.url));
