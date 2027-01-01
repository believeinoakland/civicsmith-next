import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/move-untold.cases.ts", import.meta.url));
