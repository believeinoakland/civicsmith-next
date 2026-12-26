import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/changing.cases.ts", import.meta.url));
