import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/cover-shared.cases.ts", import.meta.url));
