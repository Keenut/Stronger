// Les règles que les données reçues doivent respecter.
import { z } from "zod";

export const registerSchema = z.object({
  pseudo: z.string().trim().min(2, "Le pseudo doit contenir au moins 2 caractères."),
  email: z.string().trim().toLowerCase().pipe(z.email("Adresse email invalide.")),
  mot_de_passe: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase(),
  mot_de_passe: z.string(),
});

// Les types TypeScript, déduits des règles ci-dessus
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// Sert à créer une performance et à la modifier
export const createPerformanceSchema = z.object({
  discipline_id: z.number().int(),
  valeur: z.string(), // "22:30" ou "62,5"
  date_seance: z.iso.date("Date de séance invalide."), // "2026-11-22"
});

export type CreatePerformanceInput = z.infer<typeof createPerformanceSchema>;

// Le numéro écrit dans l'adresse, par exemple le 5 de /api/performances/5
export const idSchema = z.coerce.number().int().positive("Numéro invalide.");

export const createGroupSchema = z.object({
  nom: z.string().trim().min(3, "Le nom du groupe doit contenir au moins 3 caractères."),
  visibilite: z.enum(["PUBLIC", "PRIVE"]),
  discipline_ids: z.array(z.number().int()).min(1, "Choisissez au moins une discipline."),
});

// Un groupe public se rejoint avec son numéro, un groupe privé avec son code.
export const joinGroupSchema = z.object({
  groupe_id: z.number().int().optional(),
  code_invitation: z.string().trim().toUpperCase().optional(),
});

// Renommer un groupe : la même règle que pour le créer
export const renameGroupSchema = createGroupSchema.pick({ nom: true });

// Classement par meilleure performance (par défaut) ou par progression
export const leaderboardTypeSchema = z
  .enum(["performance", "progression"], "Type de classement inconnu.")
  .default("performance");

export const createChallengeSchema = z
  .object({
    nom: z.string().trim().min(3, "Le nom du défi doit contenir au moins 3 caractères."),
    discipline_id: z.number().int(),
    date_debut: z.iso.date("Date de début invalide."),
    date_fin: z.iso.date("Date de fin invalide."),
  })
  .refine((defi) => defi.date_fin >= defi.date_debut, "La fin doit être après le début.");

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type JoinGroupInput = z.infer<typeof joinGroupSchema>;
export type LeaderboardType = z.infer<typeof leaderboardTypeSchema>;
export type CreateChallengeInput = z.infer<typeof createChallengeSchema>;
