import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/marks.cases.ts", import.meta.url));
