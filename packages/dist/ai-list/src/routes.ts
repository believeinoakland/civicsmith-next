// What the service and those who call it agree on.
export const AI_LIST_ROUTES = Object.freeze({
  list: "/ai/list",
  results: "/ai/results",
  counts: "/ai/counts",
  challenge: "/ai/challenge",
  acts: "/ai/acts/",
} as const);

export const SEALED_MAX = 16 * 1024 * 1024;
