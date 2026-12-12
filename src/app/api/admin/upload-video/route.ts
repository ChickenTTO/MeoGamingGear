import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { uploadVideoFile } from "@/lib/upload";

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Không nhận được tệp video tải lên." },
        { status: 400 }
      );
    }

    const result = await uploadVideoFile(file);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Upload video thất bại.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
