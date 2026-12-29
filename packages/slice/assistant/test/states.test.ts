import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/states.cases.ts", import.meta.url));
