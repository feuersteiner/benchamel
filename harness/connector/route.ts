// Turns a request URL into the connector, collection and record it names. This is the
// path-traversal guard: every segment is decoded and checked before any file path is built from it.

/** `/<connector>/<collection>` when `id` is undefined, `/<connector>/<collection>/<id>` otherwise. */
export type Route = { connector: string; collection: string; id?: string };

/** A segment that can name a connector, collection or record without leaving its directory. */
export const isSafe = (segment: string): boolean =>
  /^[A-Za-z0-9._-]+$/.test(segment) && segment !== "." && segment !== "..";

/** The URL path's decoded segments, query string ignored; undefined if the URL or an encoding is malformed. */
const decodeSegments = (url: string): string[] | undefined => {
  try {
    const pathname = new URL(url).pathname;
    return pathname.slice(1).split("/").map(decodeURIComponent);
  } catch {
    return undefined;
  }
};

/** The route a request URL names; undefined if it is malformed, has an unsafe segment or has another depth. */
export const parseRoute = (url: string): Route | undefined => {
  const segments = decodeSegments(url);
  if (segments === undefined) return undefined;

  // Two or three segments: shallower or deeper paths are not routes.
  const [connector, collection, id, ...deeper] = segments;
  if (!connector || !collection || deeper.length > 0) return undefined;

  if (!segments.every(isSafe)) return undefined;
  return { connector, collection, id };
};
