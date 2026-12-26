import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/kept.cases.ts", import.meta.url));
