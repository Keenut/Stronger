import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { createPerformanceSchema, idSchema } from "@/lib/validators";
import { performanceService } from "@/services/performance.service";
import { handleApiError } from "@/lib/errors";

// GET /api/performances/5 : la séance numéro 5, pour préremplir le formulaire
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    const performance = await performanceService.getPerformance(userId, idSchema.parse(id));
    return NextResponse.json({ performance });
  } catch (error) {
    return handleApiError(error);
  }
}

// PUT /api/performances/5 : modifier la séance numéro 5
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    const input = createPerformanceSchema.parse(await req.json());
    const performance = await performanceService.updatePerformance(
      userId,
      idSchema.parse(id),
      input
    );
    return NextResponse.json({ performance });
  } catch (error) {
    return handleApiError(error);
  }
}

// DELETE /api/performances/5 : supprimer la séance numéro 5
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params; // le numéro écrit dans l'adresse
    await performanceService.deletePerformance(userId, idSchema.parse(id));
    return NextResponse.json({ message: "Performance supprimée." });
  } catch (error) {
    return handleApiError(error);
  }
}
