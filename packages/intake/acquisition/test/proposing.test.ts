import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/proposing.cases.ts", import.meta.url));
