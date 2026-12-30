import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/act-told.cases.ts", import.meta.url));
