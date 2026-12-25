import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validators";
import { authService } from "@/services/auth.service";
import { setSessionCookie } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";

// POST /api/auth/login : se connecter
export async function POST(req: Request) {
  try {
    const input = loginSchema.parse(await req.json());
    const user = await authService.login(input);
    await setSessionCookie(user.id);
    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
