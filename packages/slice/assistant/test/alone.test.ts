import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/alone.cases.ts", import.meta.url));
