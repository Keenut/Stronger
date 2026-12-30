import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { createChallengeSchema, idSchema } from "@/lib/validators";
import { challengeService } from "@/services/challenge.service";
import { handleApiError } from "@/lib/errors";

// GET /api/groups/1/challenges : les défis du groupe
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    const defis = await challengeService.listChallenges(userId, idSchema.parse(id));
    return NextResponse.json({ defis });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/groups/1/challenges : lancer un défi dans le groupe
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    const input = createChallengeSchema.parse(await req.json());
    const defi = await challengeService.createChallenge(userId, idSchema.parse(id), input);
    return NextResponse.json({ defi }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
