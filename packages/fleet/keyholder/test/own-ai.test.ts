import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/own-ai.cases.ts", import.meta.url));
