import { Defi, Discipline } from "@prisma/client";
import { aujourdhui, formatDate } from "@/lib/dates";
import type { LeaderboardEntryDTO } from "./group.dto";

export interface ChallengeDTO {
  id: number;
  groupe_id: number;
  nom: string;
  discipline: string;
  date_debut: string; // "2026-12-01"
  date_fin: string;
  statut: "À venir" | "En cours" | "Terminé";
}

// Le défi avec son classement, pour la page du défi
export interface ChallengeDetailDTO extends ChallengeDTO {
  peut_supprimer: boolean;
  classement: LeaderboardEntryDTO[];
}

export function toChallengeDTO(defi: Defi & { discipline: Discipline }): ChallengeDTO {
  const date_debut = formatDate(defi.date_debut);
  const date_fin = formatDate(defi.date_fin);

  // Le statut n'est pas dans la base : il se déduit des dates, donc il est toujours à jour.
  let statut: ChallengeDTO["statut"] = "En cours";
  if (aujourdhui() < date_debut) statut = "À venir";
  if (aujourdhui() > date_fin) statut = "Terminé";

  return {
    id: defi.id,
    groupe_id: defi.groupe_id,
    nom: defi.nom,
    discipline: defi.discipline.nom,
    date_debut,
    date_fin,
    statut,
  };
}
