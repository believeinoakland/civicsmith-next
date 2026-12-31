// Runs the cases of what a leg says of a rule past a policy that another project keeps to itself, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/own-policy.cases.ts", import.meta.url));
