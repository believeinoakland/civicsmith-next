import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/rules-changed.cases.ts", import.meta.url));
