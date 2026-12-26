import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/comparing.cases.ts", import.meta.url));
