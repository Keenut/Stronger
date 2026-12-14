import { disciplineRepository } from "@/repositories/discipline.repository";
import { performanceRepository } from "@/repositories/performance.repository";
import { PerformanceDTO, toPerformanceDTO } from "@/dtos/performance.dto";
import { parsePerformanceValue } from "@/lib/formatters";
import { ApiError } from "@/lib/errors";
import { CreatePerformanceInput } from "@/lib/validators";

export const performanceService = {
  async listUserPerformances(
    userId: number,
    disciplineId?: number
  ): Promise<{ performances: PerformanceDTO[]; records: Record<number, PerformanceDTO> }> {
    const allItems = await performanceRepository.findByUser(userId);
    const allDtos = allItems.map(toPerformanceDTO);

    // Her disiplin için kişisel rekoru (PR) hesapla
    const records: Record<number, PerformanceDTO> = {};
    for (const perf of allDtos) {
      const dId = perf.discipline.id;
      const currentBest = records[dId];
      if (!currentBest) {
        records[dId] = perf;
        continue;
      }

      const isBetter =
        perf.discipline.ordre_tri === "ASC"
          ? perf.valeur < currentBest.valeur
          : perf.valeur > currentBest.valeur;

      if (isBetter) {
        records[dId] = perf;
      }
    }

    const filtered = disciplineId
      ? allDtos.filter((p) => p.discipline.id === disciplineId)
      : allDtos;

    return {
      performances: filtered,
      records,
    };
  },

  async createPerformance(
    userId: number,
    input: CreatePerformanceInput
  ): Promise<PerformanceDTO> {
    const discipline = await disciplineRepository.findById(input.discipline_id);
    if (!discipline) {
      throw new ApiError(404, "Discipline introuvable.");
    }

    const numericValue = parsePerformanceValue(
      input.valeur,
      discipline.unite_mesure
    );

    const parsedDate = new Date(input.date_seance);
    if (parsedDate.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
      throw new ApiError(
        400,
        "La date de séance ne peut pas être dans le futur."
      );
    }

    const created = await performanceRepository.create({
      utilisateur_id: userId,
      discipline_id: discipline.id,
      valeur: numericValue,
      date_seance: parsedDate,
    });

    return toPerformanceDTO(created);
  },

  async deletePerformance(userId: number, performanceId: number): Promise<void> {
    const existing = await performanceRepository.findById(performanceId);
    if (!existing) {
      throw new ApiError(404, "Performance introuvable.");
    }

    if (existing.utilisateur_id !== userId) {
      throw new ApiError(
        403,
        "Accès refusé : vous ne pouvez supprimer que vos propres performances."
      );
    }

    await performanceRepository.deleteById(performanceId);
  },
};