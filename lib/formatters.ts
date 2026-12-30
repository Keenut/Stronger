// Convertit les valeurs entre ce que tape l'utilisateur et ce que garde la base.
import { ApiError } from "./errors";

// Ce qui se compte un par un : pas de virgule possible
const UNITES_ENTIERES = ["reps", "sets", "buts", "points", "coups"];

// "24:12" devient 1452 (secondes), "62,5" devient 62.5 (kg, km, m...)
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

  const nombre = Number(texte.replace(",", "."));
  if (!(nombre > 0 && nombre <= 1000)) {
    throw new ApiError(400, "Résultat invalide. Il faut un nombre supérieur à 0 (1000 maximum).");
  }
  if (UNITES_ENTIERES.includes(unite) && !Number.isInteger(nombre)) {
    throw new ApiError(400, "Il faut un nombre entier. Exemple : 12.");
  }
  // Une décimale pour une charge (62,5 kg), deux pour une distance (6,45 m)
  const decimales = unite === "kg" ? 1 : 2;
  if (Number(nombre.toFixed(decimales)) !== nombre) {
    throw new ApiError(400, "Trop de chiffres après la virgule (" + decimales + " maximum).");
  }
  return nombre;
}

// 1452 redevient "24:12", 62.5 redevient "62,5" : ce qu'il faut remettre dans le formulaire
export function formatSaisie(valeur: number, unite: string): string {
  return unite === "mm:ss" ? formatPerformanceValue(valeur, unite) : String(valeur).replace(".", ",");
}

// 9.25 devient "+9,3 %"
export function formatProgression(progression: number): string {
  const arrondi = Math.round(progression * 10) / 10;
  return (arrondi > 0 ? "+" : "") + String(arrondi).replace(".", ",") + " %";
}

// 1452 devient "24:12", 62.5 devient "62,5 kg", 1 devient "1 set"
export function formatPerformanceValue(valeur: number, unite: string): string {
  if (unite === "mm:ss") {
    const minutes = Math.floor(valeur / 60);
    const secondes = valeur % 60;
    return String(minutes).padStart(2, "0") + ":" + String(secondes).padStart(2, "0");
  }
  if (valeur === 1) {
    return "1 " + unite.replace(/s$/, ""); // pas de "s" au singulier
  }
  return String(valeur).replace(".", ",") + " " + unite;
}

// Un code d'invitation au hasard, par exemple "3F9-A07"
export function generateInvitationCode(): string {
  const hasard = crypto.randomUUID().toUpperCase();
  return hasard.slice(0, 3) + "-" + hasard.slice(3, 6);
}
