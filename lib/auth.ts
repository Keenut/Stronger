// La session : un cookie qui contient un jeton signé avec le numéro de l'utilisateur.
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { ApiError } from "./errors";

const COOKIE_NAME = "stronger_session";
const SEPT_JOURS = 60 * 60 * 24 * 7; // en secondes

// Le secret du fichier .env : sans lui, impossible de fabriquer un faux jeton
function getSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET manque dans le fichier .env");
  }
  return new TextEncoder().encode(process.env.JWT_SECRET);
}

// Connecte : fabrique le jeton et le met dans le cookie
export async function setSessionCookie(userId: number) {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true, // le code JavaScript des pages ne peut pas lire le cookie
    sameSite: "lax", // un autre site ne peut pas envoyer de formulaire à ta place
    // HTTPS obligatoire une fois en ligne. COOKIE_SECURE=false sert à la démo Docker, sans HTTPS.
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    maxAge: SEPT_JOURS,
  });
}

// Déconnecte : supprime le cookie
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// Donne le numéro de l'utilisateur connecté, ou une erreur 401
export async function requireAuth(): Promise<number> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const secret = getSecret();

  try {
    const { payload } = await jwtVerify(token ?? "", secret);
    return payload.userId as number;
  } catch {
    // Pas de cookie, jeton expiré ou jeton modifié
    throw new ApiError(401, "Veuillez vous connecter.");
  }
}
