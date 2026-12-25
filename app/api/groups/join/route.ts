import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { joinGroupSchema } from "@/lib/validators";
import { groupService } from "@/services/group.service";
import { handleApiError } from "@/lib/errors";

// POST /api/groups/join : rejoindre un groupe
export async function POST(req: Request) {
  try {
    const userId = await requireAuth();
    const input = joinGroupSchema.parse(await req.json());
    const groupe = await groupService.joinGroup(userId, input);
    return NextResponse.json({ groupe });
  } catch (error) {
    return handleApiError(error);
  }
}
