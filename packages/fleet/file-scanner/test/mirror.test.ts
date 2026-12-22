import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/mirror.cases.ts", import.meta.url));
