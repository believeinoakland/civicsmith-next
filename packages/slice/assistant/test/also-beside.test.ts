import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/also-beside.cases.ts", import.meta.url));
