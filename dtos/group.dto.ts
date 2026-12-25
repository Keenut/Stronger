import { Discipline, Groupe } from "@prisma/client";

export interface GroupDTO {
  id: number;
  nom: string;
  visibilite: "PUBLIC" | "PRIVE";
  code_invitation: string | null;
  disciplines: { id: number; nom: string }[];
}

export function toGroupDTO(
  groupe: Groupe & { disciplines: { discipline: Discipline }[] }
): GroupDTO {
  return {
    id: groupe.id,
    nom: groupe.nom,
    visibilite: groupe.visibilite,
    code_invitation: groupe.code_invitation,
    disciplines: groupe.disciplines.map((d) => ({ id: d.discipline.id, nom: d.discipline.nom })),
  };
}

// Une ligne du classement
export interface LeaderboardEntryDTO {
  rang: number | null; // null : aucune performance, donc pas classé
  utilisateur_id: number;
  pseudo: string;
  est_moi: boolean;
  valeur_formatee: string;
}
