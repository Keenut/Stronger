// La connexion à la base, partagée par tout le back.
import { PrismaClient } from "@prisma/client";

// En développement, Next.js relit ce fichier à chaque modification.
// On garde la connexion dans "globalThis" pour ne pas en ouvrir une nouvelle à chaque fois.
const memoire = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = memoire.prisma ?? new PrismaClient();
memoire.prisma = prisma;
