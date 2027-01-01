import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/locked.cases.ts", import.meta.url));
