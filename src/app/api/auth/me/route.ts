import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { authService } from "@/services/auth.service";
import { handleApiError } from "@/lib/errors";

export async function GET() {
  try {
    const session = await requireAuth();
    const user = await authService.getProfile(session.userId);
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}