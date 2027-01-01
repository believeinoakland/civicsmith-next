import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/cure-beside.cases.ts", import.meta.url));
