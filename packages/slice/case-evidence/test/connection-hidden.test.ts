import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/connection-hidden.cases.ts", import.meta.url));
