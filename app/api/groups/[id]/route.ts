import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { idSchema } from "@/lib/validators";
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
