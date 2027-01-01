import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/over-archive.cases.ts", import.meta.url));
