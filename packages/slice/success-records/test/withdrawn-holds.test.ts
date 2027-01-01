import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-holds.cases.ts", import.meta.url));
