import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/register-list.cases.ts", import.meta.url));
