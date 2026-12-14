import { prisma } from "@/lib/prisma";

export const performanceRepository = {
  findByUser(utilisateurId: number, disciplineId?: number) {
    return prisma.performance.findMany({
      where: {
        utilisateur_id: utilisateurId,
        ...(disciplineId ? { discipline_id: disciplineId } : {}),
      },
      include: {
        discipline: true,
      },
      orderBy: [{ date_seance: "desc" }, { created_at: "desc" }],
    });
  },

  findById(id: number) {
    return prisma.performance.findUnique({
      where: { id },
      include: { discipline: true },
    });
  },

  create(data: {
    utilisateur_id: number;
    discipline_id: number;
    valeur: number;
    date_seance: Date;
  }) {
    return prisma.performance.create({
      data,
      include: { discipline: true },
    });
  },

  deleteById(id: number) {
    return prisma.performance.delete({
      where: { id },
    });
  },
};