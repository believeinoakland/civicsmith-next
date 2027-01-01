import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/held.cases.ts", import.meta.url));
