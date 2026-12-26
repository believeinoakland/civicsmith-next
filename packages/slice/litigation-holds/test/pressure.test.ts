import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/pressure.cases.ts", import.meta.url));
