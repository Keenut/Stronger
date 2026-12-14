import { NextResponse } from "next/server";
import { disciplineRepository } from "@/repositories/discipline.repository";
import { handleApiError } from "@/lib/errors";

export async function GET() {
  try {
    const disciplines = await disciplineRepository.findAll();
    return NextResponse.json({ disciplines }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}