import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/borne-out-told.cases.ts", import.meta.url));
