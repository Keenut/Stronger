// Les calculs sur les performances. Aucun accès à la base ici : c'est facile à tester.
import type { OrdreTri } from "@prisma/client";

interface Mesure {
  valeur: number;
}

// La meilleure valeur de la liste. ASC : la plus petite gagne (un temps). DESC : la plus grande.
// À égalité, on garde la première de la liste.
export function trouverMeilleure<T extends Mesure>(mesures: T[], ordre: OrdreTri): T | null {
  let meilleure: T | null = null;
  for (const mesure of mesures) {
    if (
      meilleure === null ||
      (ordre === "ASC" && mesure.valeur < meilleure.valeur) ||
      (ordre === "DESC" && mesure.valeur > meilleure.valeur)
    ) {
      meilleure = mesure;
    }
  }
  return meilleure;
}

// De combien de % on s'est amélioré entre sa première séance et sa meilleure.
// Les mesures doivent aller de la plus ancienne à la plus récente.
// null : une seule séance (ou aucune), donc rien à comparer.
export function calculerProgression(mesures: Mesure[], ordre: OrdreTri): number | null {
  const meilleure = trouverMeilleure(mesures, ordre);
  if (meilleure === null || mesures.length < 2) return null;

  const premiere = mesures[0].valeur;
  // Math.abs : un temps qui baisse et une charge qui monte sont tous les deux un progrès
  return (Math.abs(meilleure.valeur - premiere) / premiere) * 100;
}
