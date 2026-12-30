import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { idSchema, leaderboardTypeSchema } from "@/lib/validators";
import { groupService } from "@/services/group.service";
import { handleApiError } from "@/lib/errors";

// GET /api/groups/1/leaderboard?discipline_id=2 : le classement par meilleure performance
// GET /api/groups/1/leaderboard?discipline_id=2&type=progression : le classement par progression
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    const options = new URL(req.url).searchParams; // ce qui est après le "?"
    const classement = await groupService.getLeaderboard(
      userId,
      idSchema.parse(id),
      idSchema.parse(options.get("discipline_id")),
      leaderboardTypeSchema.parse(options.get("type") ?? undefined)
    );
    return NextResponse.json({ classement });
  } catch (error) {
    return handleApiError(error);
  }
}
