import { disciplineRepository } from "@/repositories/discipline.repository";
import { performanceRepository } from "@/repositories/performance.repository";
import { StatsDTO, toPerformanceDTO } from "@/dtos/performance.dto";
import { calculerProgression, trouverMeilleure } from "@/lib/calculs";
import { aujourdhui, formatDate } from "@/lib/dates";
import {
  formatPerformanceValue,
  formatProgression,
  parsePerformanceValue,
} from "@/lib/formatters";
import { ApiError } from "@/lib/errors";
import { CreatePerformanceInput } from "@/lib/validators";

async function trouverDiscipline(disciplineId: number) {
  const discipline = await disciplineRepository.findById(disciplineId);
  if (!discipline) {
    throw new ApiError(404, "Discipline introuvable.");
  }
  return discipline;
}

// Trouve la performance, et refuse l'accès à celle de quelqu'un d'autre
async function trouverMaPerformance(userId: number, performanceId: number) {
  const performance = await performanceRepository.findById(performanceId);
  if (!performance) {
    throw new ApiError(404, "Performance introuvable.");
  }
  if (performance.utilisateur_id !== userId) {
    throw new ApiError(403, "Cette performance n'est pas à vous.");
  }
  return performance;
}

// Vérifie ce qui a été tapé et le convertit pour la base (création et modification)
async function convertir(input: CreatePerformanceInput) {
  const discipline = await trouverDiscipline(input.discipline_id);
  if (input.date_seance > aujourdhui()) {
    throw new ApiError(400, "La date ne peut pas être dans le futur.");
  }
  return {
    discipline_id: discipline.id,
    valeur: parsePerformanceValue(input.valeur, discipline.unite_mesure),
    date_seance: new Date(input.date_seance),
  };
}

export const performanceService = {
  async listUserPerformances(userId: number) {
    const performances = await performanceRepository.findByUser(userId);
    return performances.map(toPerformanceDTO);
  },

  async getPerformance(userId: number, performanceId: number) {
    return toPerformanceDTO(await trouverMaPerformance(userId, performanceId));
  },

  // Le record, la progression et les points du graphique, dans une discipline
  async getStats(userId: number, disciplineId: number): Promise<StatsDTO> {
    const { ordre_tri, unite_mesure } = await trouverDiscipline(disciplineId);
    const performances = await performanceRepository.findByDiscipline([userId], disciplineId);

    const meilleure = trouverMeilleure(performances, ordre_tri);
    const progression = calculerProgression(performances, ordre_tri);
    return {
      nombre: performances.length,
      record: meilleure ? formatPerformanceValue(meilleure.valeur, unite_mesure) : "—",
      progression: progression === null ? null : formatProgression(progression),
      plus_petit_gagne: ordre_tri === "ASC",
      points: performances.map((p) => ({
        id: p.id,
        date_seance: formatDate(p.date_seance),
        valeur: p.valeur,
        valeur_formatee: formatPerformanceValue(p.valeur, unite_mesure),
      })),
    };
  },

  async createPerformance(userId: number, input: CreatePerformanceInput) {
    const donnees = await convertir(input);
    const performance = await performanceRepository.create({ utilisateur_id: userId, ...donnees });
    return toPerformanceDTO(performance);
  },

  async updatePerformance(userId: number, performanceId: number, input: CreatePerformanceInput) {
    await trouverMaPerformance(userId, performanceId); // d'abord les droits
    const donnees = await convertir(input); //            puis les mêmes règles qu'à la création
    const performance = await performanceRepository.update(performanceId, donnees);
    return toPerformanceDTO(performance);
  },

  async deletePerformance(userId: number, performanceId: number) {
    await trouverMaPerformance(userId, performanceId);
    await performanceRepository.deleteById(performanceId);
  },
};
