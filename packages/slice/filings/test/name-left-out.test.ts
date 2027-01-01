import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/name-left-out.cases.ts", import.meta.url));
