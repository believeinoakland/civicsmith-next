import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-told.cases.ts", import.meta.url));
