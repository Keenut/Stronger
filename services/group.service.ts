import { disciplineRepository } from "@/repositories/discipline.repository";
import { groupRepository } from "@/repositories/group.repository";
import { performanceRepository } from "@/repositories/performance.repository";
import { toGroupDetailDTO, toGroupDTO } from "@/dtos/group.dto";
import { classerParPerformance, classerParProgression } from "@/lib/classement";
import { generateInvitationCode } from "@/lib/formatters";
import { ApiError } from "@/lib/errors";
import { CreateGroupInput, JoinGroupInput, LeaderboardType } from "@/lib/validators";

// Est-ce que cet utilisateur fait partie du groupe ?
export function estMembre(groupe: { membres: { utilisateur_id: number }[] }, userId: number) {
  return groupe.membres.some((m) => m.utilisateur_id === userId);
}

// Trouve le groupe, et refuse l'accès à un groupe privé si on n'en est pas membre
export async function trouverGroupe(userId: number, groupId: number) {
  const groupe = await groupRepository.findById(groupId);
  if (!groupe) {
    throw new ApiError(404, "Ce groupe n'existe pas.");
  }
  if (groupe.visibilite === "PRIVE" && !estMembre(groupe, userId)) {
    throw new ApiError(403, "Ce groupe est réservé à ses membres.");
  }
  return groupe;
}

// Trouve le groupe, et refuse l'accès si on n'en est pas le créateur
async function trouverMonGroupe(userId: number, groupId: number) {
  const groupe = await trouverGroupe(userId, groupId);
  if (groupe.createur_id !== userId) {
    throw new ApiError(403, "Seul le créateur du groupe peut faire cela.");
  }
  return groupe;
}

export const groupService = {
  async listGroups(userId: number) {
    const groupes = await groupRepository.findAllForUser(userId);
    return {
      mes_groupes: groupes
        .filter((g) => estMembre(g, userId))
        .map((g) => toGroupDTO(g, userId)),
      groupes_publics: groupes
        .filter((g) => !estMembre(g, userId))
        .map((g) => toGroupDTO(g, userId)),
    };
  },

  async getGroup(userId: number, groupId: number) {
    const groupe = await trouverGroupe(userId, groupId);
    return toGroupDetailDTO(groupe, userId);
  },

  async createGroup(userId: number, input: CreateGroupInput) {
    // On garde les vraies disciplines dont le numéro a été choisi
    const disciplines = await disciplineRepository.findAll();
    const choisies = disciplines.filter((d) => input.discipline_ids.includes(d.id));
    if (choisies.length === 0) {
      throw new ApiError(400, "Choisissez au moins une discipline.");
    }

    const groupe = await groupRepository.create({
      nom: input.nom,
      visibilite: input.visibilite,
      code_invitation: input.visibilite === "PRIVE" ? generateInvitationCode() : null,
      createur_id: userId,
      discipline_ids: choisies.map((d) => d.id),
    });
    return toGroupDTO(groupe, userId);
  },

  async joinGroup(userId: number, input: JoinGroupInput) {
    let groupe;
    if (input.code_invitation) {
      groupe = await groupRepository.findByInvitationCode(input.code_invitation);
      if (!groupe) {
        throw new ApiError(404, "Code d'invitation invalide.");
      }
    } else if (input.groupe_id) {
      // Sans code, un groupe privé est refusé ici avec une erreur 403
      groupe = await trouverGroupe(userId, input.groupe_id);
    } else {
      throw new ApiError(400, "Donnez un code d'invitation.");
    }

    if (estMembre(groupe, userId)) {
      throw new ApiError(409, "Vous êtes déjà membre de ce groupe.");
    }
    await groupRepository.addMember(userId, groupe.id);
    return { ...toGroupDTO(groupe, userId), est_membre: true };
  },

  async getLeaderboard(
    userId: number,
    groupId: number,
    disciplineId: number,
    type: LeaderboardType
  ) {
    const groupe = await trouverGroupe(userId, groupId);
    const discipline = groupe.disciplines.find((d) => d.discipline_id === disciplineId)?.discipline;
    if (!discipline) {
      throw new ApiError(400, "Cette discipline ne fait pas partie du groupe.");
    }

    const membreIds = groupe.membres.map((m) => m.utilisateur_id);
    if (type === "progression") {
      const performances = await performanceRepository.findByDiscipline(membreIds, disciplineId);
      return classerParProgression(groupe.membres, performances, discipline, userId);
    }
    const performances = await groupRepository.findPerformances(membreIds, discipline);
    return classerParPerformance(groupe.membres, performances, discipline, userId);
  },

  // --- Administrer un groupe ---

  async renameGroup(userId: number, groupId: number, nom: string) {
    await trouverMonGroupe(userId, groupId);
    const groupe = await groupRepository.update(groupId, { nom });
    return toGroupDTO(groupe, userId);
  },

  async deleteGroup(userId: number, groupId: number) {
    await trouverMonGroupe(userId, groupId);
    await groupRepository.deleteById(groupId);
  },

  // Quitter un groupe (membreId est moi) ou exclure quelqu'un (membreId est un autre)
  async removeMember(userId: number, groupId: number, membreId: number) {
    const jeParsMoiMeme = membreId === userId;
    const groupe = jeParsMoiMeme
      ? await trouverGroupe(userId, groupId)
      : await trouverMonGroupe(userId, groupId); // exclure est réservé au créateur

    if (!estMembre(groupe, membreId)) {
      throw new ApiError(404, "Cette personne n'est pas membre du groupe.");
    }
    if (membreId === groupe.createur_id) {
      throw new ApiError(400, "Le créateur ne peut pas quitter son groupe, mais il peut le supprimer.");
    }

    await groupRepository.removeMember(membreId, groupId);
    // Une personne exclue connaît l'ancien code : on le change, sinon elle pourrait revenir.
    if (!jeParsMoiMeme && groupe.visibilite === "PRIVE") {
      await groupRepository.update(groupId, { code_invitation: generateInvitationCode() });
    }
  },
};
