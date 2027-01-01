import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/harm-read-on.cases.ts", import.meta.url));
