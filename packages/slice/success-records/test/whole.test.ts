import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/whole.cases.ts", import.meta.url));
