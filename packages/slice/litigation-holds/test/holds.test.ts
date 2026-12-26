import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/holds.cases.ts", import.meta.url));
