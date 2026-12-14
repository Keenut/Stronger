import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { createGroupSchema } from "@/lib/validators";
import { groupService } from "@/services/group.service";
import { ApiError, handleApiError } from "@/lib/errors";

export async function GET() {
  try {
    const session = await requireAuth();
    const groups = await groupService.listGroups(session.userId);
    return NextResponse.json(groups, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const parsed = createGroupSchema.safeParse(body);

    if (!parsed.success) {
      throw new ApiError(
        400,
        parsed.error.issues[0]?.message ?? "Données de création de groupe invalides."
      );
    }

    const groupe = await groupService.createGroup(session.userId, parsed.data);
    return NextResponse.json(
      { message: "Groupe créé avec succès.", groupe },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}