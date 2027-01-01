import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/copy-move-told.cases.ts", import.meta.url));
