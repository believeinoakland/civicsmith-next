// Runs the cases of what a policy that one project keeps to itself says of others, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/own-policy.cases.ts", import.meta.url));
