import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/rule-not-shown.cases.ts", import.meta.url));
