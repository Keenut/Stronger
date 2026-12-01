import { PrismaClient, OrdreTri, Visibilite } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 1. Disciplines
  const d5k = await prisma.discipline.upsert({
    where: { nom: "Course 5 km" },
    update: {},
    create: { nom: "Course 5 km", unite_mesure: "mm:ss", ordre_tri: OrdreTri.ASC },
  });

  const d10k = await prisma.discipline.upsert({
    where: { nom: "Course 10 km" },
    update: {},
    create: { nom: "Course 10 km", unite_mesure: "mm:ss", ordre_tri: OrdreTri.ASC },
  });

  const dBench = await prisma.discipline.upsert({
    where: { nom: "Développé couché" },
    update: {},
    create: { nom: "Développé couché", unite_mesure: "kg", ordre_tri: OrdreTri.DESC },
  });

  const dSquat = await prisma.discipline.upsert({
    where: { nom: "Squat" },
    update: {},
    create: { nom: "Squat", unite_mesure: "kg", ordre_tri: OrdreTri.DESC },
  });

  // 2. Utilisateurs (mot de passe: password123)
  const hash = await bcrypt.hash("password123", 10);

  const usersData = [
    { pseudo: "Lucas", email: "lucas.martin@mail.fr" },
    { pseudo: "Yanis", email: "yanis@mail.fr" },
    { pseudo: "Inès", email: "ines@mail.fr" },
    { pseudo: "Tom", email: "tom@mail.fr" },
    { pseudo: "Sarah", email: "sarah@mail.fr" },
    { pseudo: "Paul", email: "paul@mail.fr" },
    { pseudo: "Léa", email: "lea@mail.fr" },
  ];

  const users: Record<string, { id: number; pseudo: string }> = {};
  for (const u of usersData) {
    users[u.pseudo] = await prisma.utilisateur.upsert({
      where: { email: u.email },
      update: {},
      create: { pseudo: u.pseudo, email: u.email, mot_de_passe_hash: hash },
    });
  }

  // Idempotence : nettoyer performances et groupes avant réinsertion
  await prisma.performance.deleteMany();
  await prisma.groupe.deleteMany();

  // 3. Performances (conformes aux écrans de la maquette)
  await prisma.performance.createMany({
    data: [
      // Lucas (0 séance en Course 10 km pour tester l'état vide du filtre)
      { utilisateur_id: users["Lucas"].id, discipline_id: d5k.id, valeur: 1452, date_seance: new Date("2026-11-22") }, // 24:12
      { utilisateur_id: users["Lucas"].id, discipline_id: dBench.id, valeur: 62.5, date_seance: new Date("2026-11-19") },
      { utilisateur_id: users["Lucas"].id, discipline_id: d5k.id, valeur: 1503, date_seance: new Date("2026-11-15") }, // 25:03
      { utilisateur_id: users["Lucas"].id, discipline_id: dSquat.id, valeur: 80, date_seance: new Date("2026-11-12") },
      { utilisateur_id: users["Lucas"].id, discipline_id: d5k.id, valeur: 1600, date_seance: new Date("2026-11-08") }, // 26:40

      // Yanis
      { utilisateur_id: users["Yanis"].id, discipline_id: d5k.id, valeur: 1368, date_seance: new Date("2026-11-20") }, // 22:48
      { utilisateur_id: users["Yanis"].id, discipline_id: d10k.id, valeur: 2830, date_seance: new Date("2026-11-23") }, // 47:10
      { utilisateur_id: users["Yanis"].id, discipline_id: dBench.id, valeur: 85, date_seance: new Date("2026-11-18") },
      { utilisateur_id: users["Yanis"].id, discipline_id: dSquat.id, valeur: 110, date_seance: new Date("2026-11-17") },

      // Inès
      { utilisateur_id: users["Inès"].id, discipline_id: d5k.id, valeur: 1530, date_seance: new Date("2026-11-18") }, // 25:30
      { utilisateur_id: users["Inès"].id, discipline_id: d10k.id, valeur: 3160, date_seance: new Date("2026-11-21") }, // 52:40
      { utilisateur_id: users["Inès"].id, discipline_id: dBench.id, valeur: 70, date_seance: new Date("2026-11-19") },
      { utilisateur_id: users["Inès"].id, discipline_id: dSquat.id, valeur: 95, date_seance: new Date("2026-11-16") },

      // Tom
      { utilisateur_id: users["Tom"].id, discipline_id: d5k.id, valeur: 1625, date_seance: new Date("2026-11-16") }, // 27:05
      // Sarah : 0 performance (apparaît non classée "—" dans Run du jeudi)
    ],
  });

  // 4. Groupes (5 groupes)
  await prisma.groupe.create({
    data: {
      nom: "Run du jeudi",
      visibilite: Visibilite.PRIVE,
      code_invitation: "K7P-29Q",
      createur_id: users["Yanis"].id,
      disciplines: { create: [{ discipline_id: d5k.id }, { discipline_id: d10k.id }] },
      membres: {
        create: [
          { utilisateur_id: users["Yanis"].id },
          { utilisateur_id: users["Lucas"].id },
          { utilisateur_id: users["Inès"].id },
          { utilisateur_id: users["Tom"].id },
          { utilisateur_id: users["Sarah"].id },
        ],
      },
    },
  });

  await prisma.groupe.create({
    data: {
      nom: "Team Muscu",
      visibilite: Visibilite.PUBLIC,
      createur_id: users["Yanis"].id,
      disciplines: { create: [{ discipline_id: dBench.id }, { discipline_id: dSquat.id }] },
      membres: {
        create: [
          { utilisateur_id: users["Yanis"].id },
          { utilisateur_id: users["Inès"].id },
          { utilisateur_id: users["Lucas"].id },
          { utilisateur_id: users["Paul"].id },
          { utilisateur_id: users["Léa"].id },
        ],
      },
    },
  });

  // Lucas n'est PAS membre de "Les Matinaux" (pour tester le 403 et l'adhésion via code M4T-81B)
  await prisma.groupe.create({
    data: {
      nom: "Les Matinaux",
      visibilite: Visibilite.PRIVE,
      code_invitation: "M4T-81B",
      createur_id: users["Paul"].id,
      disciplines: { create: [{ discipline_id: d5k.id }, { discipline_id: d10k.id }] },
      membres: {
        create: [{ utilisateur_id: users["Paul"].id }, { utilisateur_id: users["Léa"].id }],
      },
    },
  });

  await prisma.groupe.create({
    data: {
      nom: "Les Foulées du dimanche",
      visibilite: Visibilite.PUBLIC,
      createur_id: users["Paul"].id,
      disciplines: { create: [{ discipline_id: d10k.id }] },
      membres: {
        create: [{ utilisateur_id: users["Paul"].id }, { utilisateur_id: users["Léa"].id }],
      },
    },
  });

  await prisma.groupe.create({
    data: {
      nom: "Squat Club",
      visibilite: Visibilite.PUBLIC,
      createur_id: users["Paul"].id,
      disciplines: { create: [{ discipline_id: dSquat.id }] },
      membres: {
        create: [{ utilisateur_id: users["Paul"].id }, { utilisateur_id: users["Léa"].id }],
      },
    },
  });

  console.log("Seed STRONGER terminé avec succès.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });