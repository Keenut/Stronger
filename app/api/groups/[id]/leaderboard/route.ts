import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { idSchema } from "@/lib/validators";
import { groupService } from "@/services/group.service";
import { handleApiError } from "@/lib/errors";

// GET /api/groups/1/leaderboard?discipline_id=2 : le classement
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    const disciplineId = new URL(req.url).searchParams.get("discipline_id"); // après le "?"
    const classement = await groupService.getLeaderboard(
      userId,
      idSchema.parse(id),
      idSchema.parse(disciplineId)
    );
    return NextResponse.json({ classement });
  } catch (error) {
    return handleApiError(error);
  }
}
