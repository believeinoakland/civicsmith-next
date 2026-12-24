import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reading-pictures.cases.ts", import.meta.url));
