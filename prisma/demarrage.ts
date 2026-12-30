// Lancé par Docker à chaque démarrage de l'application.
// Base vide : on ajoute les données d'exemple. Sinon : on ne touche à rien.

import { execSync } from "child_process";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const nombre = await prisma.discipline.count();
  if (nombre === 0) {
    execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
  } else {
    console.log("La base contient déjà des données : rien à ajouter.");
  }
}

main().finally(() => prisma.$disconnect());
