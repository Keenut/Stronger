import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { createPerformanceSchema } from "@/lib/validators";
import { performanceService } from "@/services/performance.service";
import { handleApiError } from "@/lib/errors";

// GET /api/performances : mes séances
export async function GET() {
  try {
    const userId = await requireAuth();
    const performances = await performanceService.listUserPerformances(userId);
    return NextResponse.json({ performances });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/performances : ajouter une séance
export async function POST(req: Request) {
  try {
    const userId = await requireAuth();
    const input = createPerformanceSchema.parse(await req.json());
    const performance = await performanceService.createPerformance(userId, input);
    return NextResponse.json({ performance }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
