import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/against.cases.ts", import.meta.url));
