const liveEditorOrigin = "https://aesthera-mere.vercel.app";

/** Limit unauthenticated editing to the requested production domain and local dev. */
export function isAdminEditorRequest(request: Request, environment = process.env.NODE_ENV) {
  const url = new URL(request.url);
  const localDevelopment = environment === "development" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1");
  const liveProduction = environment === "production" && url.origin === liveEditorOrigin;
  return (localDevelopment || liveProduction) && request.headers.get("origin") === url.origin;
}
