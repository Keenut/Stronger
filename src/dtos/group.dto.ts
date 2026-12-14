import { Discipline, Groupe } from "@prisma/client";

export interface GroupSummaryDTO {
  id: number;
  nom: string;
  visibilite: "PUBLIC" | "PRIVE";
  code_invitation: string | null;
  nb_membres: number;
  est_membre: boolean;
  est_createur: boolean;
  disciplines: {
    id: number;
    nom: string;
    unite_mesure: string;
    ordre_tri: "ASC" | "DESC";
  }[];
  date_creation: string;
}

export interface LeaderboardEntryDTO {
  rang: number | null;
  utilisateur_id: number;
  pseudo: string;
  est_moi: boolean;
  meilleure_valeur: number | null;
  valeur_formatee: string;
  date_seance: string | null;
}

export function toGroupSummaryDTO(
  groupe: Groupe & {
    disciplines: { discipline: Discipline }[];
    _count: { membres: number };
  },
  options: { isMember: boolean; currentUserId: number }
): GroupSummaryDTO {
  return {
    id: groupe.id,
    nom: groupe.nom,
    visibilite: groupe.visibilite,
    // Davet kodunu yalnızca grubun üyelerine göster
    code_invitation: options.isMember ? groupe.code_invitation : null,
    nb_membres: groupe._count.membres,
    est_membre: options.isMember,
    est_createur: groupe.createur_id === options.currentUserId,
    disciplines: groupe.disciplines.map((gd) => ({
      id: gd.discipline.id,
      nom: gd.discipline.nom,
      unite_mesure: gd.discipline.unite_mesure,
      ordre_tri: gd.discipline.ordre_tri,
    })),
    date_creation: groupe.date_creation.toISOString(),
  };
}