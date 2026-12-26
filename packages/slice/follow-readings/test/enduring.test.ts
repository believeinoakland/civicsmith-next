import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/enduring.cases.ts", import.meta.url));
