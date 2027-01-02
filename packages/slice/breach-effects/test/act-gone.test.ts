import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/act-gone.cases.ts", import.meta.url));
