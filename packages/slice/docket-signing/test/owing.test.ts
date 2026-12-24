import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/owing.cases.ts", import.meta.url));
