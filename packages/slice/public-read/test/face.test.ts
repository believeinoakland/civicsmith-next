// Runs the cases of the team's public face and its keys inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/face.cases.ts", import.meta.url));
