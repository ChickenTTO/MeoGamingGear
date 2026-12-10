import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured, isVercelReadOnlyRuntime } from "./db";

export const ADMIN_COOKIE_NAME = "meo_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days

export interface AdminSessionPayload {
  adminId: string;
  username: string;
}

function getJwtSecretKey(): Uint8Array {
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    "meo-gaming-gear-dev-session-secret-key-please-override-in-env";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function signAdminSession(
  payload: AdminSessionPayload
): Promise<string> {
  return new SignJWT({
    adminId: payload.adminId,
    username: payload.username,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getJwtSecretKey());
}

export async function verifyAdminSessionToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (
      typeof payload.adminId === "string" &&
      typeof payload.username === "string"
    ) {
      return {
        adminId: payload.adminId,
        username: payload.username,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminSessionToken(token);
}

export function isHttpsRequest(request?: NextRequest): boolean {
  if (!request) {
    return Boolean(process.env.VERCEL === "1" || process.env.VERCEL === "true");
  }
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim() === "https";
  }
  return request.nextUrl.protocol === "https:";
}

export function attachSessionCookie(
  res: NextResponse,
  token: string,
  request?: NextRequest
): void {
  res.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(
  res: NextResponse,
  request?: NextRequest
): void {
  res.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 0,
  });
}

export async function requireAdminApi(): Promise<
  | { session: AdminSessionPayload; errorResponse: null }
  | { session: null; errorResponse: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." },
        { status: 401 }
      ),
    };
  }
  return { session, errorResponse: null };
}

export function checkWritableRuntime(): NextResponse | null {
  if (!isDatabaseConfigured() && isVercelReadOnlyRuntime()) {
    return NextResponse.json(
      {
        error:
          "Chưa cấu hình DATABASE_URL (Neon PostgreSQL) trên Vercel nên chưa thể lưu thay đổi. Vui lòng thêm DATABASE_URL trong Vercel Settings -> Environment Variables.",
      },
      { status: 503 }
    );
  }
  return null;
}
