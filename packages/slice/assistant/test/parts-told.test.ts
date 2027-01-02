import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/parts-told.cases.ts", import.meta.url));
