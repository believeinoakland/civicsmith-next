import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/unworded.cases.ts", import.meta.url));
