import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/numbers-from.cases.ts", import.meta.url));
