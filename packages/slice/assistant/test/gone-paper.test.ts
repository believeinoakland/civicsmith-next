import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/gone-paper.cases.ts", import.meta.url));
