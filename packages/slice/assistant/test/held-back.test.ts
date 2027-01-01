import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/held-back.cases.ts", import.meta.url));
