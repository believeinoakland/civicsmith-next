import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/docket.cases.ts", import.meta.url));
