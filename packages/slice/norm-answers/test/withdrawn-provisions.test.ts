import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-provisions.cases.ts", import.meta.url));
