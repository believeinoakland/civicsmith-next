// Runs, in workerd and by itself, the cases of a duty counted from, or met by, an event whose day no paper gives.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-unfound.cases.ts", import.meta.url));
