import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/safe-view.cases.ts", import.meta.url));
