import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";

export async function POST() {
  try {
    await clearSessionCookie();
    return NextResponse.json(
      { message: "Déconnexion réussie." },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}