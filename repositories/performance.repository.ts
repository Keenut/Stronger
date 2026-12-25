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

  findById(id: number) {
    return prisma.performance.findUnique({ where: { id } });
  },

  create(data: {
    utilisateur_id: number;
    discipline_id: number;
    valeur: number;
    date_seance: Date;
  }) {
    return prisma.performance.create({ data, include: { discipline: true } });
  },

  deleteById(id: number) {
    return prisma.performance.delete({ where: { id } });
  },
};
