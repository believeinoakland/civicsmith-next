import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/selection.cases.ts", import.meta.url));
