import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/published-shown.cases.ts", import.meta.url));
