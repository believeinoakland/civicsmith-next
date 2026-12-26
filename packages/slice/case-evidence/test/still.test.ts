import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/still.cases.ts", import.meta.url));
