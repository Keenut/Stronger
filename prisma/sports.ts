// La liste des sports ajoutés, en plus des quatre du départ.
// unite_mesure : "mm:ss" pour un temps, sinon le mot affiché après le nombre.
// ordre_tri : ASC, le plus petit gagne. DESC, le plus grand gagne.

import { Prisma } from "@prisma/client";

export const sports: Prisma.DisciplineCreateManyInput[] = [
  // Endurance
  { nom: "Semi-marathon", unite_mesure: "mm:ss", ordre_tri: "ASC" },
  { nom: "Marathon", unite_mesure: "mm:ss", ordre_tri: "ASC" },
  { nom: "Natation 100 m", unite_mesure: "mm:ss", ordre_tri: "ASC" },
  { nom: "Natation 400 m", unite_mesure: "mm:ss", ordre_tri: "ASC" },
  { nom: "Vélo 20 km", unite_mesure: "mm:ss", ordre_tri: "ASC" },
  { nom: "Vélo 40 km", unite_mesure: "mm:ss", ordre_tri: "ASC" },
  { nom: "Rameur 2000 m", unite_mesure: "mm:ss", ordre_tri: "ASC" },
  { nom: "Randonnée", unite_mesure: "km", ordre_tri: "DESC" },

  // Musculation
  { nom: "Soulevé de terre", unite_mesure: "kg", ordre_tri: "DESC" },
  { nom: "Développé militaire", unite_mesure: "kg", ordre_tri: "DESC" },
  { nom: "Tractions", unite_mesure: "reps", ordre_tri: "DESC" },
  { nom: "Pompes", unite_mesure: "reps", ordre_tri: "DESC" },
  { nom: "Gainage", unite_mesure: "mm:ss", ordre_tri: "DESC" }, // le plus long gagne

  // Raquettes : le nombre de sets gagnés dans la séance
  { nom: "Tennis", unite_mesure: "sets", ordre_tri: "DESC" },
  { nom: "Ping-pong", unite_mesure: "sets", ordre_tri: "DESC" },
  { nom: "Badminton", unite_mesure: "sets", ordre_tri: "DESC" },
  { nom: "Padel", unite_mesure: "sets", ordre_tri: "DESC" },

  // Ballons, golf et sauts
  { nom: "Football", unite_mesure: "buts", ordre_tri: "DESC" },
  { nom: "Basketball", unite_mesure: "points", ordre_tri: "DESC" },
  { nom: "Golf 18 trous", unite_mesure: "coups", ordre_tri: "ASC" }, // le moins de coups gagne
  { nom: "Saut en longueur", unite_mesure: "m", ordre_tri: "DESC" },
  { nom: "Saut en hauteur", unite_mesure: "m", ordre_tri: "DESC" },
];
