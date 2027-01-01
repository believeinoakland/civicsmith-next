import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/list-not-shown.cases.ts", import.meta.url));
