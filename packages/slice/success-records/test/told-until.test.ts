import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/told-until.cases.ts", import.meta.url));
