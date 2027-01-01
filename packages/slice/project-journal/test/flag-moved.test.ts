import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/flag-moved.cases.ts", import.meta.url));
