import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/outcomes-over.cases.ts", import.meta.url));
