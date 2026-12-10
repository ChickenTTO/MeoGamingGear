import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  checkWritableRuntime,
  hashPassword,
  requireAdminApi,
  signAdminSession,
  verifyPassword,
} from "@/lib/auth";
import { getStore } from "@/lib/db";

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newUsername?: string;
      newPassword?: string;
    };

    const currentPassword = body.currentPassword ?? "";
    const newUsername = (body.newUsername || session.username).trim();
    const newPassword = body.newPassword ?? "";

    if (!currentPassword) {
      return NextResponse.json(
        { error: "Vui lòng nhập mật khẩu hiện tại." },
        { status: 400 }
      );
    }

    if (newUsername.length < 3) {
      return NextResponse.json(
        { error: "Tên đăng nhập phải có ít nhất 3 ký tự." },
        { status: 400 }
      );
    }

    if (newPassword && newPassword.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu mới phải có ít nhất 6 ký tự." },
        { status: 400 }
      );
    }

    const store = getStore();
    const admin =
      (await store.getAdminById(session.adminId)) ??
      (await store.getAdminByUsername(session.username));

    if (!admin) {
      return NextResponse.json(
        { error: "Không tìm thấy tài khoản quản trị." },
        { status: 404 }
      );
    }

    const matches = await verifyPassword(currentPassword, admin.passwordHash);
    if (!matches) {
      return NextResponse.json(
        { error: "Mật khẩu hiện tại không đúng." },
        { status: 400 }
      );
    }

    const nextHash = newPassword
      ? await hashPassword(newPassword)
      : admin.passwordHash;

    const updated = await store.updateAdminCredentials(
      admin.id,
      newUsername,
      nextHash
    );

    const token = await signAdminSession({
      adminId: updated.id,
      username: updated.username,
    });
    const res = NextResponse.json({
      ok: true,
      username: updated.username,
    });
    attachSessionCookie(res, token, request);
    return res;
  } catch (error) {
    console.error("[admin/auth/password] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật thông tin tài khoản." },
      { status: 500 }
    );
  }
}
