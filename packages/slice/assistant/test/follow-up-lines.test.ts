import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/follow-up-lines.cases.ts", import.meta.url));
