import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { idSchema } from "@/lib/validators";
import { performanceService } from "@/services/performance.service";
import { handleApiError } from "@/lib/errors";

// GET /api/performances/stats?discipline_id=1 : mes statistiques dans une discipline
export async function GET(req: Request) {
  try {
    const userId = await requireAuth();
    const disciplineId = new URL(req.url).searchParams.get("discipline_id");
    const stats = await performanceService.getStats(userId, idSchema.parse(disciplineId));
    return NextResponse.json({ stats });
  } catch (error) {
    return handleApiError(error);
  }
}
