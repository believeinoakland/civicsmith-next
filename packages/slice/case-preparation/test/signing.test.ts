import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/signing.cases.ts", import.meta.url));
