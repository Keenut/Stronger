import { Discipline, Visibilite } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// Pour chaque groupe lu, on demande aussi ses disciplines et ses membres.
const avecDetails = {
  disciplines: { include: { discipline: true }, orderBy: { discipline_id: "asc" } },
  membres: { include: { utilisateur: true } },
} as const;

export const groupRepository = {
  // Les groupes de l'utilisateur, et tous les groupes publics
  findAllForUser(utilisateur_id: number) {
    return prisma.groupe.findMany({
      where: {
        OR: [{ membres: { some: { utilisateur_id } } }, { visibilite: "PUBLIC" }],
      },
      include: avecDetails,
      orderBy: { id: "asc" },
    });
  },

  findById(id: number) {
    return prisma.groupe.findUnique({ where: { id }, include: avecDetails });
  },

  findByInvitationCode(code_invitation: string) {
    return prisma.groupe.findUnique({ where: { code_invitation }, include: avecDetails });
  },

  // Crée le groupe, ses disciplines et son premier membre en une seule fois
  create(data: {
    nom: string;
    visibilite: Visibilite;
    code_invitation: string | null;
    createur_id: number;
    discipline_ids: number[];
  }) {
    return prisma.groupe.create({
      data: {
        nom: data.nom,
        visibilite: data.visibilite,
        code_invitation: data.code_invitation,
        createur_id: data.createur_id,
        disciplines: { create: data.discipline_ids.map((discipline_id) => ({ discipline_id })) },
        membres: { create: [{ utilisateur_id: data.createur_id }] },
      },
      include: avecDetails,
    });
  },

  addMember(utilisateur_id: number, groupe_id: number) {
    return prisma.membre_Groupe.create({ data: { utilisateur_id, groupe_id } });
  },

  // Les performances des membres, de la meilleure à la moins bonne.
  // À égalité, la plus ancienne passe devant.
  findPerformances(userIds: number[], discipline: Discipline) {
    return prisma.performance.findMany({
      where: { utilisateur_id: { in: userIds }, discipline_id: discipline.id },
      include: { utilisateur: true },
      orderBy: [
        { valeur: discipline.ordre_tri === "ASC" ? "asc" : "desc" },
        { date_seance: "asc" },
      ],
    });
  },
};
