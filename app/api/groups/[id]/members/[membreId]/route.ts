import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { idSchema } from "@/lib/validators";
import { groupService } from "@/services/group.service";
import { handleApiError } from "@/lib/errors";

type Contexte = { params: Promise<{ id: string; membreId: string }> };

// DELETE /api/groups/1/members/4 : retirer le membre 4 du groupe 1
// Si le membre 4 est moi, je quitte le groupe. Sinon, je l'exclus (réservé au créateur).
export async function DELETE(req: Request, { params }: Contexte) {
  try {
    const userId = await requireAuth();
    const { id, membreId } = await params;
    await groupService.removeMember(userId, idSchema.parse(id), idSchema.parse(membreId));
    return NextResponse.json({ message: "Membre retiré du groupe." });
  } catch (error) {
    return handleApiError(error);
  }
}
