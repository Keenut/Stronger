import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { idSchema } from "@/lib/validators";
import { performanceService } from "@/services/performance.service";
import { handleApiError } from "@/lib/errors";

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
