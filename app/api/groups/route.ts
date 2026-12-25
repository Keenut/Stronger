import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { createGroupSchema } from "@/lib/validators";
import { groupService } from "@/services/group.service";
import { handleApiError } from "@/lib/errors";

// GET /api/groups : mes groupes et les groupes publics
export async function GET() {
  try {
    const userId = await requireAuth();
    const groupes = await groupService.listGroups(userId);
    return NextResponse.json(groupes);
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/groups : créer un groupe
export async function POST(req: Request) {
  try {
    const userId = await requireAuth();
    const input = createGroupSchema.parse(await req.json());
    const groupe = await groupService.createGroup(userId, input);
    return NextResponse.json({ groupe }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
