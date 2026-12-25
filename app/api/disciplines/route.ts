import { NextResponse } from "next/server";
import { disciplineRepository } from "@/repositories/discipline.repository";
import { handleApiError } from "@/lib/errors";

// GET /api/disciplines : la liste des disciplines
export async function GET() {
  try {
    const disciplines = await disciplineRepository.findAll();
    return NextResponse.json({ disciplines });
  } catch (error) {
    return handleApiError(error);
  }
}
