// Runs the case of what a determination rests on past a policy that another project keeps to itself, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/own-policy.cases.ts", import.meta.url));
