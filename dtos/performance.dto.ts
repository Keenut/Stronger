import { Discipline, Performance } from "@prisma/client";
import { formatPerformanceValue } from "@/lib/formatters";

export interface PerformanceDTO {
  id: number;
  date_seance: string; // "2026-11-22"
  discipline: string; // "Course 5 km"
  valeur_formatee: string; // "24:12"
}

export function toPerformanceDTO(perf: Performance & { discipline: Discipline }): PerformanceDTO {
  return {
    id: perf.id,
    date_seance: perf.date_seance.toISOString().slice(0, 10),
    discipline: perf.discipline.nom,
    valeur_formatee: formatPerformanceValue(perf.valeur, perf.discipline.unite_mesure),
  };
}
