import { Visibilite } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const groupRepository = {
  findAllForUser(utilisateurId: number) {
    return prisma.groupe.findMany({
      where: {
        OR: [
          { membres: { some: { utilisateur_id: utilisateurId } } },
          { visibilite: Visibilite.PUBLIC },
        ],
      },
      include: {
        disciplines: { include: { discipline: true } },
        membres: { where: { utilisateur_id: utilisateurId } },
        _count: { select: { membres: true } },
      },
      orderBy: { date_creation: "desc" },
    });
  },

  findByIdWithDetails(id: number) {
    return prisma.groupe.findUnique({
      where: { id },
      include: {
        disciplines: { include: { discipline: true } },
        membres: {
          include: {
            utilisateur: {
              select: { id: true, pseudo: true },
            },
          },
          orderBy: { date_adhesion: "asc" },
        },
        _count: { select: { membres: true } },
      },
    });
  },

  findByInvitationCode(code: string) {
    return prisma.groupe.findUnique({
      where: { code_invitation: code },
    });
  },

  findMembership(utilisateurId: number, groupeId: number) {
    return prisma.membre_Groupe.findUnique({
      where: {
        utilisateur_id_groupe_id: {
          utilisateur_id: utilisateurId,
          groupe_id: groupeId,
        },
      },
    });
  },

  createGroup(data: {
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
        disciplines: {
          create: data.discipline_ids.map((discipline_id) => ({
            discipline_id,
          })),
        },
        membres: {
          create: [{ utilisateur_id: data.createur_id }],
        },
      },
      include: {
        disciplines: { include: { discipline: true } },
        _count: { select: { membres: true } },
      },
    });
  },

  addMember(utilisateurId: number, groupeId: number) {
    return prisma.membre_Groupe.create({
      data: {
        utilisateur_id: utilisateurId,
        groupe_id: groupeId,
      },
    });
  },

  findPerformancesForUsersAndDiscipline(userIds: number[], disciplineId: number) {
    return prisma.performance.findMany({
      where: {
        utilisateur_id: { in: userIds },
        discipline_id: disciplineId,
      },
      orderBy: [{ date_seance: "asc" }, { created_at: "asc" }],
    });
  },
};