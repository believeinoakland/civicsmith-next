import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/cut-reply.cases.ts", import.meta.url));
