import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/lasting.cases.ts", import.meta.url));
