import { prisma } from "@/lib/prisma";

export const userRepository = {
  findByEmail(email: string) {
    return prisma.utilisateur.findUnique({
      where: { email },
    });
  },

  findById(id: number) {
    return prisma.utilisateur.findUnique({
      where: { id },
    });
  },

  create(data: { pseudo: string; email: string; mot_de_passe_hash: string }) {
    return prisma.utilisateur.create({
      data,
    });
  },
};