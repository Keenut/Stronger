import { Discipline, Performance } from "@prisma/client";
import { formatPerformanceValue } from "@/lib/formatters";

export type PerformanceWithDiscipline = Performance & {
  discipline: Discipline;
};

export interface PerformanceDTO {
  id: number;
  valeur: number;
  valeur_formatee: string;
  date_seance: string;
  created_at: string;
  discipline: {
    id: number;
    nom: string;
    unite_mesure: string;
    ordre_tri: "ASC" | "DESC";
  };
}

export function toPerformanceDTO(perf: PerformanceWithDiscipline): PerformanceDTO {
  return {
    id: perf.id,
    valeur: perf.valeur,
    valeur_formatee: formatPerformanceValue(perf.valeur, perf.discipline.unite_mesure),
    date_seance: perf.date_seance.toISOString(),
    created_at: perf.created_at.toISOString(),
    discipline: {
      id: perf.discipline.id,
      nom: perf.discipline.nom,
      unite_mesure: perf.discipline.unite_mesure,
      ordre_tri: perf.discipline.ordre_tri,
    },
  };
}