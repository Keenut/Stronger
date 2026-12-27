// Ajoute les nouveaux sports dans la base, sans rien effacer.
// On peut le relancer sans risque : un sport déjà présent est ignoré.

import { PrismaClient } from "@prisma/client";
import { sports } from "./sports";

const prisma = new PrismaClient();

async function main() {
  const resultat = await prisma.discipline.createMany({ data: sports, skipDuplicates: true });
  console.log(resultat.count + " sport(s) ajouté(s).");
}

main().finally(() => prisma.$disconnect());
