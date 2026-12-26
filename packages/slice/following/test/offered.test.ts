import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/offered.cases.ts", import.meta.url));
