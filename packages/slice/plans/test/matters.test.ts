import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/matters.cases.ts", import.meta.url));
