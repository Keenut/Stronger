// Remplit la base avec des données d'exemple.
// Attention : ce script efface d'abord tout ce que contient la base.

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { sports } from "./sports";

const prisma = new PrismaClient();

// La date d'il y a (ou dans) quelques jours, à minuit. Sert au défi "en cours".
function dansJours(jours: number) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + jours);
  return date;
}

async function main() {
  // 1. On vide les tables
  await prisma.performance.deleteMany();
  await prisma.groupe.deleteMany();
  await prisma.utilisateur.deleteMany();
  await prisma.discipline.deleteMany();

  // 2. Les disciplines
  const course5 = await prisma.discipline.create({
    data: { nom: "Course 5 km", unite_mesure: "mm:ss", ordre_tri: "ASC" },
  });
  const course10 = await prisma.discipline.create({
    data: { nom: "Course 10 km", unite_mesure: "mm:ss", ordre_tri: "ASC" },
  });
  const couche = await prisma.discipline.create({
    data: { nom: "Développé couché", unite_mesure: "kg", ordre_tri: "DESC" },
  });
  const squat = await prisma.discipline.create({
    data: { nom: "Squat", unite_mesure: "kg", ordre_tri: "DESC" },
  });
  await prisma.discipline.createMany({ data: sports }); // tous les autres sports

  // 3. Les utilisateurs, tous avec le mot de passe "password123"
  const mot_de_passe_hash = await bcrypt.hash("password123", 10);
  const lucas = await prisma.utilisateur.create({
    data: { pseudo: "Lucas", email: "lucas.martin@mail.fr", mot_de_passe_hash },
  });
  const yanis = await prisma.utilisateur.create({
    data: { pseudo: "Yanis", email: "yanis@mail.fr", mot_de_passe_hash },
  });
  const ines = await prisma.utilisateur.create({
    data: { pseudo: "Inès", email: "ines@mail.fr", mot_de_passe_hash },
  });
  const sarah = await prisma.utilisateur.create({
    data: { pseudo: "Sarah", email: "sarah@mail.fr", mot_de_passe_hash },
  });

  // 4. Les performances (les temps sont en secondes : 1452 = 24:12)
  await prisma.performance.createMany({
    data: [
      { utilisateur_id: lucas.id, discipline_id: course5.id, valeur: 1452, date_seance: new Date("2026-11-22") },
      { utilisateur_id: lucas.id, discipline_id: couche.id, valeur: 62.5, date_seance: new Date("2026-11-19") },
      { utilisateur_id: lucas.id, discipline_id: course5.id, valeur: 1503, date_seance: new Date("2026-11-15") },
      { utilisateur_id: lucas.id, discipline_id: squat.id, valeur: 80, date_seance: new Date("2026-11-12") },
      { utilisateur_id: lucas.id, discipline_id: course5.id, valeur: 1600, date_seance: new Date("2026-11-08") },
      { utilisateur_id: yanis.id, discipline_id: course5.id, valeur: 1385, date_seance: new Date("2026-11-06") },
      { utilisateur_id: yanis.id, discipline_id: course5.id, valeur: 1368, date_seance: new Date("2026-11-20") },
      { utilisateur_id: yanis.id, discipline_id: course10.id, valeur: 2830, date_seance: new Date("2026-11-23") },
      { utilisateur_id: ines.id, discipline_id: course5.id, valeur: 1700, date_seance: new Date("2026-11-04") },
      { utilisateur_id: ines.id, discipline_id: course5.id, valeur: 1530, date_seance: new Date("2026-11-18") },
      { utilisateur_id: ines.id, discipline_id: course10.id, valeur: 3160, date_seance: new Date("2026-11-21") },
      { utilisateur_id: ines.id, discipline_id: couche.id, valeur: 70, date_seance: new Date("2026-11-19") },
    ],
  });

  // 5. Les groupes, avec leurs disciplines et leurs membres
  await prisma.groupe.create({
    data: {
      nom: "Run du jeudi",
      visibilite: "PRIVE",
      code_invitation: "K7P-29Q",
      createur_id: yanis.id,
      disciplines: { create: [{ discipline_id: course5.id }, { discipline_id: course10.id }] },
      membres: {
        create: [
          { utilisateur_id: yanis.id },
          { utilisateur_id: lucas.id },
          { utilisateur_id: ines.id },
          { utilisateur_id: sarah.id },
        ],
      },
      // Un défi terminé, avec un classement, et un défi en cours, encore vide
      defis: {
        create: [
          {
            nom: "Le 5 km de novembre",
            date_debut: new Date("2026-11-10"),
            date_fin: new Date("2026-11-30"),
            discipline_id: course5.id,
            createur_id: yanis.id,
          },
          {
            nom: "Objectif 10 km",
            date_debut: dansJours(-3),
            date_fin: dansJours(25),
            discipline_id: course10.id,
            createur_id: lucas.id,
          },
        ],
      },
    },
  });
  await prisma.groupe.create({
    data: {
      nom: "Team Muscu",
      visibilite: "PUBLIC",
      createur_id: ines.id,
      disciplines: { create: [{ discipline_id: couche.id }, { discipline_id: squat.id }] },
      membres: { create: [{ utilisateur_id: ines.id }, { utilisateur_id: lucas.id }] },
    },
  });
  // Lucas n'est pas dans les deux derniers : il pourra les rejoindre.
  await prisma.groupe.create({
    data: {
      nom: "Les Matinaux",
      visibilite: "PRIVE",
      code_invitation: "M4T-81B",
      createur_id: sarah.id,
      disciplines: { create: [{ discipline_id: course5.id }, { discipline_id: course10.id }] },
      membres: { create: [{ utilisateur_id: sarah.id }] },
    },
  });
  await prisma.groupe.create({
    data: {
      nom: "Squat Club",
      visibilite: "PUBLIC",
      createur_id: sarah.id,
      disciplines: { create: [{ discipline_id: squat.id }] },
      membres: { create: [{ utilisateur_id: sarah.id }] },
    },
  });

  console.log("Données d'exemple ajoutées.");
}

main().finally(() => prisma.$disconnect());
