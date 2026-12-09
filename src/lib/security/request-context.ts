import { randomUUID } from "crypto";
import { NextRequest } from "next/server";

type HeadersLike =
  | Headers
  | {
      get(name: string): string | null;
    };

function getHeader(headers: HeadersLike, name: string) {
  return headers.get(name) || headers.get(name.toLowerCase());
}

export function extractClientIp(headers: HeadersLike): string | null {
  const forwardedFor = getHeader(headers, "x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = getHeader(headers, "x-real-ip");
  return realIp?.trim() || null;
}

export function getOrCreateRequestId(headers: HeadersLike): string {
  return getHeader(headers, "x-request-id")?.trim() || randomUUID();
}

export function getRequestMeta(request: Request | NextRequest) {
  return {
    requestId: getOrCreateRequestId(request.headers),
    ipAddress: extractClientIp(request.headers),
    userAgent: request.headers.get("user-agent"),
    endpoint: new URL(request.url).pathname,
    method: request.method,
  };
}
