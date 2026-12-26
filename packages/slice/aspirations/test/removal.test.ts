import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/removal.cases.ts", import.meta.url));
