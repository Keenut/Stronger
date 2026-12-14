import { z } from "zod";

export const registerSchema = z.object({
  pseudo: z
    .string({ error: "Le pseudo est requis." })
    .trim()
    .min(2, "Le pseudo doit contenir au moins 2 caractères.")
    .max(30, "Le pseudo ne peut pas dépasser 30 caractères."),
  email: z
    .string({ error: "L'email est requis." })
    .trim()
    .toLowerCase()
    .pipe(z.email("Adresse email invalide.")),
  mot_de_passe: z
    .string({ error: "Le mot de passe est requis." })
    .min(6, "Le mot de passe doit contenir au moins 6 caractères.")
    .max(100, "Le mot de passe est trop long."),
});

export const loginSchema = z.object({
  email: z
    .string({ error: "L'email est requis." })
    .trim()
    .toLowerCase()
    .pipe(z.email("Adresse email invalide.")),
  mot_de_passe: z
    .string({ error: "Le mot de passe est requis." })
    .min(1, "Le mot de passe est requis."),
});

export const createPerformanceSchema = z.object({
  discipline_id: z
    .number({ error: "La discipline est requise." })
    .int()
    .positive("Discipline invalide."),
  valeur: z.union([z.number(), z.string().min(1)], {
    error: "La valeur de performance est requise.",
  }),
  date_seance: z
    .string({ error: "La date de séance est requise." })
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Date de séance invalide.",
    }),
});

export const createGroupSchema = z.object({
  nom: z
    .string({ error: "Le nom du groupe est requis." })
    .trim()
    .min(3, "Le nom du groupe doit contenir au moins 3 caractères.")
    .max(50, "Le nom du groupe ne peut pas dépasser 50 caractères."),
  visibilite: z.enum(["PUBLIC", "PRIVE"], {
    error: "La visibilité doit être PUBLIC ou PRIVE.",
  }),
  discipline_ids: z
    .array(z.number().int().positive())
    .min(1, "Sélectionnez au moins une discipline pour le groupe."),
});

export const joinGroupSchema = z
  .object({
    groupe_id: z.number().int().positive().optional(),
    code_invitation: z.string().trim().min(1).optional(),
  })
  .refine((data) => data.groupe_id !== undefined || data.code_invitation !== undefined, {
    message: "Fournissez un identifiant de groupe ou un code d'invitation.",
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreatePerformanceInput = z.infer<typeof createPerformanceSchema>;
export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type JoinGroupInput = z.infer<typeof joinGroupSchema>;