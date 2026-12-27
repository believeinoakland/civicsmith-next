import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/figures.cases.ts", import.meta.url));
