import crypto from "crypto";
import { ApiError } from "./errors";

/**
 * Koşu süresini ("mm:ss" string veya saniye cinsinden number) saniyeye çevirir.
 */
export function parsePerformanceValue(
  rawValue: number | string,
  uniteMesure: string
): number {
  if (uniteMesure === "mm:ss") {
    if (typeof rawValue === "number") {
      if (!Number.isFinite(rawValue) || rawValue <= 0) {
        throw new ApiError(400, "Le temps doit être supérieur à 0 seconde.");
      }
      return Math.round(rawValue);
    }

    const trimmed = rawValue.trim();
    const match = /^(\d{1,3}):([0-5]\d)$/.exec(trimmed);
    if (!match) {
      throw new ApiError(
        400,
        "Format de temps invalide. Utilisez le format mm:ss (ex: 24:12)."
      );
    }

    const minutes = Number(match[1]);
    const seconds = Number(match[2]);
    const totalSeconds = minutes * 60 + seconds;
    if (totalSeconds <= 0) {
      throw new ApiError(400, "Le temps doit être supérieur à 00:00.");
    }
    return totalSeconds;
  }

  // Ağırlık (kg)
  const num = typeof rawValue === "string" ? Number(rawValue.replace(",", ".")) : rawValue;
  if (!Number.isFinite(num) || num <= 0 || num > 1000) {
    throw new ApiError(
      400,
      "La charge doit être un nombre valide compris entre 0.1 et 1000 kg."
    );
  }
  return Math.round(num * 100) / 100;
}

/**
 * Veritabanındaki sayısal değeri kullanıcıya gösterilecek metne çevirir.
 */
export function formatPerformanceValue(
  valeur: number,
  uniteMesure: string
): string {
  if (uniteMesure === "mm:ss") {
    const totalSeconds = Math.round(valeur);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${valeur} kg`;
}

/**
 * Özel gruplar için XXX-XXX formatında rastgele davet kodu üretir (örn. M4T-81B).
 */
export function generateInvitationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = (len: number) =>
    Array.from({ length: len }, () => chars[crypto.randomInt(0, chars.length)]).join("");
  return `${part(3)}-${part(3)}`;
}