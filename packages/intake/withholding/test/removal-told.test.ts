import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/removal-told.cases.ts", import.meta.url));
