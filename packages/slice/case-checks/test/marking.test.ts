import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/marking.cases.ts", import.meta.url));
