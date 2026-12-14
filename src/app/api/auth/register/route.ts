import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validators";
import { authService } from "@/services/auth.service";
import { setSessionCookie } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/errors";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      throw new ApiError(
        400,
        parsed.error.issues[0]?.message ?? "Données d'inscription invalides."
      );
    }

    const { user, token } = await authService.register(parsed.data);
    await setSessionCookie(token);

    return NextResponse.json(
      { message: "Inscription réussie.", user },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}