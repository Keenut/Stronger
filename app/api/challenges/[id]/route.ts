import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { idSchema } from "@/lib/validators";
import { challengeService } from "@/services/challenge.service";
import { handleApiError } from "@/lib/errors";

// GET /api/challenges/2 : le défi numéro 2 et son classement
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    const defi = await challengeService.getChallenge(userId, idSchema.parse(id));
    return NextResponse.json({ defi });
  } catch (error) {
    return handleApiError(error);
  }
}

// DELETE /api/challenges/2 : supprimer le défi numéro 2
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    await challengeService.deleteChallenge(userId, idSchema.parse(id));
    return NextResponse.json({ message: "Défi supprimé." });
  } catch (error) {
    return handleApiError(error);
  }
}
