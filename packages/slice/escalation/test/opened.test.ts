import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/opened.cases.ts", import.meta.url));
