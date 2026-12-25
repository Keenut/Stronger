import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";

// POST /api/auth/logout : se déconnecter
export async function POST() {
  try {
    await clearSessionCookie();
    return NextResponse.json({ message: "Déconnexion réussie." });
  } catch (error) {
    return handleApiError(error);
  }
}
