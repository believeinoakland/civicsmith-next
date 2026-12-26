import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/bar.cases.ts", import.meta.url));
