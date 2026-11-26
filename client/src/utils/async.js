/** Promise-based sleep in seconds. */
export const wait = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));
