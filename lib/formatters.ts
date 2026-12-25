// Convertit les valeurs entre ce que tape l'utilisateur et ce que garde la base.
import { ApiError } from "./errors";

// "24:12" devient 1452 (secondes), "62,5" devient 62.5 (kg)
export function parsePerformanceValue(texte: string, unite: string): number {
  if (unite === "mm:ss") {
    // 1 à 3 chiffres, ":", puis des secondes entre 00 et 59
    if (!/^\d{1,3}:[0-5]\d$/.test(texte)) {
      throw new ApiError(400, "Temps invalide. Exemple : 22:30.");
    }
    const [minutes, secondes] = texte.split(":");
    const total = Number(minutes) * 60 + Number(secondes);
    if (total === 0) {
      throw new ApiError(400, "Le temps doit être supérieur à 00:00.");
    }
    return total;
  }

  const charge = Number(texte.replace(",", "."));
  if (!(charge > 0 && charge <= 1000)) {
    throw new ApiError(400, "Charge invalide. Exemple : 62,5 (1000 kg maximum).");
  }
  return charge;
}

// 1452 devient "24:12", 62.5 devient "62,5 kg"
export function formatPerformanceValue(valeur: number, unite: string): string {
  if (unite === "mm:ss") {
    const minutes = Math.floor(valeur / 60);
    const secondes = valeur % 60;
    return String(minutes).padStart(2, "0") + ":" + String(secondes).padStart(2, "0");
  }
  return String(valeur).replace(".", ",") + " kg";
}

// Un code d'invitation au hasard, par exemple "3F9-A07"
export function generateInvitationCode(): string {
  const hasard = crypto.randomUUID().toUpperCase();
  return hasard.slice(0, 3) + "-" + hasard.slice(3, 6);
}
