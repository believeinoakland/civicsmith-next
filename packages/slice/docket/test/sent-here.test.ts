import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/sent-here.cases.ts", import.meta.url));
