// The two kinds of response the server sends: JSON data and JSON errors.

/** A JSON response; every response the server sends is built here. */
export const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

/** An error response: `{ "error": "<message>" }`. */
export const fail = (status: number, error: string): Response =>
  json({ error }, status);
