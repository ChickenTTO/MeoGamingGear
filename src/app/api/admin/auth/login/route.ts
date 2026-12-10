import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  signAdminSession,
  verifyPassword,
} from "@/lib/auth";
import { getStore, isDatabaseConfigured, isVercelReadOnlyRuntime } from "@/lib/db";
import { getDefaultAdminCredentials } from "@/lib/seed-data";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };

    const username = (body.username ?? "").trim();
    const password = body.password ?? "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu." },
        { status: 400 }
      );
    }

    // Fallback auth check if running on Vercel before DATABASE_URL is added
    if (!isDatabaseConfigured() && isVercelReadOnlyRuntime()) {
      const defaults = getDefaultAdminCredentials();
      if (
        username.toLowerCase() !== defaults.username.toLowerCase() ||
        password !== defaults.password
      ) {
        return NextResponse.json(
          { error: "Tên đăng nhập hoặc mật khẩu không đúng." },
          { status: 401 }
        );
      }
      const token = await signAdminSession({
        adminId: "default-admin",
        username: defaults.username,
      });
      const res = NextResponse.json({ ok: true, username: defaults.username });
      attachSessionCookie(res, token, request);
      return res;
    }

    const store = getStore();
    const admin = await store.getAdminByUsername(username);
    if (!admin) {
      return NextResponse.json(
        { error: "Tên đăng nhập hoặc mật khẩu không đúng." },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, admin.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Tên đăng nhập hoặc mật khẩu không đúng." },
        { status: 401 }
      );
    }

    const token = await signAdminSession({
      adminId: admin.id,
      username: admin.username,
    });
    const res = NextResponse.json({ ok: true, username: admin.username });
    attachSessionCookie(res, token, request);
    return res;
  } catch (error) {
    console.error("[admin/auth/login] error:", error);
    return NextResponse.json(
      { error: "Không thể đăng nhập lúc này. Vui lòng kiểm tra kết nối cơ sở dữ liệu." },
      { status: 500 }
    );
  }
}
