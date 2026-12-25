import { disciplineRepository } from "@/repositories/discipline.repository";
import { performanceRepository } from "@/repositories/performance.repository";
import { toPerformanceDTO } from "@/dtos/performance.dto";
import { parsePerformanceValue } from "@/lib/formatters";
import { ApiError } from "@/lib/errors";
import { CreatePerformanceInput } from "@/lib/validators";

export const performanceService = {
  async listUserPerformances(userId: number) {
    const performances = await performanceRepository.findByUser(userId);
    return performances.map(toPerformanceDTO);
  },

  async createPerformance(userId: number, input: CreatePerformanceInput) {
    const discipline = await disciplineRepository.findById(input.discipline_id);
    if (!discipline) {
      throw new ApiError(404, "Discipline introuvable.");
    }

    // La date du jour en France, écrite "2026-12-25" ("sv-SE" donne ce format)
    const aujourdhui = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
    if (input.date_seance > aujourdhui) {
      throw new ApiError(400, "La date ne peut pas être dans le futur.");
    }

    const performance = await performanceRepository.create({
      utilisateur_id: userId,
      discipline_id: discipline.id,
      valeur: parsePerformanceValue(input.valeur, discipline.unite_mesure),
      date_seance: new Date(input.date_seance),
    });
    return toPerformanceDTO(performance);
  },

  async deletePerformance(userId: number, performanceId: number) {
    const performance = await performanceRepository.findById(performanceId);
    if (!performance) {
      throw new ApiError(404, "Performance introuvable.");
    }
    if (performance.utilisateur_id !== userId) {
      throw new ApiError(403, "Cette performance n'est pas à vous.");
    }
    await performanceRepository.deleteById(performanceId);
  },
};
