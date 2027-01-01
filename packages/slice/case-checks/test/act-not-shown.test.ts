import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/act-not-shown.cases.ts", import.meta.url));
