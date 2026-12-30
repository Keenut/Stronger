import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { idSchema, renameGroupSchema } from "@/lib/validators";
import { groupService } from "@/services/group.service";
import { handleApiError } from "@/lib/errors";

// GET /api/groups/1 : le groupe numéro 1
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    const groupe = await groupService.getGroup(userId, idSchema.parse(id));
    return NextResponse.json({ groupe });
  } catch (error) {
    return handleApiError(error);
  }
}

// PATCH /api/groups/1 : renommer le groupe (réservé à son créateur)
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    const { nom } = renameGroupSchema.parse(await req.json());
    const groupe = await groupService.renameGroup(userId, idSchema.parse(id), nom);
    return NextResponse.json({ groupe });
  } catch (error) {
    return handleApiError(error);
  }
}

// DELETE /api/groups/1 : supprimer le groupe (réservé à son créateur)
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    await groupService.deleteGroup(userId, idSchema.parse(id));
    return NextResponse.json({ message: "Groupe supprimé." });
  } catch (error) {
    return handleApiError(error);
  }
}
