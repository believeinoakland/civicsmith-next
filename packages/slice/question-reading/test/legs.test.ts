import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/legs.cases.ts", import.meta.url));
