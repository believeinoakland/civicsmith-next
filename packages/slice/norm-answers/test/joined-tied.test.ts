import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-tied.cases.ts", import.meta.url));
