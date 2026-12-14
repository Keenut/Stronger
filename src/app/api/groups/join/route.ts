import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { joinGroupSchema } from "@/lib/validators";
import { groupService } from "@/services/group.service";
import { ApiError, handleApiError } from "@/lib/errors";

export async function POST(req: Request) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const parsed = joinGroupSchema.safeParse(body);

    if (!parsed.success) {
      throw new ApiError(
        400,
        parsed.error.issues[0]?.message ?? "Données d'adhésion invalides."
      );
    }

    const joined = await groupService.joinGroup(session.userId, parsed.data);
    return NextResponse.json(
      { message: `Vous avez rejoint le groupe « ${joined.nom} ».`, groupe: joined },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}