// Toutes les erreurs du back passent par ici.
import { NextResponse } from "next/server";
import { ZodError } from "zod";

// Une erreur prévue, avec son code HTTP. Exemple : throw new ApiError(404, "Groupe introuvable.")
export class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Transforme une erreur en réponse pour le navigateur.
export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.statusCode });
  }
  // Les données reçues ne respectent pas les règles de lib/validators.ts
  if (error instanceof ZodError) {
    return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
  }
  // Le texte reçu n'est pas du JSON
  if (error instanceof SyntaxError) {
    return NextResponse.json({ error: "Données illisibles." }, { status: 400 });
  }
  // Une erreur imprévue : le détail reste dans le terminal, pas dans le navigateur
  console.error(error);
  return NextResponse.json({ error: "Erreur du serveur." }, { status: 500 });
}
