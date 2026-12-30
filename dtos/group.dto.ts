import { Discipline, Groupe, Membre_Groupe, Utilisateur } from "@prisma/client";

export interface GroupDTO {
  id: number;
  nom: string;
  visibilite: "PUBLIC" | "PRIVE";
  code_invitation: string | null;
  disciplines: { id: number; nom: string }[];
  est_createur: boolean; // la page montre ou cache les boutons d'administration
  est_membre: boolean;
}

// Le groupe avec la liste de ses membres, pour la page du groupe
export interface GroupDetailDTO extends GroupDTO {
  membres: { id: number; pseudo: string; est_createur: boolean; est_moi: boolean }[];
}

type GroupeComplet = Groupe & {
  disciplines: { discipline: Discipline }[];
  membres: (Membre_Groupe & { utilisateur: Utilisateur })[];
};

// userId : celui qui regarde le groupe
export function toGroupDTO(groupe: GroupeComplet, userId: number): GroupDTO {
  return {
    id: groupe.id,
    nom: groupe.nom,
    visibilite: groupe.visibilite,
    code_invitation: groupe.code_invitation,
    disciplines: groupe.disciplines.map((d) => ({ id: d.discipline.id, nom: d.discipline.nom })),
    est_createur: groupe.createur_id === userId,
    est_membre: groupe.membres.some((m) => m.utilisateur_id === userId),
  };
}

export function toGroupDetailDTO(groupe: GroupeComplet, userId: number): GroupDetailDTO {
  return {
    ...toGroupDTO(groupe, userId),
    // Seulement le pseudo : l'email des autres membres ne sort jamais du back
    membres: groupe.membres.map((m) => ({
      id: m.utilisateur_id,
      pseudo: m.utilisateur.pseudo,
      est_createur: m.utilisateur_id === groupe.createur_id,
      est_moi: m.utilisateur_id === userId,
    })),
  };
}

// Une ligne du classement
export interface LeaderboardEntryDTO {
  rang: number | null; // null : aucune performance, donc pas classé
  utilisateur_id: number;
  pseudo: string;
  est_moi: boolean;
  valeur_formatee: string; // "24:12", ou "+9,3 %" dans le classement par progression
  detail: string; // "26:40 → 24:12" dans le classement par progression, sinon vide
}
