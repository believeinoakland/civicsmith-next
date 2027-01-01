import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/rules-over.cases.ts", import.meta.url));
