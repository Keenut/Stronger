import { prisma } from "@/lib/prisma";

export const disciplineRepository = {
  findAll() {
    return prisma.discipline.findMany({ orderBy: { id: "asc" } });
  },

  findById(id: number) {
    return prisma.discipline.findUnique({ where: { id } });
  },
};
