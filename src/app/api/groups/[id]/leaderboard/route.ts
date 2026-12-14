import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { groupService } from "@/services/group.service";
import { ApiError, handleApiError } from "@/lib/errors";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;
    const groupId = Number(id);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      throw new ApiError(400, "Identifiant de groupe invalide.");
    }

    const { searchParams } = new URL(req.url);
    const disciplineParam = searchParams.get("discipline_id");

    let disciplineId: number | undefined;
    if (disciplineParam) {
      disciplineId = Number(disciplineParam);
      if (!Number.isInteger(disciplineId) || disciplineId <= 0) {
        throw new ApiError(400, "Paramètre discipline_id invalide.");
      }
    }

    const leaderboard = await groupService.getLeaderboard(
      session.userId,
      groupId,
      disciplineId
    );
    return NextResponse.json(leaderboard, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}