import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/fenced.cases.ts", import.meta.url));
