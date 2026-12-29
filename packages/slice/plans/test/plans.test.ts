import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/spine.cases.ts", import.meta.url));
