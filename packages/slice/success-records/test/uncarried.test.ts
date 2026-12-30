import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/uncarried.cases.ts", import.meta.url));
