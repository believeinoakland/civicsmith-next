import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/checked-too.cases.ts", import.meta.url));
