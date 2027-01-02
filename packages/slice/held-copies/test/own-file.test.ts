import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/own-file.cases.ts", import.meta.url));
