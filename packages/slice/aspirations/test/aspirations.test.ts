import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/aspirations.cases.ts", import.meta.url));
