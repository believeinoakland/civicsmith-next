// Runs in workerd, by themselves, the cases of what a case goes by once an event was withdrawn as recorded by mistake.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn.cases.ts", import.meta.url));
