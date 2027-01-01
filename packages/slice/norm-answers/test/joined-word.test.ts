import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-word.cases.ts", import.meta.url));
