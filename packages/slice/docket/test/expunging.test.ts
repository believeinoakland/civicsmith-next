import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/expunging.cases.ts", import.meta.url));
