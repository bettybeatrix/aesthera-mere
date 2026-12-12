export function isSameClinicOrigin(request: Request) {
  const value = request.headers.get("origin");
  if (!value || request.headers.get("sec-fetch-site") === "cross-site") return false;
  try {
    const origin = new URL(value);
    const requestUrl = new URL(request.url);
    const host = request.headers.get("host") ?? requestUrl.host;
    const forwardedProtocol = request.headers.get("x-forwarded-proto");
    const protocol = forwardedProtocol === "http" || forwardedProtocol === "https"
      ? `${forwardedProtocol}:` : requestUrl.protocol;
    return origin.origin === value && origin.host === host && origin.protocol === protocol;
  } catch {
    return false;
  }
}
