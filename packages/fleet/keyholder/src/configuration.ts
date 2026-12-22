// What an installation sets for the keyholder, read by the keyholder itself and by the programs that bundle and install
// it.

import type { WorkerConfiguration } from "../contract.ts";

export const workerConfiguration = Object.freeze({
  entrypoint: "MainProgram",
  connections: "CONNECTIONS",
  connectionClass: "Connection",
  sealingKey: "SEALING_KEY",
  clientSecrets: "CLIENT_SECRETS",
  address: "ADDRESS",
  returnTo: "RETURN_TO",
  returnPath: "/return/",
  registrations: "REGISTRATIONS",
  version: "VERSION",
  invocationLogs: false,
}) satisfies WorkerConfiguration;
