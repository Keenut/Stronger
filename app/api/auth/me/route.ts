import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { authService } from "@/services/auth.service";
import { handleApiError } from "@/lib/errors";

// GET /api/auth/me : qui est connecté ?
export async function GET() {
  try {
    const userId = await requireAuth();
    const user = await authService.getProfile(userId);
    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
