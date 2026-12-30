import { challengeRepository } from "@/repositories/challenge.repository";
import { groupRepository } from "@/repositories/group.repository";
import { ChallengeDetailDTO, toChallengeDTO } from "@/dtos/challenge.dto";
import { classerParPerformance } from "@/lib/classement";
import { aujourdhui } from "@/lib/dates";
import { ApiError } from "@/lib/errors";
import { CreateChallengeInput } from "@/lib/validators";
import { estMembre, trouverGroupe } from "./group.service";

// Trouve le défi et son groupe. Un défi de groupe privé est refusé à un non-membre.
async function trouverDefi(userId: number, defiId: number) {
  const defi = await challengeRepository.findById(defiId);
  if (!defi) {
    throw new ApiError(404, "Ce défi n'existe pas.");
  }
  const groupe = await trouverGroupe(userId, defi.groupe_id);
  // Le créateur du défi et celui du groupe peuvent le supprimer.
  const peutSupprimer = defi.createur_id === userId || groupe.createur_id === userId;
  return { defi, groupe, peutSupprimer };
}

export const challengeService = {
  async listChallenges(userId: number, groupId: number) {
    await trouverGroupe(userId, groupId); // vérifie les droits
    const defis = await challengeRepository.findByGroup(groupId);
    return defis.map(toChallengeDTO);
  },

  async createChallenge(userId: number, groupId: number, input: CreateChallengeInput) {
    const groupe = await trouverGroupe(userId, groupId);
    if (!estMembre(groupe, userId)) {
      throw new ApiError(403, "Rejoignez le groupe pour lancer un défi.");
    }
    if (!groupe.disciplines.some((d) => d.discipline_id === input.discipline_id)) {
      throw new ApiError(400, "Cette discipline ne fait pas partie du groupe.");
    }
    if (input.date_fin < aujourdhui()) {
      throw new ApiError(400, "Le défi ne peut pas être déjà terminé.");
    }

    const defi = await challengeRepository.create({
      nom: input.nom,
      date_debut: new Date(input.date_debut),
      date_fin: new Date(input.date_fin),
      groupe_id: groupId,
      discipline_id: input.discipline_id,
      createur_id: userId,
    });
    return toChallengeDTO(defi);
  },

  // Le défi et son classement : le même calcul que pour le groupe, limité à la période
  async getChallenge(userId: number, defiId: number): Promise<ChallengeDetailDTO> {
    const { defi, groupe, peutSupprimer } = await trouverDefi(userId, defiId);
    const membreIds = groupe.membres.map((m) => m.utilisateur_id);
    const performances = await groupRepository.findPerformances(membreIds, defi.discipline, defi);
    return {
      ...toChallengeDTO(defi),
      peut_supprimer: peutSupprimer,
      classement: classerParPerformance(groupe.membres, performances, defi.discipline, userId),
    };
  },

  async deleteChallenge(userId: number, defiId: number) {
    const { peutSupprimer } = await trouverDefi(userId, defiId);
    if (!peutSupprimer) {
      throw new ApiError(403, "Seul le créateur du défi ou du groupe peut le supprimer.");
    }
    await challengeRepository.deleteById(defiId);
  },
};
