import { prisma } from "@/lib/prisma";

export const challengeRepository = {
  // Les défis d'un groupe, celui qui finit le plus tard en premier
  findByGroup(groupe_id: number) {
    return prisma.defi.findMany({
      where: { groupe_id },
      include: { discipline: true },
      orderBy: [{ date_fin: "desc" }, { id: "desc" }],
    });
  },

  findById(id: number) {
    return prisma.defi.findUnique({ where: { id }, include: { discipline: true } });
  },

  create(data: {
    nom: string;
    date_debut: Date;
    date_fin: Date;
    groupe_id: number;
    discipline_id: number;
    createur_id: number;
  }) {
    return prisma.defi.create({ data, include: { discipline: true } });
  },

  deleteById(id: number) {
    return prisma.defi.delete({ where: { id } });
  },
};
