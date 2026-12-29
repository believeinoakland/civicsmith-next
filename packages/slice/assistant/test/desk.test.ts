import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/desk.cases.ts", import.meta.url));
