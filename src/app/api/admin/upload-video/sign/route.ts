import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createVideoUploadTarget } from "@/lib/upload";

export async function POST() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const target = createVideoUploadTarget();
    return NextResponse.json(target);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Không thể khởi tạo phiên tải video lên.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
