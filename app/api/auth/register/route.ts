import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validators";
import { authService } from "@/services/auth.service";
import { setSessionCookie } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";

// POST /api/auth/register : créer un compte
export async function POST(req: Request) {
  try {
    const input = registerSchema.parse(await req.json()); // 1. vérifier
    const user = await authService.register(input); //       2. demander au service
    await setSessionCookie(user.id);
    return NextResponse.json({ user }, { status: 201 }); //  3. répondre
  } catch (error) {
    return handleApiError(error);
  }
}
