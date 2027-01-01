import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/covers.cases.ts", import.meta.url));
