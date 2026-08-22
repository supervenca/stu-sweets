//проверка JWT при handshake
import jwt from "jsonwebtoken";
import type { IncomingMessage } from "http";
import { parseCookie } from "cookie";
import type { JwtPayload } from "../utils/jwt.js";

function getTokenFromCookies(req: IncomingMessage): string | null {
  const rawCookie = req.headers.cookie;
  if (!rawCookie) return null;

  const cookies = parseCookie(rawCookie);
  return cookies.token || null;
}

// Browsers that block the cross-site auth cookie (Safari/iOS ITP) can't rely on
// req.headers.cookie during the WS handshake either, and the WebSocket API doesn't
// allow custom headers — so the admin panel passes the token as a query param instead.
function getTokenFromQuery(req: IncomingMessage): string | null {
  if (!req.url) return null;
  const url = new URL(req.url, "http://localhost");
  return url.searchParams.get("token") || null;
}

export function verifyAdminToken(req: IncomingMessage): JwtPayload | null {
  try {
    const token = getTokenFromCookies(req) || getTokenFromQuery(req);
    if (!token) return null;

    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as JwtPayload;

    if (payload.role !== "ADMIN" && payload.role !== "SUPER_ADMIN") {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}