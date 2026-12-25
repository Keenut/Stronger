import { disciplineRepository } from "@/repositories/discipline.repository";
import { groupRepository } from "@/repositories/group.repository";
import { LeaderboardEntryDTO, toGroupDTO } from "@/dtos/group.dto";
import { formatPerformanceValue, generateInvitationCode } from "@/lib/formatters";
import { ApiError } from "@/lib/errors";
import { CreateGroupInput, JoinGroupInput } from "@/lib/validators";

// Est-ce que cet utilisateur fait partie du groupe ?
function estMembre(groupe: { membres: { utilisateur_id: number }[] }, userId: number) {
  return groupe.membres.some((m) => m.utilisateur_id === userId);
}

// Trouve le groupe, et refuse l'accès à un groupe privé si on n'en est pas membre
async function trouverGroupe(userId: number, groupId: number) {
  const groupe = await groupRepository.findById(groupId);
  if (!groupe) {
    throw new ApiError(404, "Ce groupe n'existe pas.");
  }
  if (groupe.visibilite === "PRIVE" && !estMembre(groupe, userId)) {
    throw new ApiError(403, "Ce groupe est réservé à ses membres.");
  }
  return groupe;
}

export const groupService = {
  async listGroups(userId: number) {
    const groupes = await groupRepository.findAllForUser(userId);
    return {
      mes_groupes: groupes.filter((g) => estMembre(g, userId)).map(toGroupDTO),
      groupes_publics: groupes.filter((g) => !estMembre(g, userId)).map(toGroupDTO),
    };
  },

  async getGroup(userId: number, groupId: number) {
    const groupe = await trouverGroupe(userId, groupId);
    return toGroupDTO(groupe);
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
    return toGroupDTO(groupe);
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
    return toGroupDTO(groupe);
  },

  async getLeaderboard(userId: number, groupId: number, disciplineId: number) {
    const groupe = await trouverGroupe(userId, groupId);
    const discipline = groupe.disciplines.find((d) => d.discipline_id === disciplineId)?.discipline;
    if (!discipline) {
      throw new ApiError(400, "Cette discipline ne fait pas partie du groupe.");
    }

    const classement: LeaderboardEntryDTO[] = [];
    const dejaClasses: number[] = []; // les numéros des membres déjà dans le classement

    // Les performances arrivent triées : la première d'un membre est donc sa meilleure.
    const membreIds = groupe.membres.map((m) => m.utilisateur_id);
    const performances = await groupRepository.findPerformances(membreIds, discipline);
    for (const perf of performances) {
      if (!dejaClasses.includes(perf.utilisateur_id)) {
        dejaClasses.push(perf.utilisateur_id);
        classement.push({
          rang: dejaClasses.length,
          utilisateur_id: perf.utilisateur_id,
          pseudo: perf.utilisateur.pseudo,
          est_moi: perf.utilisateur_id === userId,
          valeur_formatee: formatPerformanceValue(perf.valeur, discipline.unite_mesure),
        });
      }
    }

    // Les membres sans performance vont à la fin, sans rang.
    for (const membre of groupe.membres) {
      if (!dejaClasses.includes(membre.utilisateur_id)) {
        classement.push({
          rang: null,
          utilisateur_id: membre.utilisateur_id,
          pseudo: membre.utilisateur.pseudo,
          est_moi: membre.utilisateur_id === userId,
          valeur_formatee: "—",
        });
      }
    }
    return classement;
  },
};
