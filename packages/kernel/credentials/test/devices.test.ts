// Runs the cases of what a member is signed in on, and of who holds recovery codes, inside workerd, where they run.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/devices.cases.ts", import.meta.url));
