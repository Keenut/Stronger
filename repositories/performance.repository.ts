import { prisma } from "@/lib/prisma";

export const performanceRepository = {
  // Les séances d'un utilisateur, de la plus récente à la plus ancienne
  findByUser(utilisateur_id: number) {
    return prisma.performance.findMany({
      where: { utilisateur_id },
      include: { discipline: true }, // ajoute la discipline de chaque séance
      orderBy: [{ date_seance: "desc" }, { created_at: "desc" }],
    });
  },

  // Les séances dans une discipline, de la plus ancienne à la plus récente.
  // userIds : une seule personne pour ses statistiques, tous les membres pour un classement.
  findByDiscipline(userIds: number[], discipline_id: number) {
    return prisma.performance.findMany({
      where: { utilisateur_id: { in: userIds }, discipline_id },
      orderBy: [{ date_seance: "asc" }, { created_at: "asc" }],
    });
  },

  findById(id: number) {
    return prisma.performance.findUnique({ where: { id }, include: { discipline: true } });
  },

  create(data: {
    utilisateur_id: number;
    discipline_id: number;
    valeur: number;
    date_seance: Date;
  }) {
    return prisma.performance.create({ data, include: { discipline: true } });
  },

  update(id: number, data: { discipline_id: number; valeur: number; date_seance: Date }) {
    return prisma.performance.update({ where: { id }, data, include: { discipline: true } });
  },

  deleteById(id: number) {
    return prisma.performance.delete({ where: { id } });
  },
};
