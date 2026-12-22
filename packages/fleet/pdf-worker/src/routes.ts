// The two requests the worker answers, named once for the client that sends them and the entry that answers them.

/** The method and path of each request. */
export const routes = {
  read: { method: "POST", path: "/read" },
  version: { method: "GET", path: "/version" },
} as const;
