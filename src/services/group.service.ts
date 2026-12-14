import { Visibilite } from "@prisma/client";
import { disciplineRepository } from "@/repositories/discipline.repository";
import { groupRepository } from "@/repositories/group.repository";
import {
  GroupSummaryDTO,
  LeaderboardEntryDTO,
  toGroupSummaryDTO,
} from "@/dtos/group.dto";
import {
  formatPerformanceValue,
  generateInvitationCode,
} from "@/lib/formatters";
import { ApiError } from "@/lib/errors";
import { CreateGroupInput, JoinGroupInput } from "@/lib/validators";

export const groupService = {
  async listGroups(userId: number): Promise<{
    mes_groupes: GroupSummaryDTO[];
    groupes_publics: GroupSummaryDTO[];
  }> {
    const groups = await groupRepository.findAllForUser(userId);

    const mes_groupes: GroupSummaryDTO[] = [];
    const groupes_publics: GroupSummaryDTO[] = [];

    for (const g of groups) {
      const isMember = g.membres.length > 0;
      const dto = toGroupSummaryDTO(g, { isMember, currentUserId: userId });
      if (isMember) {
        mes_groupes.push(dto);
      } else {
        groupes_publics.push(dto);
      }
    }

    return { mes_groupes, groupes_publics };
  },

  async createGroup(
    userId: number,
    input: CreateGroupInput
  ): Promise<GroupSummaryDTO> {
    const uniqueDisciplineIds = Array.from(new Set(input.discipline_ids));
    const disciplines = await disciplineRepository.findByIds(uniqueDisciplineIds);
    if (disciplines.length !== uniqueDisciplineIds.length) {
      throw new ApiError(400, "Une ou plusieurs disciplines sont invalides.");
    }

    let code_invitation: string | null = null;
    if (input.visibilite === "PRIVE") {
      // Benzersiz davet kodu üret
      for (let attempt = 0; attempt < 5; attempt++) {
        const candidate = generateInvitationCode();
        const exists = await groupRepository.findByInvitationCode(candidate);
        if (!exists) {
          code_invitation = candidate;
          break;
        }
      }
      if (!code_invitation) {
        throw new ApiError(500, "Impossible de générer un code d'invitation unique.");
      }
    }

    const created = await groupRepository.createGroup({
      nom: input.nom,
      visibilite: input.visibilite as Visibilite,
      code_invitation,
      createur_id: userId,
      discipline_ids: uniqueDisciplineIds,
    });

    return toGroupSummaryDTO(created, { isMember: true, currentUserId: userId });
  },

  async joinGroup(userId: number, input: JoinGroupInput): Promise<{ groupe_id: number; nom: string }> {
    let targetGroupId: number | null = null;
    let targetGroupName = "";

    if (input.code_invitation) {
      const normalizedCode = input.code_invitation.trim().toUpperCase();
      const groupByCode = await groupRepository.findByInvitationCode(normalizedCode);
      if (!groupByCode) {
        throw new ApiError(404, "Code d'invitation invalide ou groupe introuvable.");
      }
      targetGroupId = groupByCode.id;
      targetGroupName = groupByCode.nom;
    } else if (input.groupe_id) {
      const group = await groupRepository.findByIdWithDetails(input.groupe_id);
      if (!group) {
        throw new ApiError(404, "Groupe introuvable.");
      }
      if (group.visibilite === Visibilite.PRIVE) {
        throw new ApiError(
          403,
          "Ce groupe est privé. Un code d'invitation est requis pour le rejoindre."
        );
      }
      targetGroupId = group.id;
      targetGroupName = group.nom;
    }

    if (!targetGroupId) {
      throw new ApiError(400, "Demande d'adhésion invalide.");
    }

    const alreadyMember = await groupRepository.findMembership(userId, targetGroupId);
    if (alreadyMember) {
      throw new ApiError(409, "Vous êtes déjà membre de ce groupe.");
    }

    await groupRepository.addMember(userId, targetGroupId);
    return { groupe_id: targetGroupId, nom: targetGroupName };
  },

  async getGroupDetails(userId: number, groupId: number) {
    const group = await groupRepository.findByIdWithDetails(groupId);
    if (!group) {
      throw new ApiError(404, "Groupe introuvable.");
    }

    const isMember = group.membres.some((m) => m.utilisateur_id === userId);
    if (group.visibilite === Visibilite.PRIVE && !isMember) {
      throw new ApiError(
        403,
        "Accès refusé : vous n'êtes pas membre de ce groupe privé."
      );
    }

    return {
      groupe: toGroupSummaryDTO(group, { isMember, currentUserId: userId }),
      membres: group.membres.map((m) => ({
        id: m.utilisateur.id,
        pseudo: m.utilisateur.pseudo,
        date_adhesion: m.date_adhesion.toISOString(),
      })),
    };
  },

  async getLeaderboard(
    userId: number,
    groupId: number,
    disciplineId?: number
  ): Promise<{
    groupe_id: number;
    groupe_nom: string;
    discipline: {
      id: number;
      nom: string;
      unite_mesure: string;
      ordre_tri: "ASC" | "DESC";
    };
    classement: LeaderboardEntryDTO[];
  }> {
    const group = await groupRepository.findByIdWithDetails(groupId);
    if (!group) {
      throw new ApiError(404, "Groupe introuvable.");
    }

    const isMember = group.membres.some((m) => m.utilisateur_id === userId);
    if (group.visibilite === Visibilite.PRIVE && !isMember) {
      throw new ApiError(
        403,
        "Accès refusé : vous n'êtes pas membre de ce groupe privé."
      );
    }

    const availableDisciplines = group.disciplines.map((gd) => gd.discipline);
    if (availableDisciplines.length === 0) {
      throw new ApiError(400, "Aucune discipline associée à ce groupe.");
    }

    const selectedDiscipline = disciplineId
      ? availableDisciplines.find((d) => d.id === disciplineId)
      : availableDisciplines[0];

    if (!selectedDiscipline) {
      throw new ApiError(
        400,
        "Cette discipline ne fait pas partie des disciplines du groupe."
      );
    }

    const memberIds = group.membres.map((m) => m.utilisateur_id);
    const performances = await groupRepository.findPerformancesForUsersAndDiscipline(
      memberIds,
      selectedDiscipline.id
    );

    // Her üyenin seçili disiplindeki en iyi derecesini seç
    const bestByUser = new Map<
      number,
      { valeur: number; date_seance: Date; created_at: Date }
    >();

    for (const perf of performances) {
      const current = bestByUser.get(perf.utilisateur_id);
      if (!current) {
        bestByUser.set(perf.utilisateur_id, {
          valeur: perf.valeur,
          date_seance: perf.date_seance,
          created_at: perf.created_at,
        });
        continue;
      }

      const isStrictlyBetter =
        selectedDiscipline.ordre_tri === "ASC"
          ? perf.valeur < current.valeur
          : perf.valeur > current.valeur;

      const isTieAchievedEarlier =
        perf.valeur === current.valeur &&
        perf.date_seance.getTime() < current.date_seance.getTime();

      if (isStrictlyBetter || isTieAchievedEarlier) {
        bestByUser.set(perf.utilisateur_id, {
          valeur: perf.valeur,
          date_seance: perf.date_seance,
          created_at: perf.created_at,
        });
      }
    }

    const ranked: LeaderboardEntryDTO[] = [];
    const unranked: LeaderboardEntryDTO[] = [];

    for (const member of group.membres) {
      const best = bestByUser.get(member.utilisateur_id);
      if (!best) {
        unranked.push({
          rang: null,
          utilisateur_id: member.utilisateur_id,
          pseudo: member.utilisateur.pseudo,
          est_moi: member.utilisateur_id === userId,
          meilleure_valeur: null,
          valeur_formatee: "—",
          date_seance: null,
        });
      } else {
        ranked.push({
          rang: 0,
          utilisateur_id: member.utilisateur_id,
          pseudo: member.utilisateur.pseudo,
          est_moi: member.utilisateur_id === userId,
          meilleure_valeur: best.valeur,
          valeur_formatee: formatPerformanceValue(
            best.valeur,
            selectedDiscipline.unite_mesure
          ),
          date_seance: best.date_seance.toISOString(),
        });
      }
    }

    // Derecesi olan üyeleri sırala (eşitlikte tarihi daha eski olan üstte)
    ranked.sort((a, b) => {
      const valA = a.meilleure_valeur!;
      const valB = b.meilleure_valeur!;
      if (valA !== valB) {
        return selectedDiscipline.ordre_tri === "ASC" ? valA - valB : valB - valA;
      }
      return (
        new Date(a.date_seance!).getTime() - new Date(b.date_seance!).getTime()
      );
    });

    ranked.forEach((entry, index) => {
      entry.rang = index + 1;
    });

    return {
      groupe_id: group.id,
      groupe_nom: group.nom,
      discipline: {
        id: selectedDiscipline.id,
        nom: selectedDiscipline.nom,
        unite_mesure: selectedDiscipline.unite_mesure,
        ordre_tri: selectedDiscipline.ordre_tri,
      },
      classement: [...ranked, ...unranked],
    };
  },
};