import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/judged.cases.ts", import.meta.url));
