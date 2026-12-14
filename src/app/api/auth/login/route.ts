import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validators";
import { authService } from "@/services/auth.service";
import { setSessionCookie } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/errors";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      throw new ApiError(
        400,
        parsed.error.issues[0]?.message ?? "Identifiants invalides."
      );
    }

    const { user, token } = await authService.login(parsed.data);
    await setSessionCookie(token);

    return NextResponse.json(
      { message: "Connexion réussie.", user },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}