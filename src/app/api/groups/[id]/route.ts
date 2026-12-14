import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { groupService } from "@/services/group.service";
import { ApiError, handleApiError } from "@/lib/errors";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;
    const groupId = Number(id);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      throw new ApiError(400, "Identifiant de groupe invalide.");
    }

    const details = await groupService.getGroupDetails(session.userId, groupId);
    return NextResponse.json(details, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}