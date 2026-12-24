import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/page-states.cases.ts", import.meta.url));
