import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/begun.cases.ts", import.meta.url));
