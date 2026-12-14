import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { performanceService } from "@/services/performance.service";
import { ApiError, handleApiError } from "@/lib/errors";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;
    const performanceId = Number(id);

    if (!Number.isInteger(performanceId) || performanceId <= 0) {
      throw new ApiError(400, "Identifiant de performance invalide.");
    }

    await performanceService.deletePerformance(session.userId, performanceId);
    return NextResponse.json(
      { message: "Performance supprimée." },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}