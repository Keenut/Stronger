import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { createPerformanceSchema } from "@/lib/validators";
import { performanceService } from "@/services/performance.service";
import { ApiError, handleApiError } from "@/lib/errors";

export async function GET(req: Request) {
  try {
    const session = await requireAuth();
    const { searchParams } = new URL(req.url);
    const disciplineParam = searchParams.get("discipline_id");

    let disciplineId: number | undefined;
    if (disciplineParam) {
      disciplineId = Number(disciplineParam);
      if (!Number.isInteger(disciplineId) || disciplineId <= 0) {
        throw new ApiError(400, "Paramètre discipline_id invalide.");
      }
    }

    const result = await performanceService.listUserPerformances(
      session.userId,
      disciplineId
    );
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const parsed = createPerformanceSchema.safeParse(body);

    if (!parsed.success) {
      throw new ApiError(
        400,
        parsed.error.issues[0]?.message ?? "Données de performance invalides."
      );
    }

    const performance = await performanceService.createPerformance(
      session.userId,
      parsed.data
    );
    return NextResponse.json(
      { message: "Performance enregistrée.", performance },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}